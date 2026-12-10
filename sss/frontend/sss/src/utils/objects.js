// TODO: Candidate for deletion once saved-state restoration has been
// migrated to Pinia. Verify that the new restoration logic replaces
// the legacy deep-merge behaviour before removing this utility.
/**
 * Deeply merges source objects into the target.
 * Arrays and non-plain objects are replaced, not merged.
 * Undefined values are ignored.
 *
 * @param {...object} objects - Target followed by source objects.
 * @returns {object} The merged target object.
 */
export function extend(...objects) {
  if (objects.length === 0) {
    return {};
  }

  if (objects.length === 1) {
    return objects[0];
  }

  const [target, ...sources] = objects;

  const isMergeable = (value) =>
    value !== null && typeof value === 'object' && !Array.isArray(value);

  for (const source of sources) {
    for (const [key, value] of Object.entries(source)) {
      if (value === undefined) {
        continue;
      }

      if (isMergeable(value) && isMergeable(target[key])) {
        target[key] = extend(target[key], value);
      } else {
        target[key] = value;
      }
    }
  }

  return target;
}

// TODO: This was only called once in legacy and is a strong candidate for deletion as the state store will handle that stuff now
//extract the property value from a json object and set to json object template
//if a property in json object template does not exist in json object, the property's value will be removed from the result
//if a property in json object template has a undefined value in json object, the property will be removed from the result
//if a property whose value is a non empty json object in json object template, recusive call extract method with property value in json object template and json object.
export function extract(jsonTemplate, obj) {
  const result = {};
  const vm = this;
  $.each(jsonTemplate, (key, value) => {
    if (
      value !== null &&
      value !== undefined &&
      typeof value === 'object' &&
      !Array.isArray(value)
    ) {
      //is a json object
      if (obj[key] === undefined) {
        // pass
      } else if (obj[key] === null) {
        result[key] = null;
      } else if (Object.keys(value).length === 0) {
        //is a empty json object, use the value from obj
        result[key] = obj[key];
      } else {
        //contain some properties in json object template, only extract the predefined property's value
        result[key] = vm.extract(jsonTemplate[key], obj[key]);
      }
    } else if (obj[key] !== undefined) {
      result[key] = obj[key];
    }
  });
  return result;
}
