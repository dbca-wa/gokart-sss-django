export const fixedScales = [
  0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 80, 100, 125, 250, 500, 1000, 2000,
  3000, 5000, 10000, 25000,
];

export const resolutions = [
  0.17578125, 0.087890625, 0.0439453125, 0.02197265625, 0.010986328125,
  0.0054931640625, 0.00274658203125, 0.001373291015625, 0.0006866455078125,
  0.0003433227539062, 0.0001716613769531, 858306884766e-16, 429153442383e-16,
  214576721191e-16, 107288360596e-16, 53644180298e-16, 26822090149e-16,
  13411045074e-16,
];

export const importSpatialFileTypes = ''; //".json,.geojson,.gpx,.gpkg" TODO: Looks like this was disabled in legacy. Can we bring some filetype strictness back in?

export const importSpatialFileTypeDesc =
  'Support GeoJSON(.geojson .json), GPS data(.gpx), GeoPackage(.gpkg), 7zip(.7z), TarFile(.tar.gz,tar.bz,tar.xz),ZipFile(.zip)';

export const matrixSets = {
  'EPSG:4326': {
    1024: {
      name: 'gda94',
      minLevel: 0,
      maxLevel: 17,
    },
  },
};

export const WA_BBOX = [112.5, -36, 129, -13];

export const PERTH_COORDINATES = [115.8605, -31.9527];

export const MM_PER_INCH = 25.4;

export const DEFAULT_DPI = 96;

export const DPMM = DEFAULT_DPI / MM_PER_INCH;

export const DEFAULT_DISPLAY_RESOLUTION = [1, 1];

export const MIN_EXPORT_DPI = 150;
export const EXPORT_CHUNK_SIZE = 200;

export const PAPER_SIZES = {
  A0: [1189, 841],
  A1: [841, 594],
  A2: [594, 420],
  A3: [420, 297],
  A4: [297, 210],
};

export const DEFAULT_PAPER_SIZE = 'A3';
export const DEFAULT_VECTOR_FORMAT = 'geojson';

export const VECTOR_FORMATS = [
  { format: 'geojson', title: 'GeoJSON (web GIS)', name: 'GeoJSON' },
  { format: 'sqlite', title: 'SQLite', name: 'SQLite' },
  { format: 'gpkg', title: 'GeoPackage', name: 'GeoPackage' },
  { format: 'csv', title: 'CSV (Spreadsheet/Excel)', name: 'CSV' },
];
