<template>
  <div v-cloak id="layers-export" class="tabs-panel">
    <div id="map-export-controls">
      <div id="settings-fixpart">
        <!--div class="tool-slice row collapse">
        <div class="small-3">
          <label class="tool-label">Vector format:</label>
        </div>
        <div class="small-9">
          <select name="select" v-model="vectorFormat">
            <option value="json" selected>GeoJSON (web GIS)</option> 
            <option value="kml">KML (Google Earth)</option>
            <option value="geopkg">Geopackage (high performance)</option>
            <option value="shapefile">Shapefile (legacy desktop GIS)</option>
            <option value="csv">CSV (Spreadsheet/Excel)</option>
          </select>
        </div>
      </div-->
        <div class="tool-slice row collapse">
          <div class="small-3">
            <label class="tool-label">Name:</label>
          </div>
          <div class="small-9">
            <input
              id="export-name"
              v-model="title"
              type="text"
              placeholder="Map Name"
            />
          </div>
        </div>
        <div class="tool-slice row collapse">
          <div class="small-3">
            <label class="tool-label">Paper size:</label>
          </div>
          <div class="small-9">
            <select v-model="paperSize">
              <option v-for="(size, key) in paperSizes" :key="key" :value="key">
                {{ key }} ({{ size[0] }}mm &times; {{ size[1] }}mm)
              </option>
            </select>
          </div>
        </div>

        <div class="tool-slice row collapse">
          <div class="small-3">
            <label class="tool-label">Download:</label>
          </div>
          <div class="small-9">
            <div class="expanded button-group">
              <a
                class="button"
                title="JPG for quick and easy printing"
                @click="print('jpg')"
                ><i class="fa fa-file-image-o"></i><br />JPG</a
              >
              <a
                class="button"
                title="Geospatial PDF for use in PDF Maps and Adobe Reader"
                @click="print('pdf')"
                ><i class="fa fa-print"></i><br />PDF</a
              >
              <a
                class="button"
                title="GeoTIFF for use in QGIS on the desktop"
                @click="print('tif')"
                ><i class="fa fa-picture-o"></i><br />GeoTIFF</a
              >
              <a
                class="button"
                title="Legends of active layers"
                @click="layerlegends.toggleLegends()"
                ><i class="fa fa-file-pdf-o"></i><br />Legend</a
              >
            </div>
          </div>
        </div>

        <div class="tool-slice row collapse">
          <div class="small-3">
            <div class="switch tiny">
              <input
                id="toggleRetainBoundingbox"
                class="switch-input"
                type="checkbox"
                :checked="settings.print.retainBoundingbox"
                @change="toggleRetainBoundingbox"
              />
              <label class="switch-paddle" for="toggleRetainBoundingbox">
                <span class="show-for-sr">Fit to screen bounding box</span>
              </label>
            </div>
          </div>
          <div class="small-9">
            <label for="toggleRetainBoundingbox"
              >Fit to screen bounding box</label
            >
          </div>
        </div>

        <div class="tool-slice row collapse">
          <div class="small-3">
            <div class="switch tiny">
              <input
                id="toggleSnapToFixedScale"
                class="switch-input"
                type="checkbox"
                :checked="settings.print.snapToFixedScale"
                @change="toggleSnapToFixedScale"
              />
              <label class="switch-paddle" for="toggleSnapToFixedScale">
                <span class="show-for-sr">Snap to nearest fixed scale</span>
              </label>
            </div>
          </div>
          <div class="small-9">
            <label for="toggleSnapToFixedScale"
              >Snap to nearest fixed scale</label
            >
          </div>
        </div>

        <hr class="row" />
        <div class="tool-slice row collapse">
          <div class="small-3">
            <label class="tool-label">Info:</label>
          </div>
          <div class="small-9 columns">
            <div class="expanded button-group">
              <label
                class="button expanded"
                for="spatialInfo"
                :title="importSpatialFileTypeDesc"
              >
                <i class="fa fa-info"></i> Spatial Info
              </label>
              <input
                id="spatialInfo"
                ref="spatialinfofile"
                type="file"
                class="show-for-sr"
                name="spatialinfofile"
                :accept="importSpatialFileTypes"
                @change="getSpatialInfo()"
              />
            </div>
          </div>

          <div class="small-3">
            <label class="tool-label">Transform:</label>
          </div>
          <div class="small-9 columns">
            <div class="expanded button-group">
              <label
                class="button expanded convertbutton"
                for="togeojson"
                :title="importSpatialFileTypeDesc"
              >
                <i class="fa fa-exchange"></i><br />Transform<br />(geojson)
              </label>
              <input
                id="togeojson"
                ref="togeojson"
                type="file"
                class="show-for-sr"
                name="convertfile"
                :accept="importSpatialFileTypes"
                @change="convertFormat('geojson', $event)"
              />

              <label
                class="button expanded convertbutton"
                for="togpkg"
                :title="importSpatialFileTypeDesc"
              >
                <i class="fa fa-exchange"></i><br />Transform<br />(gpkg)
              </label>
              <input
                id="togpkg"
                ref="togpkg"
                type="file"
                class="show-for-sr"
                name="convertfile"
                :accept="importSpatialFileTypes"
                @change="convertFormat('gpkg', $event)"
              />

              <label
                class="button expanded convertbutton"
                for="toshp"
                :title="importSpatialFileTypeDesc"
              >
                <i class="fa fa-exchange"></i><br />Transform<br />(shp)
              </label>
              <input
                id="toshp"
                ref="toshp"
                type="file"
                class="show-for-sr"
                name="convertfile"
                :accept="importSpatialFileTypes"
                @change="convertFormat('shp', $event)"
              />

              <label
                class="button expanded convertbutton"
                for="tocsv"
                :title="importSpatialFileTypeDesc"
              >
                <i class="fa fa-exchange"></i><br />Transform<br />(csv)
              </label>
              <input
                id="tocsv"
                ref="tocsv"
                type="file"
                class="show-for-sr"
                name="convertfile"
                :accept="importSpatialFileTypes"
                @change="convertFormat('csv', $event)"
              />
            </div>
          </div>
        </div>

        <hr class="row" />
        <div class="tool-slice row collapse">
          <div class="small-3">
            <label class="tool-label">Save view:</label>
          </div>
          <div class="small-9 columns">
            <div class="input-group">
              <input
                ref="savestatename"
                class="input-group-field"
                type="text"
                placeholder="Name for saved view"
              />
              <div class="input-group-button">
                <a class="button" @click="saveStateButton()">Save</a>
              </div>
            </div>
          </div>
        </div>
        <div class="tool-slice row collapse">
          <div class="small-3">
            <label class="tool-label">Export view:</label>
          </div>
          <div class="small-9 columns">
            <div class="expanded button-group">
              <a class="button expanded" @click="download()"
                ><i class="fa fa-download"></i> Download current view</a
              >
            </div>
          </div>
        </div>
        <div class="tool-slice row collapse">
          <div class="small-3">
            <label class="tool-label">Load view:</label>
          </div>
          <div class="small-9 columns">
            <div class="expanded button-group">
              <label class="button expanded" for="uploadFile"
                ><i class="fa fa-upload"></i> Upload view file</label
              ><input
                id="uploadFile"
                ref="statefile"
                type="file"
                class="show-for-sr"
                name="statefile"
                accept="application/json"
                @change="load()"
              />
            </div>
          </div>
        </div>
      </div>

      <div id="settings-flexible" class="tool-slice row collapse scroller">
        <div class="small-3">
          <label class="tool-label"></label>
        </div>
        <div class="small-9 columns">
          <div
            v-for="(_state, index) in states"
            :key="index"
            class="feature-row"
            style="overflow: hidden"
          >
            <div class="float-right button-group small">
              <a class="button" title="Open view" @click="open(_state)"
                ><i class="fa fa-folder-open"></i
              ></a>
              <a class="button" title="Download view" @click="download(_state)"
                ><i class="fa fa-download"></i
              ></a>
              <a
                class="button alert"
                title="Delete view"
                @click="remove(_state)"
                >✕</a
              >
            </div>
            {{ _state }}
          </div>
          <div v-if="states.length == 0" class="feature-row">
            No saved views yet
          </div>
        </div>
      </div>

      <div ref="legendsvg" class="hide">
        <gk-legend></gk-legend>
      </div>

      <img id="map-disclaimer" class="hide" :src="mapDisclaimerSvg" />

      <gk-layerlegends ref="layerlegends"></gk-layerlegends>
    </div>

    <div
      id="spatialInfoDialog"
      class="small reveal"
      data-reveal
      data-close-on-click="false"
    >
      <h3>{{ spatialInfo.title }}</h3>
      <div class="row feature-row">
        <div class="small-5 columns">Layer</div>
        <div class="small-2 columns">SRS</div>
        <div class="small-2 columns">Geometry</div>
        <div class="small-2 columns">Features</div>
        <div class="small-1 columns"></div>
      </div>
      <template
        v-for="(dslayers, index) in spatialInfo['datasources']"
        :key="index"
      >
        <div v-if="spatialInfo['datasourceCount'] > 1" class="row">
          <div class="small-12 columns datasource">
            <a>{{ dslayers['datasource'] }}</a>
          </div>
        </div>
        <div
          v-for="(l, innerIndex) in dslayers['layers']"
          :key="innerIndex"
          class="row feature-row"
        >
          <div class="small-5 columns">{{ l.layer }}</div>
          <div class="small-2 columns">{{ l.srs }}</div>
          <div class="small-2 columns">{{ l.geometry }}</div>
          <div class="small-2 columns">{{ l.features }}</div>
          <div class="small-1 columns">
            <a
              v-if="spatialInfo.upload"
              class="button tiny secondary float-right"
              @click="importLayer(dslayers['datasource'], l)"
              ><i class="fa fa-upload"></i
            ></a>
          </div>
        </div>
      </template>

      <button
        class="close-button"
        data-close
        aria-label="Close modal"
        type="button"
      >
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
  </div>
</template>

<script>
import { debounce } from 'lodash-es';

import localforage from 'localforage';
import hash from 'object-hash';
import kjua from 'kjua';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';

import env from '@/config/env';

import {
  importSpatialFileTypes,
  importSpatialFileTypeDesc,
} from '@/config/appData';

import { getPointResolution } from 'ol/proj';

import { unByKey } from 'ol/Observable';

import GeoJSON from 'ol/format/GeoJSON';

const geojson = new GeoJSON();

import ScaleLine from 'ol/control/ScaleLine';

import gkLegend from './Legend.vue';
import gkLayerlegends from './LayerLegends.vue';

import { assetUrl } from '@/utils/assets';

const mapDisclaimerSvg = assetUrl(
  '../../assets/images/map-disclaimer.svg',
  import.meta.url,
);

import { useSettingsStore } from '@/stores/settings';
import { useLoadingStore } from '@/stores/loading';

import { useMapStore } from '@/stores/map';
import { useAnnotationsStore } from '@/stores/annotations.js';
import { useStateStore } from '@/stores/state.js';
import { useActiveStore } from '@/stores/active.js';
import { useExportStore } from '@/stores/export.js';

export default {
  store: {
    whoami: 'whoami',
    dpmm: 'dpmm',
    view: 'view',
    mmPerInch: 'mmPerInch',
    displayResolution: 'displayResolution',
    activeMenu: 'activeMenu',
    activeSubmenu: 'activeSubmenu',
    screenHeight: 'layout.screenHeight',
    hintsHeight: 'layout.hintsHeight',
    leftPanelHeadHeight: 'layout.leftPanelHeadHeight',
  },
  components: { gkLegend, gkLayerlegends },
  setup() {
    return {
      mapDisclaimerSvg,
    };
  },
  data() {
    return {
      importSpatialFileTypes,
      importSpatialFileTypeDesc,
      spatialInfo: {},
      minDPI: 150,
      chunkSize: 200,
      paperSizes: {
        A0: [1189, 841],
        A1: [841, 594],
        A2: [594, 420],
        A3: [420, 297],
        A4: [297, 210],
      },
      paperSize: 'A3',
      printStatus: {
        oldLayout: {},
        layout: {},
        overviewMap: {},
        jobs: 0,
      },
      title: '',
      vectorFormat: 'geojson',
      states: [],
      vectorFormats: [
        { format: 'geojson', title: 'GeoJSON (web GIS)', name: 'GeoJSON' },
        { format: 'sqlite', title: 'SQLite', name: 'SQLite' },
        { format: 'gpkg', title: 'GeoPackage', name: 'GeoPackage' },
        { format: 'csv', title: 'CSV (Spreadsheet/Excel)', name: 'CSV' },
      ],
    };
  },
  // parts of the template to be computed live
  computed: {
    loading() {
      return useLoadingStore();
    },
    settings() {
      return useSettingsStore().settings;
    },
    active() {
      return useActiveStore().component;
    },
    annotations() {
      return useAnnotationsStore().component;
    },
    layerlegends() {
      return this.$refs.layerlegends;
    },
    olMapReady() {
      return useMapStore().olMapReady;
    },
    mapReady() {
      return useMapStore().ready;
    },
    map() {
      return useMapStore().component;
    },
    state() {
      return useStateStore();
    },
    olMap() {
      return this.map?.olMap;
    },
    touring() {
      return useStateStore().touring;
    },
    shortUrl: {
      cache: false,
      get() {
        if (!this.olMap) {
          return;
        }
        const lonlat = this.olMap.getView().getCenter();
        return $.param({
          lon: lonlat[0],
          lat: lonlat[1],
          scale: Math.round(this.map.getScale() * 1000),
        });
      },
    },
    finalTitle() {
      return this.title.length === 0 ? 'Quick Print' : this.title.trim();
    },
    hashKey() {
      return hash({
        extent: this.printStatus.layout.extent.join(' '),
        author: this.legendInfo().author,
        filename: this.finalTitle,
        time: Date.now(),
      });
    },
  },
  watch: {
    olMapReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseSaveMapState();
        }
      },
    },
  },
  mounted() {
    const vm = this;

    vm.exportStatus = vm.loading.register('export', 'Export Component');
    vm.exportStatus.phaseBegin('initialize', 10, 'Initialize');
    vm.fileNameRegEx = new RegExp('filename=[\'"](.+)[\'"]');
    vm._fileformats = [
      ['geojson', '.geojson', 'application/vnd.geo+json'],
      ['shp', '.shp', 'application/shp'],
      ['json', '.geojson', 'application/json'],
      ['gpx', '.gpx', 'application/gpx+xml'],
      ['gpkg', '.gpkg', 'application/x-sqlite3'],
      ['7zip', '.7z', 'application/x-7z-compressed'],
      ['zip', '.zip', 'application/zip'],
      ['tar', '.tar', 'application/x-tar'],
      ['tar.gz', '.tar.gz', 'application/x-gtar-compressed'],
      ['tar.bz', '.tar.bz', 'application/gzip'],
      ['tar.xz', '.tar.xz', 'application/gzip'],
    ];

    $('#spatialInfoDialog').on('closed.zf.reveal', () => {
      if (vm._importData) {
        if (vm._importData.failedCallback) {
          vm._importData.failedCallback('Cancelled');
        }
        delete vm._importData;
      }
    });

    vm.exportStatus.phaseEnd('initialize');

    vm.exportStatus.phaseBegin(
      'gk-init',
      80,
      "Listen 'gk-init' event",
      true,
      true,
    );
    useExportStore().setComponent(vm);
  },
  // methods callable from inside the template
  methods: {
    initialiseSaveMapState() {
      const vm = this;
      vm.olMap.on(
        'postrender',
        debounce(
          () => {
            vm.saveState();
          },
          1000,
          true,
        ),
      );
    },
    adjustHeight() {
      if (this.activeMenu === 'layers' && this.activeSubmenu === 'export') {
        //console.log("screenHeight=" + this.screenHeight)
        //console.log("fixedHeight=" + $("#settings-fixpart").height() )
        $('#settings-flexible').height(
          this.screenHeight -
            this.leftPanelHeadHeight -
            16 -
            $('#settings-fixpart').height() -
            this.hintsHeight,
        );
      }
    },
    toggleRetainBoundingbox() {
      this.settings.print.retainBoundingbox =
        !this.settings.print.retainBoundingbox;
      this.saveState();
    },
    toggleSnapToFixedScale() {
      this.settings.print.snapToFixedScale =
        !this.settings.print.snapToFixedScale;
      this.saveState();
    },
    // info for the legend block on the print raster
    legendInfo() {
      if (!this.map || !this.map.olMap) {
        return {};
      }
      const result = {
        title: this.finalTitle,
        author: 'Produced by the Department of Parks and Wildlife', //this.whoami.email,
        date: `Map last amended ${moment().toLocaleString()}`,
      };
      if (this.map) {
        result.km = (
          Math.round(this.map.getScale() * 40) / 1000
        ).toLocaleString();
        result.scale = `${this.paperSize} ${this.scales.scaleString}`;
      }
      return result;
    },
    exportVector(features, name, format) {
      //add applicaiton name and timestamp
      const filename = `${name || ''}.${
        this.profile.name
      }_export_${moment().format('YYYYMMDD_HHmmss')}`;
      const result = geojson.writeFeatures(features);
      const selectedFormat = format || this.vectorFormat;
      if (selectedFormat === 'geojson') {
        const blob = new window.Blob([result], {
          type: 'application/json;charset=utf-8',
        });
        saveAs(blob, `${filename}.geojson`);
      } else {
        this.downloadVector(selectedFormat, {
          filename,
          datasources: {
            parameter: 'features',
            default_geometry_type: 'auto',
            default_srs: 'EPSG:4326',
          },
          features: result,
          srs: 'EPSG:4326',
        });
      }
    },
    getFileFormat(filename) {
      return this._fileformats.find((f) => {
        return (
          filename.substring(filename.length - f[1].length).toLowerCase() ===
          f[1]
        );
      });
    },
    convertFormat(format, ev) {
      const file =
        ev.currentTarget.files.length > 0 ? ev.currentTarget.files[0] : null;
      ev.currentTarget.value = null;
      if (!file) {
        return;
      }

      const fileFormat = this.getFileFormat(file.name);
      if (!fileFormat) {
        alert(`Unsupported file format(${file.name})`);
        return;
      }
      if (fileFormat[0] === format) {
        alert('Target format is the same as source format.');
        return;
      }

      this.downloadVector(format, {
        datasources: {
          parameter: 'datafile',
          default_geometry_type: 'auto',
        },
        files: {
          datafile: file,
        },
        srs: 'EPSG:4326',
      });
    },
    downloadVector(format, options, callback) {
      const vm = this;
      const formData = new window.FormData();
      let tasks = 1;
      let defaultFileName = null;
      const functionCallback =
        callback ||
        function (_, msg) {
          if (msg) {
            alert(msg);
          }
        };

      const sendRequest = function () {
        if (tasks > 0) {
          return;
        }
        try {
          const req = new window.XMLHttpRequest();
          req.open('POST', `/download/${format}`);
          req.responseType = 'blob';
          req.withCredentials = true;
          req.onload = function () {
            try {
              if (req.status >= 400) {
                const reader = new FileReader();
                reader.addEventListener('loadend', (e) => {
                  functionCallback(false, e.target.result);
                });
                reader.readAsText(req.response);
              } else {
                let filename = null;
                if (req.getResponseHeader('Content-Disposition')) {
                  const matches = vm.fileNameRegEx.exec(
                    req.getResponseHeader('Content-Disposition'),
                  );
                  filename = matches && matches[1] ? matches[1] : null;
                }
                if (!filename) {
                  // TODO: Legacy code referenced undefined variables
                  // "files" and "fileFormat" here.
                  // Determine intended fallback filename.
                  filename = `download.${format}`;
                  //   filename =
                  //     files[0].name.substring(
                  //       0,
                  //       files[0].name.length - fileFormat[1].length,
                  //     ) +
                  //     "." +
                  //     format;
                }
                if (!filename) {
                  filename = `download.${format}`;
                }
                saveAs(req.response, filename);
                functionCallback(true);
              }
            } catch (ex) {
              functionCallback(false, ex.message || ex);
            }
          };
          req.send(formData);
        } catch (ex) {
          functionCallback(false, ex.message || ex);
        }
      };
      try {
        $.each(options, (key, value) => {
          if (key === 'layers') {
            formData.append('layers', JSON.stringify(options['layers']));
          } else if (key === 'datasources') {
            formData.append(
              'datasources',
              JSON.stringify(options['datasources']),
            );
          } else if (key === 'files') {
            $.each(value, (name, file) => {
              tasks += 1;
              const fileFormat = vm.getFileFormat(file.name);
              if (!fileFormat) {
                throw `Unsupported file format(${file.name})`;
              }
              if (!defaultFileName) {
                defaultFileName = `${file.name.substring(
                  0,
                  file.name.length - fileFormat[1].length,
                )}.${format}`;
              }

              const reader = new window.FileReader();
              reader.onload = (function () {
                const parameter = name;
                const [, fmt] = fileFormat;
                const filename = file.name;
                return function (e) {
                  formData.append(
                    parameter,
                    new window.Blob([e.target.result], { type: fmt }),
                    filename,
                  );
                  tasks -= 1;
                  sendRequest();
                };
              })();
              reader.readAsArrayBuffer(file);
            });
          } else {
            formData.append(key, value);
          }
        });

        tasks -= 1;
        sendRequest();
      } catch (ex) {
        callback(false, ex.message || ex);
      }
    },
    getSpatialInfo() {
      const file =
        this.$refs.spatialinfofile.files.length > 0
          ? this.$refs.spatialinfofile.files[0]
          : null;
      this.$refs.spatialinfofile.value = null;
      if (!file) {
        return;
      }
      const fileFormat = this.getFileFormat(file.name);
      if (!fileFormat) {
        alert(`Unsupported file format(${file.name})`);
        return;
      }
      const vm = this;
      const reader = new window.FileReader();
      reader.onload = function (event) {
        try {
          const formData = new window.FormData();
          formData.append(
            'datasource',
            new window.Blob([event.target.result], { type: fileFormat[2] }),
            file.name,
          );
          const req = new window.XMLHttpRequest();
          req.open('POST', '/ogrinfo');
          req.responseType = 'blob';
          req.withCredentials = true;
          req.onload = function () {
            try {
              const responseReader = new FileReader();
              responseReader.readAsText(req.response);
              if (req.status >= 400) {
                responseReader.addEventListener('loadend', (loadendEvent) => {
                  alert(loadendEvent.target.result);
                });
                delete vm._importData;
              } else {
                responseReader.addEventListener('loadend', (e) => {
                  if (!e.target.result) {
                    alert('No spatial data');
                    return;
                  }
                  const spatialInfo = JSON.parse(e.target.result);
                  if (!spatialInfo || !spatialInfo['layerCount']) {
                    alert('No spatial data');
                  } else {
                    vm.spatialInfo = spatialInfo;
                    vm.spatialInfo.title = file.name;
                    vm.spatialInfo.upload = false;
                    $('#spatialInfoDialog').foundation('open');
                  }
                });
              }
            } catch (ex) {
              alert(ex.message || ex);
            }
          };
          req.send(formData);
        } catch (ex) {
          alert(ex.message || ex);
        }
      };
      reader.readAsArrayBuffer(file);
    },
    importVector(file, callback, failedCallback, crsValidation) {
      const crsValidationSelected = crsValidation || false;

      // upload vector
      const vm = this;
      const fileFormat = this.getFileFormat(file.name);
      if (!fileFormat) {
        const msg = `Unsupported file format(${file.name})`;
        if (failedCallback) {
          failedCallback(msg);
        } else {
          alert(msg);
        }
        return;
      }

      try {
        if (fileFormat[0] === 'geojson' || fileFormat[0] === 'json') {
          const reader = new window.FileReader();
          reader.onload = function (e) {
            try {
              const features = new GeoJSON().readFeatures(e.target.result, {
                dataProjection: 'EPSG:4326',
              });
              if (features && features.length) {
                callback(features, fileFormat[0]);
              }
            } catch (ex) {
              if (failedCallback) {
                failedCallback(ex.message || ex);
              }
            }
          };
          reader.readAsText(file);
        } else {
          const reader = new window.FileReader();
          reader.onload = function (e) {
            try {
              vm._importData = {
                formData: new window.FormData(),
                callback,
                failedCallback,
              };
              vm._importData.formData.append(
                'datasource',
                new window.Blob([e.target.result], { type: fileFormat[2] }),
                file.name,
              );
              if (crsValidationSelected) {
                vm._importData.formData.append(
                  'crs_validation',
                  crsValidationSelected,
                );
              }
              const req = new window.XMLHttpRequest();
              req.open('POST', '/ogrinfo');
              req.responseType = 'blob';
              req.withCredentials = true;
              req.onload = function () {
                try {
                  const responseReader = new FileReader();
                  if (req.status >= 400) {
                    responseReader.readAsText(req.response);
                    responseReader.addEventListener(
                      'loadend',
                      (responseEvent) => {
                        if (failedCallback) {
                          failedCallback(responseEvent.target.result);
                        } else {
                          alert(responseEvent.target.result);
                        }
                      },
                    );
                    delete vm._importData;
                  } else {
                    responseReader.readAsText(req.response);
                    responseReader.addEventListener(
                      'loadend',
                      (responseEvent) => {
                        if (!responseEvent.target.result) {
                          if (failedCallback) {
                            failedCallback('No spatial data');
                          }
                          return;
                        }
                        const spatialInfo = JSON.parse(
                          responseEvent.target.result,
                        );
                        if (!spatialInfo || !spatialInfo['layerCount']) {
                          callback([], 'geojson');
                        } else if (spatialInfo['layerCount'] === 1) {
                          vm.importLayer(
                            spatialInfo['datasources'][0]['datasource'],
                            spatialInfo['datasources'][0]['layers'][0],
                            true,
                          );
                        } else {
                          vm.spatialInfo = spatialInfo;
                          vm.spatialInfo.title =
                            'Please choose the layer to import';
                          vm.spatialInfo.upload = true;
                          $('#spatialInfoDialog').foundation('open');
                        }
                      },
                    );
                  }
                } catch (ex) {
                  if (failedCallback) {
                    failedCallback(ex.message || ex);
                  } else {
                    alert(ex.message || ex);
                  }
                }
              };
              req.send(vm._importData.formData);
            } catch (ex) {
              if (failedCallback) {
                failedCallback(ex.message || ex);
              }
            }
          };
          reader.readAsArrayBuffer(file);
        }
      } catch (ex) {
        if (failedCallback) {
          failedCallback(ex.message || ex);
        }
      }
    },
    importLayer(datasource, selectedLayer, autoChoose) {
      const fileFormat = this.getFileFormat(datasource);
      const importData = this._importData;

      try {
        if (!importData) {
          alert('Import data is missing.');
          return;
        }
        if (!fileFormat) {
          const msg = `Unsupported file format(${datasource})`;
          if (importData.failedCallback) {
            importData.failedCallback(msg);
          } else {
            alert(msg);
          }
          return;
        }
        if (!selectedLayer) {
          const msg = 'Please choose import layer.';
          if (importData.failedCallback) {
            importData.failedCallback(msg);
          } else {
            alert(msg);
          }
          return;
        }
        if (selectedLayer.featureCount <= 0) {
          importData.callback([], 'geojson');
          return;
        }
        const layers = {
          default_geometry_type: 'POINT',
          layer: selectedLayer.layer,
          srs: 'EPSG:4326',
          sourcelayers: {
            parameter: 'datasource',
            datasource,
            layer: selectedLayer.layer,
            //default_srs:"EPSG:4326"
          },
        };
        importData.formData.append('layers', JSON.stringify(layers));
        const req = new window.XMLHttpRequest();
        req.open('POST', '/download/geojson');
        req.responseType = 'text';
        req.withCredentials = true;
        req.onload = function () {
          try {
            if (req.status >= 400) {
              if (importData.failedCallback) {
                importData.failedCallback(req.response);
              } else {
                alert(req.response);
              }
            } else {
              const features = GeoJSON().readFeatures(req.response, {
                dataProjection: 'EPSG:4326',
              });
              if (features && features.length) {
                features.forEach((feature) => {
                  feature.set('crs', selectedLayer.crs);
                });
                importData.callback(features, fileFormat[0]);
              }
            }
          } catch (ex) {
            if (importData.failedCallback) {
              importData.failedCallback(ex.message || ex);
            } else {
              alert(ex.message || ex);
            }
          }
        };
        req.send(importData.formData);
      } catch (ex) {
        if (importData.failedCallback) {
          importData.failedCallback(ex.message || ex);
        } else {
          alert(ex.message || ex);
        }
      } finally {
        delete this._importData;
        if (!autoChoose) {
          $('#spatialInfoDialog').foundation('close');
        }
      }
    },
    // resize map to page dimensions (in mm) for printing, save layout
    prepareMapForPrinting() {
      const vm = this;
      $('body').css('cursor', 'progress');
      if (this.printStatus.jobs <= 0) {
        //save overviewMap status and enable overviewMap if not enabled
        this.printStatus.overviewMap.enabled =
          this.map.isControlEnabled('overviewMap');
        this.printStatus.overviewMap.collapsed = this.map
          .getControl('overviewMap')
          .getCollapsed();
        if (this.printStatus.overviewMap.collapsed) {
          this.map.getControl('overviewMap').setCollapsed(false);
        }
        if (!this.printStatus.overviewMap.enabled) {
          this.map.enableControl('overviewMap', true);
        }

        //no print job is processing, get the map size and scale for recovering.
        this.printStatus.oldLayout.size = this.olMap.getSize();
        this.printStatus.oldLayout.scale = this.map.getScale();
        this.printStatus.oldLayout.extent = this.olMap
          .getView()
          .calculateExtent(this.olMap.getSize());

        this.printStatus.dpmm = this.minDPI / this.mmPerInch;

        //disable the interactions to prevent the user from operating the map
        this.printStatus.interactions = this.olMap
          .getInteractions()
          .getArray()
          .slice(0);
        $.each(this.printStatus.interactions, (index, interact) => {
          vm.olMap.removeInteraction(interact);
        });

        //disable the controls to prevent the user from operating the map
        this.printStatus.controls = [];
        $.each(this.map.mapControls, (key, control) => {
          if (key === 'overviewMap') {
            //overviewMap has been processed, ignore here
            return;
          }
          if (control.enabled) {
            vm.printStatus.controls.push(key);
            vm.map.enableControl(key, false);
          }
        });

        this.printStatus.startTime = new Date();
      }

      [this.printStatus.layout.width, this.printStatus.layout.height] =
        this.paperSizes[this.paperSize];

      //adjust the map for printing.
      if (this.settings.print.retainBoundingbox) {
        this.printStatus.layout.size = [
          this.dpmm * this.printStatus.layout.width,
          this.dpmm * this.printStatus.layout.height,
        ];
        this.olMap.setSize(this.printStatus.layout.size);
        this.olMap
          .getView()
          .fit(this.printStatus.oldLayout.extent, this.olMap.getSize());
        this.printStatus.layout.scale = this.settings.print.snapToFixedScale
          ? this.map.getFixedScale()
          : this.map.getScale();
        if (this.settings.print.snapToFixedScale) {
          this.map.setScale(this.printStatus.layout.scale);
        }
      } else {
        this.printStatus.layout.scale = this.settings.print.snapToFixedScale
          ? this.map.getFixedScale(this.printStatus.oldLayout.scale)
          : this.printStatus.oldLayout.scale;
        this.printStatus.layout.size = [
          this.dpmm * this.printStatus.layout.width,
          this.dpmm * this.printStatus.layout.height,
        ];
        this.olMap.setSize(this.printStatus.layout.size);
        if (this.settings.print.snapToFixedScale) {
          this.map.setScale(this.printStatus.layout.scale);
        }
      }
      // Add scale line to the printed map
      const resolution = getPointResolution(
        'EPSG:4326',
        this.olMap.getView().getResolution(),
        this.olMap.getView().getCenter(),
        'm',
      );
      const dpi = 96;
      const inchesPerMeter = 1000 / 25.4;
      const newscale = (resolution * inchesPerMeter * dpi) / 1000;

      //resolution adjusted according to the printed map
      vm.olMap
        .getView()
        .setResolution(
          (this.olMap.getView().getResolution() *
            this.printStatus.layout.scale) /
            newscale,
        );
      const scaleLine = new ScaleLine({
        bar: true,
        text: true,
        minWidth: 125,
      });
      scaleLine.setDpi(this.dpmm * 25.4);
      vm.olMap.addControl(scaleLine);

      //extent is changed because the scale is adjusted to the closest fixed scale, recalculated the extent again
      this.printStatus.layout.extent = this.olMap
        .getView()
        .calculateExtent(this.olMap.getSize());

      /*
        var  msg = (this.settings.print.retainBoundingbox)?"Retain boundingbox":"Retain scale"
        msg += (this.settings.print.snapToFixedScale)?" and snap to fixed scale":""
        msg += " : old extent = " + this.printStatus.oldLayout.extent + "\t new extent = " + this.printStatus.layout.extent + "\told scale = " + this.printStatus.oldLayout.scale + "\texpected scale = " + this.printStatus.layout.scale + "\t new scale=" + this.map.getScale()  + "\t old size =" + this.printStatus.oldLayout.size + "\texpected size = " + this.printStatus.layout.size + "\t new size = " + this.olMap.getSize()
        console.log(msg)
        */

      this.printStatus.jobs =
        this.printStatus.jobs >= 0 ? this.printStatus.jobs + 1 : 1;
    },
    // restore map to viewport dimensions
    restoreMapFromPrinting() {
      const vm = this;
      this.printStatus.jobs -= 1;
      if (this.printStatus.jobs <= 0) {
        //all print jobs are done
        //restore overview map
        if (this.printStatus.overviewMap.collapsed) {
          this.map.getControl('overviewMap').setCollapsed(true);
        }
        if (!this.printStatus.overviewMap.enabled) {
          this.map.enableControl('overviewMap', false);
        }
        //restore the map size and map scale
        this.olMap.setSize(this.printStatus.oldLayout.size);
        this.map.setScale(this.printStatus.oldLayout.scale);
        //restore the interactions
        $.each(this.printStatus.interactions, (index, interact) => {
          vm.olMap.addInteraction(interact);
        });
        //restore controls
        $.each(this.printStatus.controls, (index, controlKey) => {
          vm.map.enableControl(controlKey, true);
        });
        const scaleWrapper = document.getElementById('scaleWrapper');
        const scaleElement = document.querySelector('.ol-scale-bar');
        if (scaleWrapper) {
          scaleWrapper.remove(); // Removes the element from the DOM
        }
        if (scaleElement) {
          scaleWrapper.remove();
        }
        this.printStatus.endTime = new Date();
        $('body').css('cursor', 'default');
      }
    },
    // generate legend block, scale ruler is 40mm wide
    renderLegend(hashKey) {
      const qrcanvas = hashKey
        ? kjua({
            text: `${env.s3Service}/download/${hashKey}.pdf`,
            render: 'canvas',
            size: 100,
          })
        : null;
      return [
        `data:image/svg+xml;utf8,${encodeURIComponent(
          this.$refs.legendsvg.innerHTML,
        )}`,
        qrcanvas,
      ];
    },
    // POST a generated JPG to the gokart server backend to convert to GeoPDF
    blobGDAL(blob, name, format, hashKey) {
      const vm = this;
      const _func = function (legendData) {
        try {
          // Function to split the Blob into chunks and send each chunk
          const sendChunk = function (start, uploadId) {
            const end = Math.min(start + vm.chunkSize * 1024, blob.size); // 200KB
            const chunk = blob.slice(start, end);

            const formData = new window.FormData();
            formData.append('extent', vm.printStatus.layout.extent.join(' '));
            formData.append('chunk', chunk, `${name}.chunk`);
            formData.append('start', start);
            formData.append('end', end);
            formData.append('totalSize', blob.size);
            formData.append('upload_id', uploadId);

            if (format === 'pdf' && legendData) {
              formData.append('legends', legendData, `${name}.legend.pdf`);
            }
            formData.append(
              'dpi',
              Math.round(vm.printStatus.layout.canvasPxPerMM * 25.4),
            );
            formData.append('title', vm.finalTitle);
            formData.append('author', vm.legendInfo().author);
            if (hashKey) {
              formData.append('hash_key', hashKey);
            }

            const req = new window.XMLHttpRequest();
            req.open('POST', `/gdal/${format}`);
            req.withCredentials = true;
            req.responseType = 'blob';

            req.onload = function () {
              if (req.status >= 200 && req.status < 300) {
                if (end < blob.size) {
                  // Send the next chunk
                  sendChunk(end, uploadId);
                } else {
                  saveAs(req.response, `${name}.${format}`);
                }
              } else {
                const reader = new FileReader();
                reader.onload = function () {
                  try {
                    const response = JSON.parse(reader.result);
                    if (response.error) {
                      alert(`Error: ${response.error}`);
                    } else {
                      alert('An error occurred. Please try again.');
                    }
                  } catch {
                    alert('An error occurred. Please try again.');
                  }
                };
                reader.readAsText(req.response);
              }
            };

            req.onerror = function () {
              alert('Request failed. Please try again.');
            };

            req.send(formData);
          };

          const uploadId = ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(
            /[018]/g,
            (c) =>
              (
                c ^
                (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))
              ).toString(16),
          );
          // Start sending chunks
          sendChunk(0, uploadId);
        } catch (error) {
          alert(`An error occurred: ${error.message}`);
        }
      };
      if (format === 'pdf') {
        vm.layerlegends.getLegendBlob(true, true, (legendData) => {
          _func(legendData);
        });
      } else {
        _func();
      }
    },
    // make a printable raster from the map

    print(format) {
      // rig the viewport to have printing dimensions
      this.prepareMapForPrinting();
      let timer;
      const vm = this;
      // wait until map is rendered before continuing
      const whiteout = vm.olMap.on('precompose', () => {
        const mapElement = document.getElementById('map');
        const canvas = mapElement.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        ctx.beginPath();
        ctx.rect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.fill();
      });
      let mainmapComposing = null;
      let overviewMapComposing = null;
      let mapElement = document.getElementById('map');
      let canvas = mapElement.querySelector('canvas');
      let overviewMapCanvas = null;
      const postcomposeFunc = function () {
        timer && clearTimeout(timer);
        timer = setTimeout(() => {
          // remove composing watcher
          unByKey(whiteout);
          unByKey(mainmapComposing);
          unByKey(overviewMapComposing);
          const ctx = canvas.getContext('2d');

          const img = new window.Image();
          const hashKey = format !== 'jpg' ? vm.hashKey : null;
          const legend = vm.renderLegend(format === 'pdf' ? hashKey : null);
          const [url, qrcanvas] = legend;

          // wait until legend is rendered
          img.onerror = function (err) {
            window.alert(JSON.stringify(err));
            vm.restoreMapFromPrinting();
          };
          img.onload = function () {
            // Add Scale bar to the canvas
            const scaleElement = document.querySelector('.ol-scale-bar');
            const scaleWrapper = document.createElement('div');

            scaleWrapper.id = 'scaleWrapper';
            scaleWrapper.style.border = '2px solid black';
            scaleWrapper.style.position = 'relative';
            scaleWrapper.style.display = 'inline-block';
            scaleWrapper.style.width = `${scaleElement.offsetWidth + 40}px`;
            scaleWrapper.style.padding = '40px';
            scaleWrapper.style.paddingTop = '15px';
            scaleWrapper.style.background = 'rgba(255, 255, 255, 0.8)';

            // Wrap the scaleElement inside the new wrapper
            scaleElement.parentNode.insertBefore(scaleWrapper, scaleElement);
            scaleWrapper.appendChild(scaleElement);
            // Capture the wrapper instead of the element itself
            html2canvas(scaleWrapper, {
              logging: true,
              backgroundColor: null,
            }).then((scaleCanvas) => {
              //draw scale bar
              ctx.drawImage(scaleCanvas, canvas.width - scaleCanvas.width, 0);

              //draw overview map
              ctx.drawImage(
                overviewMapCanvas,
                canvas.width - overviewMapCanvas.width - 2,
                2,
                overviewMapCanvas.width,
                overviewMapCanvas.height,
              );
              //draw overview map rectangle
              const box = $('.ol-custom-overviewmap').find(
                '.ol-overviewmap-box',
              );
              if (box.length) {
                const width = box.width() * vm.displayResolution[0];
                const height = box.height() * vm.displayResolution[1];
                const x =
                  box.parent().position().left * vm.displayResolution[0];
                const y = box.parent().position().top * vm.displayResolution[1];
                ctx.beginPath();
                ctx.rect(
                  canvas.width - overviewMapCanvas.width - 2 + x,
                  2 + y,
                  width,
                  height,
                );
                ctx.strokeStyle = 'red';
                ctx.lineWidth = 2;
                ctx.stroke();
              }
              //draw overview map border
              ctx.beginPath();
              ctx.rect(
                canvas.width - overviewMapCanvas.width - 4,
                0,
                overviewMapCanvas.width + 4,
                overviewMapCanvas.height + 4,
              );
              ctx.strokeStyle = 'black';
              ctx.lineWidth = 2;
              ctx.stroke();
              // legend is 12cm wide
              vm.printStatus.layout.canvasPxPerMM =
                canvas.width / vm.printStatus.layout.width;
              let height =
                (120 * vm.printStatus.layout.canvasPxPerMM * img.height) /
                img.width;
              ctx.drawImage(
                img,
                0,
                0,
                120 * vm.printStatus.layout.canvasPxPerMM,
                height,
              );

              const disclaimerImg = $('#map-disclaimer').get(0);
              ({ height } = disclaimerImg);
              ctx.drawImage(
                disclaimerImg,
                canvas.width - disclaimerImg.width,
                canvas.height - height,
                disclaimerImg.width,
                height,
              );

              //draw qr code
              if (qrcanvas) {
                ctx.drawImage(qrcanvas, 2, canvas.height - qrcanvas.height - 2);
              }
              window.URL.revokeObjectURL(url);
              const filename = vm.finalTitle.replace(/ +/g, '_');
              canvas.toBlob(
                (blob) => {
                  vm.restoreMapFromPrinting();
                  if (format === 'jpg') {
                    saveAs(blob, `${filename}.jpg`);
                  } else {
                    vm.blobGDAL(blob, filename, format, hashKey);
                  }
                },
                'image/jpeg',
                0.9,
              );
            });
          };

          img.src = url;
          // only output after 5 seconds of no tiles
        }, 5000);
      };
      mainmapComposing = vm.olMap.on('postcompose', () => {
        mapElement = document.getElementById('map');
        canvas = mapElement.querySelector('canvas');
        if (!overviewMapComposing) {
          overviewMapComposing = vm.map
            .getControl('overviewMap')
            .getOverviewMap()
            .on('postcompose', () => {
              overviewMapCanvas = canvas;
              postcomposeFunc();
            });
          vm.map.getControl('overviewMap').getOverviewMap().renderSync();
        }
      });
      vm.olMap.renderSync();
    },
    download(key) {
      if (key) {
        // download JSON blob from the state store
        localforage.getItem('sssStateStore').then((store) => {
          if (key in store) {
            const blob = new window.Blob(
              [JSON.stringify(store[key], null, 2)],
              {
                type: 'application/json;charset=utf-8',
              },
            );
            saveAs(blob, `${key}.sss`);
          }
        });
      } else {
        // download JSON blob of the current state
        localforage.getItem('sssOfflineStore').then((store) => {
          const blob = new window.Blob([JSON.stringify(store, null, 2)], {
            type: 'application/json;charset=utf-8',
          });
          saveAs(blob, `sss_view_${moment().format('YYYY-MM-DD-HHmm')}.sss`);
        });
      }
    },
    open(key) {
      // load the JSON blob from the state store into the offline store
      localforage.getItem('sssStateStore').then((store) => {
        if (key in store) {
          localforage.setItem('sssOfflineStore', store[key]).then(() => {
            document.location.reload();
          });
        }
      });
    },
    remove(key) {
      // if there's a key matching in the state store, remove it
      const vm = this;
      localforage.getItem('sssStateStore').then((store) => {
        if (key in store) {
          delete store[key];
          vm.states = Object.keys(store);
          localforage.setItem('sssStateStore', store);
        }
      });
    },
    load() {
      // upload JSON into a state slot
      const vm = this;
      const reader = new window.FileReader();
      if (this.$refs.statefile.files.length > 0) {
        const filename = this.$refs.statefile.files[0].name;
        const key = filename.substring(0, filename.lastIndexOf('.'));
        reader.onload = function (e) {
          localforage.getItem('sssStateStore', (err, value) => {
            let store = {};
            if (value) {
              store = value;
            }
            store[key] = JSON.parse(e.target.result);
            localforage.setItem('sssStateStore', store).then(() => {
              vm.states = Object.keys(store);
            });
          });
        };
        reader.readAsText(this.$refs.statefile.files[0]);
      }
    },
    async saveState() {
      const vm = this;

      // don't save if user is in tour
      if (vm.touring) {
        return;
      }

      // TODO: Make sure we are persisting all the important data the legacy application was.
      //
      // Legacy persistentData schema contained:
      // - view.center
      // - view.scale
      // - activeLayers
      // - annotations (GeoJSON)
      // - drawingLogs
      // - redoPointer
      // - drawingSequence
      // - settings (now in settings store)
      //
      // Verify:
      // - current map centre is synchronised into state.view.center
      // - current map scale is synchronised into state.view.scale
      // - active layers are synchronised into state.activeLayers
      // - annotations are synchronised into state.annotations
      // - settings store is persisted separately
      // - transient UI state (touring, tourVersion, activeMenu, saved, hints, etc.)
      //   is either intentionally persisted or explicitly excluded
      //
      // Check the history of this method if required.

      await localforage.setItem(
        'sssOfflineStore',
        vm.state.getPersistentState(),
      );
    },
    async saveNamedState(key) {
      const states = (await localforage.getItem('sssStateStore')) || {};

      states[key] = structuredClone(this.state.$state);

      await localforage.setItem('sssStateStore', states);
    },
    async saveStateButton() {
      let key = this.$refs.savestatename.value;

      if (!key) {
        key = moment().format('DD/MM/YYYY HH:mm');
      }

      // Keep offline state and named snapshots in sync with
      // legacy behaviour.
      await this.saveState();
      await this.saveNamedState(key);
    },
  },
};
</script>

<style>
.datasource {
  font-size: 18px;
  font-weight: bold;
  font-style: italic;
  background-color: #266f78;
}
.convertbutton {
  padding-left: 2px;
  padding-right: 2px;
}
</style>
