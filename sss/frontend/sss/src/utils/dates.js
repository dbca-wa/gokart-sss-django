import moment from 'moment';

//verify the user input date string.
//event, the dom event trigger this verification
//inputPattern: the array of input patterns
//pattern: the pattern to normialize the user input
//if correct, format the date with pattern
//if failed, set focus to the date element
//return true if correct;otherwise return false
export function verifyDate(event, inputPattern, pattern) {
  const element = event.target;
  element.value = element.value.trim();
  if (element.value.length > 0) {
    const m = moment(element.value, inputPattern, true);
    if (!m.isValid()) {
      setTimeout(() => {
        element.focus();
      }, 10);
      return false;
    } else {
      element.value = m.format(pattern);
      $(element).trigger('change');
      return true;
    }
  } else {
    return true;
  }
}

/**
 * Returns an array of Moment objects at the specified times of day.
 *
 * @param {string[]} timesInDay - Times in HH:mm:ss format, sorted ascending.
 * @param {number} size - Number of datetimes to return.
 * @param {number} [strategy=2] - How to select the first datetime:
 *   1: First time of the current date.
 *   2: Nearest time before the reference datetime.
 *   3: Nearest time after the reference datetime.
 * @param {moment.Moment} [startDate] - Reference datetime.
 * @returns {moment.Moment[]} Datetimes in Australia/Perth.
 */
export function getDatetimes(
  timesInDay,
  size,
  strategy = 2,
  startDate = moment().tz('Australia/Perth'),
) {
  const timezone = 'Australia/Perth';
  const referenceDate = startDate.clone();
  const currentDate = referenceDate.format('YYYY-MM-DD');

  let timeIndex = 0;

  if (strategy === 2 || strategy === 3) {
    // Find the first time after the reference datetime.
    const nextIndex = timesInDay.findIndex((time) =>
      referenceDate.isBefore(moment.tz(`${currentDate} ${time}`, timezone)),
    );

    if (strategy === 2) {
      // Nearest preceding time.
      if (nextIndex === 0) {
        timeIndex = timesInDay.length - 1;
        referenceDate.subtract(1, 'day');
      } else if (nextIndex === -1) {
        timeIndex = timesInDay.length - 1;
      } else {
        timeIndex = nextIndex - 1;
      }
    } else if (nextIndex === -1) {
      // Legacy code had "furstIndex" here.
      // Appears to be a typo; timeIndex is used throughout the method.
      referenceDate.add(1, 'day');
    } else {
      timeIndex = nextIndex;
    }
  }

  const result = [];

  while (result.length < size) {
    const date = referenceDate.format('YYYY-MM-DD');
    const time = timesInDay[timeIndex];

    result.push(moment.tz(`${date} ${time}`, timezone));

    timeIndex += 1;

    if (timeIndex >= timesInDay.length) {
      timeIndex = 0;
      referenceDate.add(1, 'day');
    }
  }

  return result;
}

const _precisionMap = {};

export function getDateFormatPrecision(format) {
  if (_precisionMap[format]) {
    return _precisionMap[format];
  }

  const referenceDate = moment(
    '2018-02-02 01:01:01.001',
    'YYYY-MM-DD HH:mm:ss.SSS',
  );

  const formattedDate = moment(referenceDate.format(format), format);
  const difference = referenceDate.diff(formattedDate);

  const precisionByDifference = {
    0: 'milliseconds',
    1: 'seconds',
    1001: 'minutes',
    61001: 'hours',
    3661001: 'days',
    90061001: 'months',
    2768461001: 'years',
  };

  const precision = precisionByDifference[difference];

  if (!precision) {
    throw new RangeError(
      `Unsupported date format precision: '${format}' (difference: ${difference}).`,
    );
  }

  _precisionMap[format] = precision;

  return precision;
}

export function nextDate(d, format) {
  const precision = getDateFormatPrecision(format);
  return moment(d).add(1, precision);
}

// Date range: XXXXX or XXXXXX
// Sixth digit: precision (1=minute, 2=hour, 3=day, 5=month,
//                         6=year, 8=second, 9=millisecond)
// Fifth digit: range type (2=hour, 3=day, 4=week, 7=financial year)
// Fourth digit: range mode (0=current, 1=last)
// First three digits: range value
//
// Returns [startDate (inclusive), endDate (inclusive)].
// A null endDate represents the current time.
export function getDateRange(range, format = 'YYYY-MM-DD') {
  let dateRange = Number.parseInt(range, 10);

  if (dateRange === -1) {
    return null;
  }

  if (Number.isNaN(dateRange)) {
    throw new TypeError(`Invalid date range '${range}'.`);
  }

  if (dateRange < 10000 || dateRange >= 1000000) {
    throw new RangeError(`Date range (${range}) not supported.`);
  }

  const precisionTypes = {
    1: ['minutes', 'YYYY-MM-DD HH:mm'],
    2: ['hours', 'YYYY-MM-DD HH'],
    3: ['days', 'YYYY-MM-DD'],
    5: ['months', 'YYYY-MM'],
    6: ['years', 'YYYY'],
    8: ['seconds', 'YYYY-MM-DD HH:mm:ss'],
    9: ['milliseconds', 'YYYY-MM-DD HH:mm:ss.SSS'],
  };

  let precision;
  let dateFormat = format;
  const resultFormat = format;

  if (dateRange >= 100000) {
    const precisionCode = Math.floor(dateRange / 100000);
    const precisionConfig = precisionTypes[precisionCode];

    if (!precisionConfig) {
      throw new RangeError(`Precision type (${precisionCode}) not supported.`);
    }

    [precision, dateFormat] = precisionConfig;
    dateRange %= 100000;
  } else {
    precision = getDateFormatPrecision(dateFormat);
  }

  let startDate;
  let endDate = null;

  if (dateRange > 21000 && dateRange <= 21999) {
    // Last N hours
    const hours = dateRange - 21000;
    const adjustment = precision === 'hours' ? 1 : 0;

    startDate = moment(moment().format(dateFormat), dateFormat).subtract(
      hours - adjustment,
      'hours',
    );
  } else if (dateRange === 30001) {
    // Today
    startDate = moment().startOf('day');
  } else if (dateRange > 31000 && dateRange <= 31999) {
    // Last N days
    const days = dateRange - 31000;
    const adjustment = precision === 'days' ? 1 : 0;

    startDate = moment(moment().format(dateFormat), dateFormat).subtract(
      days - adjustment,
      'days',
    );
  } else if (dateRange === 40001) {
    // Current week
    startDate = moment().startOf('week');
  } else if (dateRange > 41000 && dateRange <= 41999) {
    // Last N weeks
    const days = (dateRange - 41000) * 7;
    const adjustment = precision === 'days' ? 1 : 0;

    startDate = moment(moment().format(dateFormat), dateFormat).subtract(
      days - adjustment,
      'days',
    );
  } else if (dateRange === 70001) {
    // Current financial year (July to June)
    const now = moment();
    const financialYear = now.month() >= 6 ? now.year() : now.year() - 1;

    startDate = moment(`${financialYear}-07-01`);
    endDate = moment(startDate).add(1, 'year').subtract(1, 'day').endOf('day');
  } else {
    throw new RangeError(`Date range (${dateRange}) not supported.`);
  }

  return [
    startDate.format(resultFormat),
    endDate?.format(resultFormat) ?? null,
  ];
}
