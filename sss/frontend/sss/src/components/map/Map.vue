<template>
  <div
    id="map"
    class="map"
    tabindex="0"
    :style="{ backgroundImage: `url(${bgImage})` }"
  >
    <gk-info ref="info"></gk-info>
  </div>
  <gk-scales ref="scales"></gk-scales>
  <gk-search ref="search"></gk-search>
  <gk-featuredetail ref="featuredetail"></gk-featuredetail>
  <gk-measure ref="measure"></gk-measure>
  <gk-weatherforecast ref="weatherforecast"></gk-weatherforecast>
  <gk-toolbox ref="toolbox"></gk-toolbox>
</template>

<script>
import OlMap from 'ol/Map';

import Feature from 'ol/Feature';
import OlView from 'ol/View';

import Point from 'ol/geom/Point';
import MultiPoint from 'ol/geom/MultiPoint';
import Polygon from 'ol/geom/Polygon';
import LineString from 'ol/geom/LineString';
import MultiLineString from 'ol/geom/MultiLineString';
import MultiPolygon from 'ol/geom/MultiPolygon';
import GeometryCollection from 'ol/geom/GeometryCollection';
import LinearRing from 'ol/geom/LinearRing';

import DragPan from 'ol/interaction/DragPan';
import DoubleClickZoom from 'ol/interaction/DoubleClickZoom';
import KeyboardPan from 'ol/interaction/KeyboardPan';
import KeyboardZoom from 'ol/interaction/KeyboardZoom';
import { defaults as defaultInteractions } from 'ol/interaction';

import Control from 'ol/control/Control';
import FullScreen from 'ol/control/FullScreen';
import Zoom from 'ol/control/Zoom';
import OverviewMap from 'ol/control/OverviewMap';
import ScaleLine from 'ol/control/ScaleLine';
import MousePosition from 'ol/control/MousePosition';
import Attribution from 'ol/control/Attribution';

import Stroke from 'ol/style/Stroke';

import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import Graticule from 'ol/layer/Graticule';

import VectorSource from 'ol/source/Vector';
import ImageWMS from 'ol/source/ImageWMS';
import TileWMS from 'ol/source/TileWMS';

import WMTS from 'ol/source/WMTS';
import WMTSTileGrid from 'ol/tilegrid/WMTS';
import TileGrid from 'ol/tilegrid/TileGrid';

import WMSCapabilities from 'ol/format/WMSCapabilities';

import { getDistance } from 'ol/sphere';

import { degreesToStringHDMS } from 'ol/coordinate';
import { noModifierKeys } from 'ol/events/condition';

import { extend, getTopLeft, getWidth, isEmpty, createEmpty } from 'ol/extent';

import Event from 'ol/events/Event';

import { get } from 'ol/proj';

import GeoJSON from 'ol/format/GeoJSON';

const geojson = new GeoJSON();

import proj4 from 'proj4';
import { bbox, buffer, point } from '@turf/turf';

import env from '@/config/env';

import bgPng from '../../assets/images/bg.png';

import { isKbLayer, getLayerId, getLayerUrl } from '@/utils';

import { fixedScales, matrixSets, resolutions } from '@/config/appData.js';

import gkInfo from './Info.vue';
import gkScales from './Scales.vue';
import gkSearch from './Search.vue';
import gkFeaturedetail from './FeatureDetail.vue';
import gkMeasure from './Measure.vue';
import gkWeatherforecast from './WeatherForecast.vue';
import gkToolbox from './Toolbox.vue';

import { useMapStore } from '@/stores/map';
import { useLoadingStore } from '@/stores/loading';
import { useCatalogueStore } from '@/stores/catalogue';
import { useAnnotationsStore } from '@/stores/annotations';
import { useActiveStore } from '@/stores/active';
import { useMeasureStore } from '@/stores/measure';
import { useStateStore } from '@/stores/state';
import { useSettingsStore } from '@/stores/settings';

export default {
  store: {
    dpmm: 'dpmm',
    view: 'view',
    displayResolution: 'displayResolution',
  },
  components: {
    gkInfo,
    gkScales,
    gkSearch,
    gkMeasure,
    gkFeaturedetail,
    gkWeatherforecast,
    gkToolbox,
  },
  setup() {
    return {
      bgImage: bgPng,
    };
  },
  data() {
    return {
      olMap: null,
      fixedScales,
      scale: 0,
      mapControls: {},
      graticule: new Graticule({
        map: this.olMap,
        strokeStyle: new Stroke({
          color: 'rgba(0, 0, 0, 0.4)',
          width: 0.5,
          lineDash: null, // Solid line style
        }),
        intervals: [5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.01, 0.005, 0.002, 0.001],
        showLabels: true,
        lonLabelPosition: 0.02,
        latLabelPosition: 0.98,
        latLabelFormatter(lat) {
          let formattedLat = Math.abs(Math.round(lat * 1000) / 1000);
          formattedLat += lat < 0 ? 'S' : lat > 0 ? 'N' : '';
          return formattedLat;
        },
        lonLabelFormatter(lon) {
          let formattedLon = Math.abs(Math.round(lon * 1000) / 1000);
          formattedLon += lon < 0 ? 'W' : lon > 0 ? 'E' : '';
          return formattedLon;
        },
      }),
      dragPanInter: new DragPan({
        condition(mapBrowserEvent) {
          if (
            mapBrowserEvent.pointerEvent &&
            mapBrowserEvent.pointerEvent.button === 1
          ) {
            return false;
          }
          return noModifierKeys(mapBrowserEvent);
        },
      }),
      doubleClickZoomInter: new DoubleClickZoom(),
      keyboardPanInter: new KeyboardPan(),
      keyboardZoomInter: new KeyboardZoom(),
      middleDragPanInter: new DragPan({
        condition(mapBrowserEvent) {
          if (
            mapBrowserEvent.pointerEvent &&
            mapBrowserEvent.pointerEvent.button === 1
          ) {
            mapBrowserEvent.preventDefault();
            return true;
          }
          return false;
        },
      }),
    };
  },
  // parts of the template to be computed live
  computed: {
    loading() {
      return useLoadingStore();
    },
    catalogue() {
      return useCatalogueStore().component;
    },
    annotations() {
      return useAnnotationsStore().component;
    },
    active() {
      return useActiveStore().component;
    },
    measure() {
      return useMeasureStore().component;
    },
    displayGraticule() {
      return useSettingsStore().settings.displayGraticule;
    },
    // because the viewport size changes when the tab pane opens, don't cache the map width and height
    width: {
      cache: false,
      get: function get() {
        return $('#map').width();
      },
    },
    height: {
      cache: false,
      get: function get() {
        return $('#map').height();
      },
    },
    extent() {
      return this.olMap.getView().calculateExtent(this.olMap.getSize());
    },
    resolution() {
      return this.olMap.getView().getResolution();
    },
  },
  watch: {
    displayGraticule(newValue) {
      this.showGraticule(newValue);
    },
  },
  mounted() {
    this.mapStatus = this.loading.register('olMap', 'Open layer map Component');
    this.initialiseMapInternals();
    this.init();
    useMapStore().setMap(this.olMap);
    useMapStore().setComponent(this);
  },
  // methods callable from inside the template
  methods: {
    initialiseMapInternals() {
      this.mapStatus.phaseBegin('initialize', 20, 'Initialize');

      this.svgBlobs = {};
      this.svgTemplates = {};
      this.cachedStyles = {};
      this.jobs = {};

      this._setRefreshInterval = function (layer, interval) {
        layer.refresh = interval;
        if (layer.dependentLayers) {
          $.each(layer.dependentLayers, (index, dependentLayer) => {
            if (dependentLayer.inheritRefresh) {
              dependentLayer['mapLayer'].stopAutoRefresh();
            }
          });
        }
      };
      this._stopAutoRefresh = function (olLayer) {
        if (olLayer.autoRefresh) {
          clearInterval(olLayer.autoRefresh);
          delete olLayer.autoRefresh;
        }
        if (olLayer.dependentLayers) {
          $.each(olLayer.dependentLayers, (index, dependentLayer) => {
            if (dependentLayer['mapLayer']) {
              dependentLayer['mapLayer'].stopAutoRefresh();
            }
          });
        }
      };

      this._startAutoRefresh = function (olLayer) {
        if (olLayer.layer) {
          if (olLayer.layer.refresh && !olLayer.autoRefresh) {
            olLayer.autoRefresh = setInterval(() => {
              olLayer.refresh();
            }, olLayer.layer.refresh * 1000);
          }
        }
        if (olLayer.dependentLayers) {
          $.each(olLayer.dependentLayers, (index, dependentLayer) => {
            if (dependentLayer['mapLayer'] && dependentLayer['mapLayer'].show) {
              dependentLayer['mapLayer'].startAutoRefresh();
            }
          });
        }
      };

      this._postRemove = function (olLayer) {
        this._stopAutoRefresh(olLayer);
        if (olLayer.autoTimelineRefresh) {
          clearTimeout(olLayer.autoTimelineRefresh);
          olLayer.autoTimelineRefresh = null;
        }
        if (!olLayer.dependentLayer) {
          delete olLayer['mapLayer'];
          delete olLayer['layer'];
        }
      };

      // generate matrix IDs from name and level number
      $.each(matrixSets, (projection, innerMatrixSets) => {
        $.each(innerMatrixSets, (tileSize, matrixSet) => {
          const matrixIds = new Array(
            matrixSet.maxLevel - matrixSet.minLevel + 1,
          );
          for (let z = matrixSet.minLevel; z <= matrixSet.maxLevel; ++z) {
            matrixIds[z] = `${matrixSet.name}:${z}`;
          }
          matrixSet.matrixIds = matrixIds;
        });
      });
      this.mapStatus.phaseEnd('initialize');

      this.mapInternalsInitialised = true;
    },
    initialiseMapDisplayResolution() {
      const vm = this;
      this.mapStatus.phaseBegin(
        'gk-init',
        60,
        "Listen 'gk-init' event",
        true,
        true,
      );
      //   TODO Double check what which componenets needed to be initiased before running the code
      //   this.$on('gk-init', function () {
      this.mapStatus.phaseEnd('gk-init');

      this.mapStatus.phaseBegin('post-init', 20, 'Post initialize');
      if ($('#map .ol-viewport canvas').attr('width')) {
        vm.displayResolution[0] =
          Math.round(
            ($('#map .ol-viewport canvas').attr('width') /
              $('#map .ol-viewport canvas').width()) *
              100,
          ) / 100;
      }
      if ($('#map .ol-viewport canvas').attr('height')) {
        vm.displayResolution[1] =
          Math.round(
            ($('#map .ol-viewport canvas').attr('height') /
              $('#map .ol-viewport canvas').height()) *
              100,
          ) / 100;
      }
      // vm.showGraticule(vm.displayGraticule);

      this.mapStatus.phaseEnd('post-init');
      return true;
      // });
    },
    createEvent(source, type, options) {
      const event = new Event(type);

      event.target = source;

      if (options) {
        Object.assign(event, options);
      }

      return event;
    },
    clearFeatureProperties(feature) {
      $.each(feature.getKeys(), (index, key) => {
        if (key !== feature.getGeometryName()) {
          feature.unset(key);
        }
      });
    },
    cloneFeature(feat, cloneGeometry, excludedProperties) {
      if (cloneGeometry === false) {
        const feature = new Feature();
        $.each(feat.getProperties(), (key, value) => {
          if (key === feat.getGeometryName()) {
            return;
          }
          if (excludedProperties && excludedProperties.includes(key)) {
            return;
          }
          feature.set(key, value, true);
        });
        return feature;
      } else {
        const feature = feat.clone();
        if (excludedProperties) {
          $.each(excludedProperties, (index, p) => {
            feature.unset(p, true);
          });
        }
        return feature;
      }
    },
    isGeometryEqual(geom1, geom2, epsilon) {
      epsilon = epsilon === null || epsilon === undefined ? false : epsilon;
      const initGeom = function (geom) {
        let geometries;
        if (geom instanceof GeometryCollection) {
          geometries = geom.getGeometriesArray();
        } else if (geom instanceof MultiPolygon) {
          geometries = geom.getPolygons();
        } else if (geom instanceof MultiPoint) {
          geometries = geom.getPolygons();
        } else if (geom instanceof MultiLineString) {
          geometries = geom.getLineStrings();
        } else if (geom instanceof Polygon) {
          geometries = geom.getLinearRings();
        } else {
          return geom;
        }
        if (geometries.length === 0) {
          return null;
        } else if (geometries.length === 1) {
          return initGeom(geometries[0]);
        } else {
          return geom;
        }
      };
      const isCoordinateEqual = function (coords1, coords2) {
        if (epsilon) {
          return (
            Math.abs(coords1[0] - coords2[0]) <= epsilon &&
            Math.abs(coords1[1] - coords2[1]) <= epsilon
          );
        } else {
          return coords1[0] === coords2[0] && coords1[1] === coords2[1];
        }
      };
      geom1 = initGeom(geom1);
      geom2 = initGeom(geom2);

      if (!geom1 && !geom2) {
        return true;
      } else if (((geom1 && 1) || 0) + ((geom2 && 1) || 0) === 1) {
        return false;
      } else if (geom1 instanceof Point && geom2 instanceof Point) {
        return isCoordinateEqual(
          geom1.getCoordinates(),
          geom2.getCoordinates(),
        );
      } else if (geom1 instanceof LineString && geom2 instanceof LineString) {
        const coords1 = geom1.getCoordinates();
        const coords2 = geom2.getCoordinates();
        let len1 = coords1.length;
        let len2 = coords2.length;
        if (len1 !== len2) {
          return false;
        }
        if (this.isGeometryEqual(coords1[0], coords1[len1 - 1])) {
          len1 = len1 - 1;
        }
        if (this.isGeometryEqual(coords2[0], coords2[len1 - 1])) {
          len2 = len2 - 1;
        }
        if (len1 !== len2) {
          return false;
        }

        const baseIndex1 = 0;
        const baseIndex2 = coords2.findIndex((c) => {
          return isCoordinateEqual(c, coords1[baseIndex1]);
        });
        if (baseIndex2 < 0) {
          return false;
        }

        let equal = true;
        for (
          let i1 = baseIndex1 + 1, i2 = baseIndex2 + 1;
          i1 < len1;
          i1++, i2 = (i2 + 1) % len2
        ) {
          if (!isCoordinateEqual(coords1[i1], coords2[i2])) {
            if (i1 === baseIndex1 + 1) {
              equal = false;
              break;
            } else {
              return false;
            }
          }
        }
        if (!equal) {
          //check in reverse direction
          for (
            let i1 = baseIndex1 + 1, i2 = (len2 + baseIndex2 - 1) % len2;
            i1 < len1;
            i1++, i2 = (len2 + i2 - 1) % len2
          ) {
            if (!isCoordinateEqual(coords1[i1], coords2[i2])) {
              return false;
            }
          }
        }
        return true;
      } else if (geom1 instanceof LinearRing && geom2 instanceof LinearRing) {
        const coords1 = geom1.getCoordinates();
        const coords2 = geom2.getCoordinates();
        const len1 = coords1.length - 1;
        const len2 = coords2.length - 1;
        if (len1 !== len2) {
          return false;
        }

        const baseIndex1 = 0;
        const baseIndex2 = coords2.findIndex((c) => {
          return isCoordinateEqual(c, coords1[baseIndex1]);
        });
        if (baseIndex2 < 0) {
          return false;
        }

        let equal = true;
        for (
          let i1 = baseIndex1 + 1, i2 = baseIndex2 + 1;
          i1 < len1;
          i1++, i2 = (i2 + 1) % len2
        ) {
          if (!isCoordinateEqual(coords1[i1], coords2[i2])) {
            if (i1 === baseIndex1 + 1) {
              equal = false;
              break;
            } else {
              return false;
            }
          }
        }
        if (!equal) {
          //check in reverse direction
          for (
            let i1 = baseIndex1 + 1, i2 = (len2 + baseIndex2 - 1) % len2;
            i1 < len1;
            i1++, i2 = (len2 + i2 - 1) % len2
          ) {
            if (!isCoordinateEqual(coords1[i1], coords2[i2])) {
              return false;
            }
          }
        }
        return true;
      } else if (geom1 instanceof Polygon && geom2 instanceof Polygon) {
        var vm = this;
        const rings1 = geom1.getLinearRings();
        const rings2 = geom2.getLinearRings();
        if (rings1.length != rings2.length) {
          return false;
        }
        const foundIndexes = [];
        for (let i = 0; i < rings1.length; i++) {
          if (
            !rings2.find((r2, index) => {
              if (foundIndexes.includes(index)) {
                return false;
              } else if (vm.isGeometryEqual(r2, rings1[i])) {
                foundIndexes.push(index);
                return true;
              } else {
                return false;
              }
            })
          ) {
            return false;
          }
        }
        return true;
      } else if (
        geom1 instanceof MultiLineString &&
        geom2 instanceof MultiLineString
      ) {
        const lines1 = geom1.getLineStrings();
        const lines2 = geom2.getLineStrings();
        if (lines1.length != lines2.length) {
          return false;
        }
        const foundIndexes = [];
        for (let i = 0; i < lines1.length; i++) {
          if (
            !lines2.find((l2, index) => {
              if (foundIndexes.includes(index)) {
                return false;
              } else if (vm.isGeometryEqual(l2, lines1[i])) {
                foundIndexes.push(index);
                return true;
              } else {
                return false;
              }
            })
          ) {
            return false;
          }
        }
        return true;
      } else if (
        geom1 instanceof MultiPolygon &&
        geom2 instanceof MultiPolygon
      ) {
        const polygons1 = geom1.getPolygons();
        const polygons2 = geom2.getPolygons();
        if (polygons1.length != polygons2.length) {
          return false;
        }
        const foundIndexes = [];
        for (let i = 0; i < polygons1.length; i++) {
          if (
            !polygons2.find((p2, index) => {
              if (foundIndexes.includes(index)) {
                return false;
              } else if (vm.isGeometryEqual(p2, polygons1[i])) {
                foundIndexes.push(index);
                return true;
              } else {
                return false;
              }
            })
          ) {
            return false;
          }
        }
        return true;
      } else if (
        geom1 instanceof GeometryCollection &&
        geom2 instanceof GeometryCollection
      ) {
        const vm = this;
        const geometries1 = geom1.getGeometriesArray();
        const geometries2 = geom2.getGeometriesArray();
        if (geometries1.length != geometries2.length) {
          return false;
        }
        const foundIndexes = [];
        for (let i = 0; i < geometries1.length; i++) {
          if (
            !geometries2.find((p2, index) => {
              if (foundIndexes.includes(index)) {
                return false;
              } else if (vm.isGeometryEqual(p2, geometries1[i])) {
                foundIndexes.push(index);
                return true;
              } else {
                return false;
              }
            })
          ) {
            return false;
          }
        }
        return true;
      }
      return false;
    },
    showGraticule(show) {
      this.graticule.setMap(show ? this.olMap : null);
    },
    //enable or disable a control
    getControl(controlName) {
      const control = this.mapControls[controlName];
      return control ? control.controls : undefined;
    },
    isControlEnabled(controlName) {
      const control = this.mapControls[controlName];
      return control ? control.enabled : undefined;
    },
    enableControl(controlName, enable) {
      const vm = this;
      const control = this.mapControls[controlName];
      if (!control || control.enabled === enable) {
        //already enabled or disabled
        return;
      }

      // console.log ("enableControl");
      // console.log(control.controls);
      // var mousePositionControl = new MousePosition({
      //             coordinateFormat: function(coordinate) {

      //                 //console.log(this);
      //                 //console.log(vm);
      //                 //console.log(vm.map.getPixelFromCoordinate(coordinate));
      //                 var latlon_coordinate = ol.proj.toLonLat(coordinate);

      //                 var htmlval = vm.getDeg(latlon_coordinate)+'<br/>'+vm.getDMS(coordinate)+'<br/>'+vm.getMGA(latlon_coordinate,coordinate)

      //                 return htmlval;
      //                 //return "NONE";
      //             },
      //             className: 'custom-mouse-position',
      //             target: document.getElementById('mouse-position'),
      //         })
      //         control.controls = [mousePositionControl];

      if (control.controls) {
        if (control.preenable) {
          control.preenable.call(control, enable);
        }
        if (Array.isArray(control.controls)) {
          $.each(control.controls, (index, c) => {
            if (enable) {
              // console.log("ADDING CONTROLS");
              // console.log(c);
              //vm.olMap.addControl(c)
              // START
              const button = document.createElement('button');
              button.innerHTML = 'N';

              const handleRotateNorth = function () {
                vm.map.getView().setRotation(0);
              };

              button.addEventListener('click', handleRotateNorth, false);

              const element = document.createElement('div');
              element.className = 'rotate-north ol-unselectable ol-control';
              element.appendChild(button);

              new Control({
                element,
              });

              // vm.olMap.addControl(RotateNorthControl)
              // END
            } else {
              vm.olMap.removeControl(c);
            }
          });
        } else {
          if (enable) {
            vm.olMap.addControl(control.controls);
          } else {
            vm.olMap.removeControl(control.controls);
          }
        }
        if (control.postenable) {
          control.postenable.call(control, enable);
        }
      }
      control.enabled = enable;
    },
    tintSVG(svgstring, tints) {
      tints.forEach((colour) => {
        svgstring = svgstring.split(colour[0]).join(colour[1]);
      });
      return svgstring;
    },
    //keys:[url,tint?,dims?]
    //if url is array, the blob is generated by drawing icon on the canvas one by one
    getBlob(feature, keys, tintSettings, callback) {
      const vm = this;
      // console.log("getBlob");
      // console.log(feature)
      // method to precache SVGs as raster (PNGs)
      // workaround for Firefox missing the SurfaceCache when blitting to canvas
      // returns a url or undefined if svg isn't baked yet
      // console.log("getBlob keys (many)");
      // console.log(keys)
      let toolname = undefined;
      if (Object.prototype.hasOwnProperty.call(feature, 'tool')) {
        if (Object.prototype.hasOwnProperty.call(feature.tool, 'name')) {
          // console.log(feature['tool']['name']);
          toolname = feature['tool']['name'];
          // console.log(vm.annotations.getTool(toolname));
        }
      } else if (Object.prototype.hasOwnProperty.call(feature, 'values_')) {
        // console.log(feature.get('toolName'))
        toolname = feature.get('toolName');
        // console.log("getBlob toolname prop");
        // console.log(vm.annotations.getTool(toolname));
        // console.log(feature.get('toolName')?vm.annotations.getTool(feature.get('toolName')):{});
      }
      // console.log("TOOLNAME: "+toolname);
      //var tool = feature.get('toolName')?vm.annotations.getTool(feature.get('toolName')):{}
      const tool = toolname ? vm.annotations.getTool(toolname) : {};
      // console.log(tool)
      const key = JSON.stringify(
        keys.map((k) => {
          return vm.annotations.getStyleProperty(feature, k, 'default', tool);
        }),
      );
      // console.log("getBlob keys (one)");
      // console.log(key)

      // console.log("getBlob JSON.stringify");
      // console.log(key);
      // console.log(this.svgBlobs);

      if (this.svgBlobs[key]) {
        return this.svgBlobs[key];
      } else if (this.jobs[key]) {
        vm.jobs[key].then(() => {
          if (feature.changed === undefined) {
            console.log('No funcation  feature.changed()');
          } else {
            feature.changed();
          }
          if (callback) {
            callback();
          }
        });
      } else {
        const dimsKey = keys.length >= 3 ? keys[2] : 'dims';
        const tintKey = keys.length >= 2 ? keys[1] : 'tint';

        const dims = tool[dimsKey] || [48, 48];
        let tint = vm.annotations.getStyleProperty(
          feature,
          tintKey,
          'default',
          tool,
        );
        if (!Array.isArray(tint)) {
          //tint is a named tint,get the tint setting from tints object
          tint = tintSettings && tintSettings[tint] ? tintSettings[tint] : [];
        }
        let url = vm.annotations.getStyleProperty(feature, keys[0], null, tool);
        if (typeof tint === 'string') {
          //tint is not just a color replacement, is a totally different icon;
          //will have some issue if url is a array .
          url = tint;
          tint = [];
        }
        vm.jobs[key] = new Promise((resolve) => {
          vm.addSVG(key, url, tint, dims, resolve);
          //console.log("getBlob " + key)
        }).then(() => {
          if (feature.changed === undefined) {
            console.log('No funcation  feature.changed()');
          } else {
            feature.changed();
          }

          delete vm.jobs[key];
          if (callback) {
            callback();
          }
        });
      }
    },
    // url can be array of url
    addSVG(key, url, tint, dims, pResolve) {
      if (!this._addSVG) {
        this._addSVG = function (vm, key, url, tint, dims, pResolve) {
          this.key = key;
          this.url = url;
          this.tint = tint || [];
          this.dims = dims;
          this.pResolve = pResolve;
          this.svgToAdd = Array.isArray(this.url) ? this.url.length : 1;
          this.vm = vm;
        };

        this._addSVG.prototype.draw = function () {
          if (this.svgToAdd === 0) {
            return;
          }
          if (Array.isArray(this.url)) {
            for (let i = 0; i < this.url.length; i++) {
              this._load(this.url[i]);
            }
          } else {
            this._load(this.url);
          }
        };
        this._addSVG.prototype._draw = function () {
          this.svgToAdd -= 1;
          if (this.svgToAdd > 0) {
            return;
          }
          if (typeof this.vm.svgBlobs[this.key] !== 'undefined') {
            this.pResolve();
          }
          // RACE CONDITION: MS edge inlines promises and callbacks!
          // we can't set vm.svgBlobs[this.key] to be the Promise, as
          // it's entirely possible for the whole thing to have been
          // completed in the constructor before the svgBlobs array is even set
          //vm.svgBlobs[this.key] = ''
          //console.log("_addSVG._draw " + this.key + "\t" + this.svgToAdd + ": " + this.url)
          const self = this;
          new Promise((resolve, reject) => {
            if (Array.isArray(self.url)) {
              self.vm.drawSVG(
                self.key,
                self.url.map((u) => {
                  return self.vm.svgTemplates[u];
                }),
                self.tint,
                self.dims,
                resolve,
                reject,
              );
            } else {
              self.vm.drawSVG(
                self.key,
                self.vm.svgTemplates[self.url],
                self.tint,
                self.dims,
                resolve,
                reject,
              );
            }
          }).then(() => {
            self.pResolve();
          });
        };
        this._addSVG.prototype._load = function (svgUrl) {
          const self = this;
          if (self.vm.svgTemplates[svgUrl]) {
            // render from loaded svg or queue render post load promise
            self._draw();
          } else if (self.vm.jobs[svgUrl]) {
            self.vm.jobs[svgUrl].then(() => {
              self._draw();
            });
          } else {
            self.vm.jobs[svgUrl] = new Promise((resolve, reject) => {
              // load svg
              //console.log('addSVG: Cache miss for '+ self.key)
              const req = new window.XMLHttpRequest();
              // TODO: Remove the withCredentials as not sure we really need it for a generic svg symbol image?
              // req.withCredentials = true;
              req.onload = function () {
                if (!this.responseText) {
                  return;
                }
                //console.log('addSVG: XHR returned for '+key)
                self.vm.svgTemplates[svgUrl] = this.responseText;
                resolve();
              };
              req.onerror = function () {
                reject();
              };
              req.open('GET', svgUrl);
              req.send();
            }).then(() => {
              self._draw();
              delete self.vm.jobs[svgUrl];
            });
          }
        };
      }
      new this._addSVG(this, key, url, tint, dims, pResolve).draw();
    },
    drawSVG(key, svgstring, tints, dims, resolve, reject) {
      //console.log('drawSVG: Cache miss for '+key)
      if (!this._drawSVG) {
        this._drawSVG = function (
          vm,
          key,
          svgstring,
          tints,
          dims,
          resolve,
          reject,
        ) {
          this.key = key;
          this.svgstring = svgstring;
          this.tints = tints;
          this.dims = dims;
          this.resolve = resolve;
          this.reject = reject;
          this.imagesToDraw = Array.isArray(this.svgstring)
            ? this.svgstring.length
            : 1;
          this.vm = vm;
        };
        this._drawSVG.prototype.draw = function () {
          const canvas = document.createElement('canvas');

          canvas.width = this.dims[0];
          canvas.height = this.dims[1];

          if (this.imagesToDraw === 0) {
            return;
          }

          if (Array.isArray(this.svgstring)) {
            for (let i = 0; i < this.svgstring.length; i++) {
              this._drawImage(canvas, this.svgstring[i]);
            }
          } else {
            this._drawImage(canvas, this.svgstring);
          }
        };
        this._drawSVG.prototype._drawImage = function (canvas, svgstr) {
          const self = this;

          const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(
            self.vm.tintSVG(svgstr, self.tints),
          )}`;

          const img = new Image();

          img.onload = function () {
            const ctx = canvas.getContext('2d');

            ctx.drawImage(img, 0, 0, self.dims[0], self.dims[1]);

            self.imagesToDraw -= 1;

            if (self.imagesToDraw === 0) {
              canvas.toBlob((blob) => {
                self.vm.svgBlobs[self.key] = window.URL.createObjectURL(blob);

                self.resolve();
              }, 'image/png');
            }
          };

          img.onerror = function (err) {
            console.error('Failed to load SVG image', err);
            self.reject?.(err);
          };

          img.src = dataUrl;
        };
      }

      new this._drawSVG(
        this,
        key,
        svgstring,
        tints,
        dims,
        resolve,
        reject,
      ).draw();
    },
    //always using style array to simplify the logic
    cacheStyle(styleFunc, feature, keys, suffix) {
      const vm = this;
      // console.log("cacheStyle (MAP)");
      // console.log(feature);
      // console.log("cachedStyles HASH 1")
      // console.log(this.cachedStyles);
      if (feature) {
        // console.log("cacheStyle feature");
        // console.log(keys);

        let key = keys
          .map((k) => {
            // console.log("cachedStyles HASH 2")
            // console.log(vm.cachedStyles);

            //console.log(vm.annotations.getStyleProperty(feature, k, 'default'));
            return vm.annotations.getStyleProperty(feature, k, 'default');
          })
          .join(';');
        // console.log("%ccache style key"+ key,"background: #32a852; color: #fff");
        // console.log(key);
        key = suffix ? `${key};${suffix}` : key;
        let style = vm.cachedStyles[key];
        if (style) {
          return style;
        }
        style = styleFunc(feature);

        // console.log("styleFunc (MAP)");
        // console.log(style);
        if (style) {
          style = Array.isArray(style) ? style : [style];
          vm.cachedStyles[key] = style;
          return style;
        }
      }
      return new VectorLayer().getStyleFunction()();
    },

    animate(location) {
      const duration = 2000;
      const mapView = this.olMap.getView();
      const zoom = mapView.getZoom();

      mapView.animate({
        center: location,
        duration,
      });
      mapView.animate(
        {
          zoom: zoom - 1,
          duration: duration / 2,
        },
        {
          zoom: 13,
          duration: duration / 2,
        },
      );
    },

    // force OL to approximate a fixed scale (1:1K increments)
    setScale(scale) {
      // while (Math.abs(this.getScale() - scale) > 0.001) {
      const currentScale = this.getScale();
      if (currentScale === null) {
        return;
      }
      this.olMap
        .getView()
        .setResolution(
          (this.olMap.getView().getResolution() * scale) / currentScale,
        );
      // }
      this.scale = scale;
    },
    // return the scale (1:1K increments)
    // Returns null if the map size is not yet available (e.g. during viewport changes on mobile)
    getScale() {
      const size = this.olMap.getSize();
      if (!size || size[0] === 0 || size[1] === 0) {
        return null;
      }
      const center = this.getCenter();
      const extent = this.olMap.getView().calculateExtent(size);
      // var center_lat_lon = ol.proj.transform(this.getCenter(), 'EPSG:3857', 'EPSG:4326')
      // var extent_lat_lon = ol.proj.transform(extent, 'EPSG:3857', 'EPSG:4326')

      // var distance = this.$root.wgs84Sphere.haversineDistance([extent[0], center[1]], center) * 2
      const distance = getDistance([extent[0], center[1]], center) * 2;
      const scale = (distance * this.dpmm) / size[0];
      return isFinite(scale) ? scale : null;
    },
    // get the fixed scale (1:1K increments) closest to specified or the current scale
    getFixedScale(scale) {
      scale = scale || this.getScale();
      let closest = null;
      $.each(this.fixedScales, function () {
        if (
          closest === null ||
          Math.abs(this - scale) < Math.abs(closest - scale)
        ) {
          closest = this;
        }
      });
      return closest;
    },
    // generate a human-readable scale string
    getScaleString(scale) {
      if (scale === null || scale === undefined || !isFinite(scale)) {
        return '';
      }
      if (Math.round(scale * 100) / 100 < 10.0) {
        return `1:${Math.round(scale * 1000).toLocaleString()}`;
      } else if (Math.round(scale * 100) / 100 >= 1000.0) {
        return `1:${Math.round(scale / 1000).toLocaleString()} M`;
      }
      return `1:${Math.round(scale).toLocaleString()} K`;
    },
    // get the decimal degrees representation of some EPSG:4326 coordinates
    getDeg(coords) {
      return `${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}`;
    },
    // get the DMS representation of some EPSG:4326 coordinates
    getDMS(coords) {
      return `${degreesToStringHDMS('EW', coords[0], 1)}, ${degreesToStringHDMS(
        'NS',
        coords[1],
        1,
      )}`;
    },
    // get the MGA representation of some EPSG:4326 coordinates
    getMGA(coords) {
      const mga = this.getMGARaw(coords);
      if (mga) {
        return `MGA ${mga.mgaZone} ${Math.round(mga.mgaEast)}E ${Math.round(
          mga.mgaNorth,
        )}N`;
      }
      return '';
    },
    getMGARaw(coords) {
      const results = {};
      if (coords[0] >= 108 && coords[0] < 114) {
        results.mgaZone = 49;
      } else if (coords[0] >= 114 && coords[0] < 120) {
        results.mgaZone = 50;
      } else if (coords[0] >= 120 && coords[0] < 126) {
        results.mgaZone = 51;
      } else if (coords[0] >= 126 && coords[0] < 132) {
        results.mgaZone = 52;
      } else if (coords[0] >= 132 && coords[0] < 138) {
        results.mgaZone = 53;
      } else if (coords[0] >= 138 && coords[0] < 144) {
        results.mgaZone = 54;
      } else if (coords[0] >= 144 && coords[0] < 150) {
        results.mgaZone = 55;
      } else if (coords[0] >= 150 && coords[0] < 156) {
        results.mgaZone = 56;
      } else {
        // fail if not in the bounding box for MGA
        return null;
      }
      const newCoords = proj4(
        'EPSG:4326',
        `EPSG:283${results.mgaZone}`,
      ).forward(coords);
      results.mgaEast = newCoords[0];
      results.mgaNorth = newCoords[1];
      return results;
    },
    // parse a string containing coordinates in decimal or DMS format
    parseDMSString(dmsStr) {
      // https://regex101.com/r/kS2zR1/22
      const dmsRegex =
        /^\s*(-)?(\d+(?:\.\d+)?)[°º:d\s]?\s*(?:(\d+(?:\.\d+)?)['’‘′:m]\s*(?:(\d{1,2}(?:\.\d+)?)(?:"|″|’’|''|s)?)?)?\s*([NSEW])?[,:\s]+(-)?(\d+(?:\.\d+)?)[°º:d\s]?\s?(?:(\d+(?:\.\d+)?)['’‘′:m]\s*(?:(\d{1,2}(?:\.\d+)?)(?:"|″|’’|''|s)?)?)?\s*([NSEW])?$/gim;

      const groups = dmsRegex.exec(dmsStr);

      if (!groups) {
        return null;
      }

      const dmsToDecimal = function (sign, deg, min, sec, dir) {
        let sg = sign ? -1 : 1;
        sg = sg * ('wWsS'.includes(dir) ? -1 : 1);
        const d = Number(deg);
        const m = min ? Number(min) : 0;
        const s = sec ? Number(sec) : 0;
        if (!(d >= 0 && d <= 180)) {
          return null;
        }
        if (!(m >= 0 && m <= 60)) {
          return null;
        }
        if (!(s >= 0 && s <= 60)) {
          return null;
        }
        return sg * (d + m / 60 + s / 3600);
      };

      let coords = [
        dmsToDecimal(groups[1], groups[2], groups[3], groups[4], groups[5]),
        dmsToDecimal(groups[6], groups[7], groups[8], groups[9], groups[10]),
      ];

      if (!coords[0] || !coords[1]) {
        // one coordinate fails the sniff test
        return null;
      } else if (
        (coords[0] < -90 || coords[0] > 90) &&
        (coords[1] < -90 || coords[1] > 90)
      ) {
        //coordinate is invalid
        return null;
      } else if (
        coords[0] < -180 ||
        coords[0] > 180 ||
        coords[1] < -180 ||
        coords[1] > 180
      ) {
        return null;
      }
      //try to guess the coordinate's order to fix some obvious input error
      if (coords[0] < -90 || coords[0] > 90) {
        // the first value is less than -90 or larger than 90, don't change the order
      } else if (coords[1] < -90 || coords[1] > 90) {
        // the second value is less than -90 or larger than 90, reverse the order
        coords = coords.reverse();
      } else if (!groups[5] && !groups[10]) {
        // no one is explicitly defined,
        // reverse the order because most people use is northing, easting (opposite of EPSG:4326)
        coords = coords.reverse();
      } else if (!groups[5] || !groups[10]) {
        // if only one is explicitly defined, swap if required
        if (groups[5] && 'nNsS'.includes(groups[5])) {
          coords = coords.reverse();
        } else if (groups[10] && 'wWeE'.includes(groups[10])) {
          coords = coords.reverse();
        }
      } else {
        // both are explicitly defined
        // bomb out if someone describes two of the same
        if ('nNsS'.includes(groups[5]) && 'nNsS'.includes(groups[10])) {
          return null;
        } else if ('wWeE'.includes(groups[5]) && 'wWeE'.includes(groups[10])) {
          return null;
        }
        // swap if defined around the other way
        if ('nNsS'.includes(groups[5]) && 'wWeE'.includes(groups[10])) {
          coords = coords.reverse();
        }
      }
      return coords;
    },
    // parse a string containing coordinates in MGA grid reference format
    // e.g. MGA 51 340000 6340000, MGA 51 340000mE 6340000mN, MGA 51 3406340
    parseMGAString(mgaStr) {
      // https://regex101.com/r/zY8dW4/2
      const mgaRegex =
        /(?:MGA|mga)\s*(49|50|51|52|53|54|55|56)\s*(\d{3,7})\s*[mM]{0,1}\s*([nNeE]{0,1})\s*,*\s*(\d{4,7})\s*[mM]{0,1}\s*([nNeE]{0,1})/gi;
      const groups = mgaRegex.exec(mgaStr);

      if (!groups) {
        return null;
      }

      const results = {
        mgaZone: parseInt(groups[1]),
        mgaEast: groups[2],
        mgaNorth: groups[4],
      };
      if (groups[5] === 'E' && groups[3] === 'N') {
        results.mgaEast = groups[4];
        results.mgaNorth = groups[2];
      }
      if (results.mgaEast.length === 3 && results.mgaNorth.length === 4) {
        results.mgaEast = `${results.mgaEast}000`;
        results.mgaNorth = `${results.mgaNorth}000`;
      } else if (
        results.mgaEast.length === 6 &&
        results.mgaNorth.length === 7
      ) {
        // full length MGA coords
      } else {
        return null; // invalid MGA length
      }
      results.mgaEast = parseInt(results.mgaEast);
      results.mgaNorth = parseInt(results.mgaNorth);

      const coords = proj4(`EPSG:283${groups[1]}`, 'EPSG:4326').forward([
        results.mgaEast,
        results.mgaNorth,
      ]);
      results.coords = coords;

      return results;
    },
    // parse a string containing a FD Grid reference
    parseGridString(fdStr) {
      const fdRegex = /(FD|fd|PIL|pil)\s*([a-zA-Z]{1,2})\s*([0-9]{1,5})/gi;
      const groups = fdRegex.exec(fdStr);
      if (!groups) {
        return null;
      }
      const results = {
        gridType: groups[1].toUpperCase(),
        gridNorth: groups[2].toUpperCase(),
        gridEast: groups[3],
      };
      return results;
    },

    getCenter() {
      return this.olMap.getView().getCenter();
    },

    // reusable tile loader hook to update a loading indicator
    tileLoaderHook(tileSource, tileLayer) {
      // number of tiles currently in flight
      let numLoadingTiles = 0;
      // number of misses for the current set
      let badTiles = 0;
      const tileLoader = tileSource.getTileLoadFunction();
      return function (tile, src) {
        console.log('WMTS', src);
        if (numLoadingTiles === 0) {
          tileLayer.progress = 'loading';
          badTiles = 0;
        }
        numLoadingTiles++;
        const image = tile.getImage();
        // to hell with you, cross origin policy!
        image.crossOrigin = 'use-credentials';
        image.onload = function () {
          numLoadingTiles--;
          if (numLoadingTiles === 0) {
            if (badTiles > 0) {
              tileLayer.progress = 'error';
            } else {
              tileLayer.progress = 'idle';
            }
          }
        };
        image.onerror = function () {
          badTiles++;
          image.onload();
        };
        tileLoader(tile, src);
      };
    },

    setUrlTimestamp(tileSource, time) {
      if (!tileSource.setUrlTimestamp) {
        tileSource.setUrlTimestamp = (function () {
          const originFunc = tileSource.getTileUrlFunction();
          return function (time) {
            tileSource.setTileUrlFunction(
              (tileCoord, pixelRatio, projection) => {
                return `${originFunc(tileCoord, pixelRatio, projection)}&time=${
                  time
                }`;
              },
              `${tileSource.getUrls()[0]}?time=${time}`,
            );
          };
        })();
      }
      tileSource.setUrlTimestamp(time);
    },

    refreshLayerTile(tileLayer) {
      const vm = this;
      //for timeline layer, layer's source will be changed when change timeline index
      if (!tileLayer.getSource().load) {
        tileLayer.getSource().load = function () {
          //console.log(((tileLayer.getSource().getLayer)?tileLayer.getSource().getLayer():tileLayer.getSource().getUrls()[0]) + " : Start refresh tiles")
          tileLayer.set('updated', moment().toLocaleString());
          // changing a URL forces a fetch + redraw
          vm.setUrlTimestamp(tileLayer.getSource(), moment.utc().unix());
          // empty the tile cache so other zoom levels are also reloaded
          tileLayer.getSource().tileCache.clear();
          vm.active.refreshRevision += 1;
        };
      }
      tileLayer.getSource().load();
    },

    refreshTimelineFunc(layerOptions, postFetchTimelineFunc) {
      const vm = this;
      let _func = null;
      const layer = layerOptions;
      //return the refresh time, if need refresh,otherwise return null
      const _getRefreshTime = function () {
        if (!layer.lastTimelineRefreshTime) {
          return moment.tz('Australia/Perth');
        } else if (
          moment.tz('Australia/Perth') - layer.lastTimelineRefreshTime >
          layer.timelineRefresh * 1000
        ) {
          return moment.tz('Australia/Perth');
        } else {
          return null;
        }
      };
      const _getNextRefreshTime = function () {
        let nextTime;
        if (!layer.lastTimelineRefreshTime) {
          nextTime = moment.tz('Australia/Perth');
        } else if (
          moment.tz('Australia/Perth') - layer.lastTimelineRefreshTime >
          layer.timelineRefresh * 1000
        ) {
          nextTime = moment.tz('Australia/Perth');
        } else {
          nextTime = moment(layer.lastTimelineRefreshTime);
        }
        nextTime.seconds(nextTime.seconds() + layer.timelineRefresh);
        return nextTime;
      };
      const _setTimeIndex = function (tileLayer, previousTimeline) {
        if (!layer.timeline) {
          return;
        }
        const _func = function (layer, tileLayer) {
          let d = null;
          if (
            previousTimeline &&
            previousTimeline.length > 0 &&
            tileLayer.get('timeIndex') &&
            tileLayer.get('timeIndex') < previousTimeline.length &&
            tileLayer.get('timeIndex') >= 0
          ) {
            d = moment.fromLocaleString(
              previousTimeline[tileLayer.get('timeIndex')][0],
            );
          } else {
            d = moment.tz('Australia/Perth');
          }
          let timediff = 0;
          let timeIndex = null;
          $.each(layer.timeline, (index, timelineLayer) => {
            timediff = d - moment.fromLocaleString(timelineLayer[0]);
            if (timediff < 0) {
              timeIndex = index == 0 ? 0 : index - 1;
              return false;
            } else if (timediff === 0) {
              timeIndex = index;
              return false;
            }
          });
          timeIndex = timeIndex == null ? layer.timeline.length - 1 : timeIndex;
          tileLayer.set('timeIndex', timeIndex);
        };
        if (layer.setTimeIndex) {
          layer.setTimeIndex(layer, tileLayer, previousTimeline, _func);
        } else {
          _func(layer, tileLayer, previousTimeline);
        }
      };
      const _fetchTimelineFailed = function (
        layer,
        tileLayer,
        auto,
        status,
        statusText,
      ) {
        if (!layer.previewLayer && vm.getMapLayer(layer) !== tileLayer) {
          //console.log(moment().toLocaleString() + " : " + tileLayer.autoTimelineRefresh + " - Stop run because " + layer.name + " is removed from map" )
          return;
        }
        if (!tileLayer.get('timeIndex')) {
          _setTimeIndex(tileLayer);
        }
        if (layer.previewLayer) {
          return;
        }
        tileLayer.progress = 'error';
        tileLayer.set(
          'updated',
          `${layer.lastUpdatetime}\r\n${status} : ${statusText}`,
        );
        vm.active.refreshRevision += 1;
        //console.warn(moment().toLocaleString() + " : Update the timeline of " + layer.name + " failed. code = " + status + ", reason = " + statusText )
        if (!auto) {
          return;
        }
        const waitTimes = _getNextRefreshTime() - moment();
        tileLayer.autoTimelineRefresh = setTimeout(() => {
          _func(true);
        }, waitTimes);
        //console.log(moment().toLocaleString() + " : " + tileLayer.autoTimelineRefresh + " - Next timeline refresh time for " + layer.name + " is " + waitTimes + " milliseconds later" )
      };
      const _timelineNotChanged = function (layer, tileLayer, auto) {
        if (!layer.previewLayer && vm.getMapLayer(layer) !== tileLayer) {
          //console.log(moment().toLocaleString() + " : " + tileLayer.autoTimelineRefresh + " - Stop run because " + layer.name + " is removed from map" )
          return;
        }
        if (!tileLayer.get('timeIndex')) {
          _setTimeIndex(tileLayer);
        }
        if (layer.previewLayer) {
          return;
        }
        tileLayer.progress = '';
        tileLayer.set('updated', layer.lastUpdatetime);
        vm.active.refreshRevision += 1;
        if (!auto) {
          return;
        }
        const waitTimes = _getNextRefreshTime() - moment();
        tileLayer.autoTimelineRefresh = setTimeout(() => {
          _func(true);
        }, waitTimes);
        //console.log(moment().toLocaleString() + " : " + tileLayer.autoTimelineRefresh + " - Next timeline refresh time for " + layer.name + " is " + waitTimes + " milliseconds later" )
      };
      const _processTimeline = function (layer, tileLayer, auto, timeline) {
        if (!layer.previewLayer && vm.getMapLayer(layer) !== tileLayer) {
          //console.log(moment().toLocaleString() + " : " + tileLayer.autoTimelineRefresh + " - Stop run because " + layer.name + " is removed from map" )
          return;
        }
        tileLayer.progress = '';
        if (postFetchTimelineFunc) {
          postFetchTimelineFunc(layer, tileLayer, timeline);
        }
        const previousTimeline = layer.timeline;
        layer.timeline = timeline.layers;

        //get new time index for current displayed timeline layer
        _setTimeIndex(tileLayer, previousTimeline);

        tileLayer.set('updated', layer.lastUpdatetime);
        vm.active.refreshRevision += 1;

        if (layer.previewLayer) {
          return;
        }
        if (!auto) {
          return;
        }
        const waitTimes = _getNextRefreshTime() - moment();
        tileLayer.autoTimelineRefresh = setTimeout(() => {
          _func(true);
        }, waitTimes);
        //console.log(moment().toLocaleString() + " : " + tileLayer.autoTimelineRefresh + " - Next timeline refresh time for " + layer.name + " is " + waitTimes + " milliseconds later" )
      };

      _func = function (auto) {
        const tileLayer = layer.mapLayer;
        //console.log(moment().toLocaleString() + " : " + tileLayer.autoTimelineRefresh + " - Begin to refresh the timeline of " + layer.name)
        if (!tileLayer) {
          throw 'Maplayer is null.';
        }
        const currentRefreshTime = _getRefreshTime();
        if (currentRefreshTime === null) {
          if (!tileLayer.get('timeIndex')) {
            _setTimeIndex(tileLayer);
          }
          if (layer.previewLayer) {
            return;
          }
          if (!auto) {
            return;
          }
          const waitTimes = _getNextRefreshTime() - moment();
          tileLayer.autoTimelineRefresh = setTimeout(() => {
            _func(true);
          }, waitTimes);
          //console.log(moment().toLocaleString() + " : " + tileLayer.autoTimelineRefresh + " - Next timeline refresh time for " + layer.name + " is " + waitTimes + " milliseconds later" )
        } else {
          //console.log(moment().toLocaleString() + " : refresh timeline " + layer.id + "'s timeline. ")
          layer.lastTimelineRefreshTime = currentRefreshTime;
          tileLayer.progress = 'loading';
          $.ajax(layer.fetchTimelineUrl(layer.lastUpdatetime || ''), {
            xhrFields: {
              withCredentials: true,
            },
            dataType: 'json',
            success(data, status, jqXHR) {
              if (jqXHR.status === 290) {
                _timelineNotChanged(layer, tileLayer, auto);
                return;
              }
              layer.lastUpdatetime = data.updatetime;
              _processTimeline(layer, tileLayer, auto, data);
            },
            error(jqXHR) {
              _fetchTimelineFailed(
                layer,
                tileLayer,
                auto,
                jqXHR.status,
                jqXHR.responseText || jqXHR.statusText,
              );
            },
          });
        }
      };
      return _func;
    },
    // loader for layers with a "time" axis, e.g. live satellite imagery
    createTimelineLayer(options) {
      if (options.mapLayer) {
        return options.mapLayer;
      }
      const vm = this;
      options.params = $.extend(
        {
          FORMAT: 'image/jpeg',
          SRS: 'EPSG:4326',
        },
        options.params || {},
      );

      // technically, we can specify a WMS source and a layer without
      // either the source URL or the layerID. which is good, because
      // we need to do that later on in a callback.
      const tileSource = new TileWMS({
        params: options.params,
        tileGrid: new TileGrid({
          extent: [-180, -90, 180, 90],
          resolutions,
          tileSize: [1024, 1024],
        }),
      });

      const tileLayer = new TileLayer({
        opacity: options.opacity || 1,
        source: tileSource,
      });

      // hook the tile loading function to update progress indicator
      tileLayer.progress = '';
      tileSource.setTileLoadFunction(
        this.tileLoaderHook(tileSource, tileLayer),
      );

      // hook to swap the tile layer when timeIndex changes
      tileLayer.on('propertychange', (event) => {
        if (event.key === 'timeIndex') {
          if (options.timeline && options.timeline.length > 0) {
            tileSource.updateParams({
              layers: getLayerId(
                options.timeline[event.target.get(event.key)][1],
              ),
            });
          }
        }
      });

      if (
        !options.refreshTimeline &&
        options.timelineRefresh &&
        options.fetchTimelineUrl
      ) {
        options.refreshTimeline = vm.refreshTimelineFunc(
          options,
          (layer, tileLayer, timeline) => {
            tileLayer.getSource().setUrls(timeline.servers);
          },
        );
      }

      // set properties for use in layer selector
      tileLayer.set('name', options.name);
      tileLayer.set('id', options.mapLayerId);
      tileLayer.layer = options;
      options.mapLayer = tileLayer;

      tileLayer.refresh = function () {
        if (!this.refreshTimeline) {
          this.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
      };

      tileLayer.stopAutoRefresh = function () {
        vm._stopAutoRefresh(this);
      };

      tileLayer.startAutoRefresh = function () {
        vm._startAutoRefresh(this);
      };

      // if the "refresh" option is set, set a timer
      // to update the source
      tileLayer.postAdd = function () {
        if (options.refreshTimeline) {
          if (tileLayer.autoTimelineRefresh) {
            clearInterval(tileLayer.autoTimelineRefresh);
            tileLayer.autoTimelineRefresh = null;
          }
          options.refreshTimeline(true);
        }

        if (options.refresh) {
          this.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
        this.startAutoRefresh();
      };
      tileLayer.postRemove = function () {
        vm._postRemove(this);
        if (this.autoTimelineRefresh) {
          clearInterval(this.autoTimelineRefresh);
          this.autoTimelineRefresh = null;
        }
      };

      return tileLayer;
    },

    // loader for vector layers with hover querying
    createWFSLayer(options) {
      if (
        !options ||
        !options.id ||
        !options.id.includes('resource_tracking_history') ||
        options.cql_filter !== false
      ) {
        if (options.mapLayer) {
          return options.mapLayer;
        }
        const vm = this;
        const layerId = getLayerId(options.identifier || options.id);
        let url = `${env.kmiService}/wfs`;
        if (
          env.bfrsProxyUrl &&
          (env.envType.toLowerCase() === 'uat' ||
            env.envType.toLowerCase() === 'dev') &&
          options.id.includes('bushfirelist_latest')
        ) {
          url = '/api/bfrs-proxy/';
        } else if (isKbLayer(layerId)) {
          url = `${getLayerUrl(layerId, env)}/wfs`;
        }
        let withCredentialsSetting = true;
        if (options.id.startsWith('hotspots:')) {
          withCredentialsSetting = false;
          url = `${env.hotspotsUrl}/wfs`;
        }

        // default overridable params sent to the WFS source
        options.params = $.extend(
          {
            version: '1.1.0',
            service: 'WFS',
            request: 'GetFeature',
            outputFormat: 'application/json',
            srsname: 'EPSG:4326',
            typename: layerId,
            //cql_filter: options.cqlFilter
          },
          options.params || {},
        );

        const vectorSource = new VectorSource({
          features: options.features || undefined,
          params: options.params,
        });

        const vector = new VectorLayer({
          opacity: options.opacity || 1,
          source: vectorSource,
          style: options.style,
          getFeatureInfo: options.getFeatureInfo,
        });

        vector.progress = ''; // NB can add properties to object this way
        vectorSource.retrieveFeatures = function (filter, onSuccess, onError) {
          const params = $.extend({}, options.params);

          if (filter) {
            params.cql_filter = filter;
          } else if (params.cql_filter) {
            delete params.cql_filter;
          }

          $.ajax({
            url: `${url}?${$.param(params)}`,
            success(response) {
              const features = geojson.readFeatures(response);
              onSuccess(features);
            },
            error(jqXHR, status, message) {
              if (onError) {
                onError(status, message);
              }
            },
            dataType: 'json',
            xhrFields: {
              //withCredentials: true
              withCredentials: withCredentialsSetting,
            },
          });
        };

        vectorSource.loadSource = function (loadType, onSuccess) {
          if (options.cql_filter) {
            options.params.cql_filter = options.cql_filter;
          } else if (options.params.cql_filter) {
            delete options.params.cql_filter;
          }
          vm.active.refreshRevision += 1;
          vector.progress = 'loading';
          if (options.hotspotFilter) {
            options.params.cql_filter = options.hotspotFilter;
          }
          $.ajax({
            url: `${url}?${$.param(options.params)}`,
            success(response) {
              const features = geojson.readFeatures(response);
              const defaultOnload = function (loadType, source, features) {
                source.clear(true);
                source.addFeatures(features);
              };

              if (options.onload) {
                options.onload(loadType, vectorSource, features, defaultOnload);
              } else {
                defaultOnload(loadType, vectorSource, features);
              }

              vm.active.refreshRevision += 1;
              vector.progress = 'idle';
              if (options.getUpdatedTime) {
                const time = options.getUpdatedTime(features);
                if (time) {
                  vector.set('updated', time.toLocaleString());
                } else {
                  vector.set('updated', '');
                }
              } else {
                vector.set('updated', moment().toLocaleString());
              }
              vectorSource.dispatchEvent('loadsource');
              if (onSuccess) {
                onSuccess();
              }
            },
            error(jqXHR, status, message) {
              vm.active.refreshRevision += 1;
              vector.progress = 'error';
              if (options.onerror) {
                options.onerror(status, message);
              }
            },
            dataType: 'json',
            xhrFields: {
              //withCredentials: true
              withCredentials: withCredentialsSetting,
            },
          });
        };

        if (options.onadd) {
          vectorSource.on('addfeature', (event) => {
            options.onadd(event.feature);
          });
        }

        vector.set('name', options.name);
        vector.set('id', options.mapLayerId);
        vector.layer = options;
        options.mapLayer = vector;

        vector.stopAutoRefresh = function () {
          vm._stopAutoRefresh(this);
        };

        vector.refresh = function (type) {
          vectorSource.loadSource(type || 'auto');
        };

        vector.startAutoRefresh = function () {
          vm._startAutoRefresh(this);
        };

        vector.postRemove = function () {
          vm._postRemove(this);
        };

        vector.postAdd = function () {
          // if the "refresh" option is set, set a timer
          // to update the source
          this.startAutoRefresh();
          // populate the source with data
          if (
            options.initialLoad === undefined ||
            options.initialLoad === true
          ) {
            vectorSource.loadSource('initial');
          }
        };

        return vector;
      }
    },

    createWMSLayer(mosaicPosition, dateInfo) {
      // Added Nov 2020 to enable loading of hotspot mosaic magery
      //mosaicPosition is the position within the map layers array in which the mosaic layers should be loaded (immediately below hotspots and footprints)
      //dateInfo is an array of length 0, 1 or 2
      // length = 0: no date filter
      // length = 1: single date
      // length = 2: start and end dates
      const vm = this;
      const parser = new WMSCapabilities();
      const layerNames = []; // Will be used to hold names of all layers in geoserver hotspots.dbca.wa.gov.au
      let mosaicLayersString = ''; // Will be used to form string of layers passed in (mosaicLayers) which exist on geoserver
      // Fill layerNames (all geoserver layer names)

      $.get(
        `${
          env.hotspotsUrl
        }/hotspots/ows?service=WMS&version=1.1.1&request=GetCapabilities`,
      ).then((response) => {
        const capabilities = parser.read(response);
        $.each(Object.keys(capabilities.Capability.Layer.Layer), (index) => {
          //Object.keys(capabilities.Capability.Layer.Layer) gives array of indices of layers e.g. [0,1,2,3]
          layerNames.push(capabilities.Capability.Layer.Layer[index].Name);
        });
        if (dateInfo.length == 0) {
          mosaicLayersString += 'vrt-test';
        } else if (dateInfo.length == 1) {
          $.each(layerNames, (index) => {
            if (layerNames[index].startsWith(`FireFlight_${dateInfo[0]}`)) {
              if (mosaicLayersString == '') {
                mosaicLayersString += layerNames[index];
              } else {
                mosaicLayersString += `,${layerNames[index]}`;
              }
            }
          });
        } else if (dateInfo.length == 2) {
          $.each(layerNames, (index) => {
            if (dateInfo[1] == 'now') {
              if (
                layerNames[index].startsWith('FireFlight_') &&
                layerNames[index] >= `FireFlight_${dateInfo[0]}`
              ) {
                if (mosaicLayersString == '') {
                  mosaicLayersString += layerNames[index];
                } else {
                  mosaicLayersString += `,${layerNames[index]}`;
                }
              }
            } else {
              if (
                layerNames[index] >= `FireFlight_${dateInfo[0]}` &&
                layerNames[index] <= `FireFlight_${dateInfo[1]}`
              ) {
                if (mosaicLayersString == '') {
                  mosaicLayersString += layerNames[index];
                } else {
                  mosaicLayersString += `,${layerNames[index]}`;
                }
              }
            }
          });
        }
        if (mosaicLayersString === '') {
          return;
        }
        // Create map layer NB env.hotSpotService does not work inside $get so URL is created from the GetCapabilities run above
        const layerId = 'hotspots: flight_mosaics';
        const layerName = 'Flight mosaics';
        const imgSource = new ImageWMS({
          url: `${env.hotspotsUrl}/hotspots/wms`,
          serverType: 'geoserver',
          crossOrigin: 'anonymous',
          params: {
            LAYERS: mosaicLayersString,
          },
          projection: 'EPSG:28350',
        });

        const imgLayer = new Image({
          opacity: 1,
          source: imgSource,
          name: layerName,
          id: layerId,
        });
        imgLayer.id = layerId;
        imgLayer.name = layerName;
        vm.olMap.getLayers().insertAt(mosaicPosition, imgLayer);

        const layerAlreadyExists = vm.catalogue.getLayer(layerId)
          ? true
          : false;
        if (imgLayer != undefined && !layerAlreadyExists) {
          vm.catalogue.catalogue.push(imgLayer);
        }
        //vm.olMap.getLayers().insertAt(1, imgLayer)
      });
    },

    createWMSLayerSingleImage(position, flightDatetime, hotSpotNo, imageName) {
      // Added Nov/Dec 2020 to enable loading of hotspot imagery
      //position is the position within the map layers array in which the mosaic layers should be loaded (immediately below hotspots and footprints)
      const vm = this;
      const layerId = `hotspots: ${flightDatetime}_img_${imageName}`;
      const layerName = `Hotspot image ${flightDatetime} ${hotSpotNo}`;
      const imgSource = new ImageWMS({
        url: `${env.hotspotsUrl}/wms`,
        serverType: 'geoserver',
        crossOrigin: 'anonymous',
        params: {
          LAYERS: `${flightDatetime}_img_${imageName}`,
        },
        projection: 'EPSG:28350',
      });
      const imgLayer = new Image({
        opacity: 1,
        source: imgSource,
        name: layerName,
        id: layerId,
      });
      imgLayer.id = layerId;
      imgLayer.name = layerName;
      vm.olMap.getLayers().insertAt(position, imgLayer);

      const layerAlreadyExists = vm.catalogue.getLayer(layerId) ? true : false;
      if (imgLayer != undefined && !layerAlreadyExists) {
        vm.catalogue.catalogue.push(imgLayer);
      }
      //vm.olMap.getLayers().insertAt(1, imgLayer)
    },

    createWMSLayerHotspots(filter, insertPosition) {
      // Added Nov/Dec 2020 to enable loading of hotspot imagery
      //position is the position within the map layers array in which the mosaic layers should be loaded (immediately below hotspots and footprints)
      const vm = this;
      const imgSource = new ImageWMS({
        url: `${env.hotspotsUrl}/wms`,
        serverType: 'geoserver',
        crossOrigin: 'anonymous',
        params: {
          LAYERS: 'hotspot_centroids_uat',
          cql_filter: filter,
        },
        projection: 'EPSG:4326',
      });
      const imgLayer = new Image({
        opacity: 1,
        source: imgSource,
        name: 'Thermal Imaging Hotspots',
        id: 'hotspots:hotspot_centroids_two',
      });
      vm.olMap.getLayers().insertAt(insertPosition, imgLayer);
      // imgLayer.progress = ''
      // imgSource.setTileLoadFunction(this.$root.map.tileLoaderHook(imgSource, imgLayer))
    },

    createAnnotations(layer) {
      if (!this.annotations.featureOverlay['layer']) {
        this.annotations.featureOverlay.layer = layer;
        layer.mapLayer = this.annotations.featureOverlay;
      }
      return this.annotations.featureOverlay;
    },
    createTileWMSLayer(options) {
      if (options.mapLayer) {
        return options.mapLayer;
      }
      const vm = this;
      if (options.base) {
        options.format = 'image/jpeg';
      }
      const layerId = getLayerId(options.identifier || options.id);
      const layerUrl = isKbLayer(layerId)
        ? getLayerUrl(layerId, env)
        : options.map_server_url;
      const layer = $.extend(
        {
          opacity: 1,
          //name: 'Mapbox Outdoors',
          //id: env.overviewLayer,
          name: options.title,
          id: layerId,
          format: 'image/png',
          //tileSize: 1024,
          tileSize: 1024,
          //style: '',
          projection: 'EPSG:4326',
          wmts_url: `${layerUrl}/gwc/service/wmts`,
        },
        options,
      );
      // // wmts_url: env.kmiService+ "/gwc/service/wmts"
      // create a tile grid using the stock KMI resolutions

      // var matrixSet = "mercator";
      // var projection2 = ol.proj.get("EPSG:4326");
      // //var projectionExtent = projection.getExtent();
      // var projectionExtent2 = projection2.getExtent();
      // var s = getWidth(projectionExtent2) / 256;
      // var matrixIds = new Array(21);
      // var resolutions = new Array(21);
      // for (var c = 0; c < 21; ++c)
      //     resolutions[c] = s / Math.pow(2, c),
      //     matrixIds[c] = matrixSet + ":" + c;

      // var resolutions2 = new Array(21);
      // var matrixIds2 = new Array(21);
      // var tileGrid = new WMTSTileGrid({
      //     origin: getTopLeft(projectionExtent2),
      //     resolutions: resolutions,
      //     matrixIds: matrixIds2,
      //     tileSize: 1024
      // });
      // var tileGrid = new WMTSTileGrid({
      //   origin: getTopLeft(projectionExtent),
      //   resolutions: resolutions,
      //   matrixIds: matrixIds
      //   //tileSize: layer.tileSize
      // })

      // override getZForResolution on tile grid object;
      // for weird zoom levels, the default is to round up or down to the
      // nearest integer to determine which tiles to use.
      // because we want the printing rasters to contain as much detail as
      // possible, we rig it here to always round up.
      // tileGrid.origGetZForResolution = tileGrid.getZForResolution
      // tileGrid.getZForResolution = function (resolution, optDirection) {
      //   return tileGrid.origGetZForResolution(resolution*1.4, -1)
      // }

      // create a tile source
      // var tileSource = new WMTS({
      //   url: layer.wmts_url,
      //   format: "image/png",
      //   layer: getLayerId(layer.id),
      //   matrixSet: matrixSet,
      //   format: layer.format,
      //   style: layer.style,
      //   projection: projection2,
      //   // wrapX: true,
      //   tileGrid: tileGrid,
      //   tileSize: 256
      // })

      // var tileLayer = new Tile({
      //   opacity: layer.opacity || 1,
      //   source: tileSource
      // })
      const projection = get('EPSG:4326');
      const projectionExtent = projection.getExtent();

      const s = getWidth(projectionExtent) / 1024;
      const matrixSet = 'mercator';
      const wmtsResolutions = new Array(21);
      const matrixIds = new Array(21);
      for (let c = 0; c < 21; ++c) {
        ((wmtsResolutions[c] = s / 2 ** c),
          (matrixIds[c] = `${matrixSet}:${c}`));
      }
      const m = new WMTSTileGrid({
        origin: getTopLeft(projectionExtent),
        resolutions: wmtsResolutions,
        matrixIds,
        tileSize: [1024, 1024],
      });

      // var tileSource = new WMTS({
      //      // url: "https://kmi.dpaw.wa.gov.au/geoserver/gwc/service/wmts",
      //       url: options.map_server_url+ "/gwc/service/wmts",
      //       format: "image/png",
      //       // layer: "public:mapbox-streets",
      //       layer: options.identifier,
      //       matrixSet: matrixSet,
      //       projection: projection,
      //       tileGrid: m
      // })

      const wmsVersion = options.service_type_version || '1.1.1';

      const tileSource = new TileWMS({
        url: `${layerUrl}/gwc/service/wms`,
        params: {
          FORMAT: 'image/png',
          VERSION: wmsVersion,
          tiled: true,
          STYLES: '',
          LAYERS: layerId,
        },
        tileGrid: m,
      });

      const tileLayer = new TileLayer({
        //name: "street",
        name: options.title,
        canDelete: 'no',
        visible: !0,
        source: tileSource,
        // source: new WMTS({
        //     url: "https://kmi.dpaw.wa.gov.au/geoserver/gwc/service/wmts",
        //     format: "image/png",
        //     layer: "public:mapbox-streets",
        //     matrixSet: matrixSet,
        //     projection: projection,
        //     tileGrid: m,
      });

      // hook the tile loading function to update progress indicator
      tileLayer.progress = '';

      // set properties for use in layer selector
      tileLayer.set('name', layer.name, false);
      tileLayer.set('id', layer.mapLayerId, false);
      tileLayer.layer = options;
      options.mapLayer = tileLayer;

      if (options.lastUpdatetime) {
        tileLayer.set('updated', layer.lastUpdatetime);
      }

      // hook to swap the tile layer when timeIndex changes
      tileLayer.on('propertychange', (event) => {
        if (event.key === 'timeIndex') {
          if (options.timeline && options.timeline.length > 0) {
            if (!options.timeline[event.target.get(event.key)][2]) {
              options.timeline[event.target.get(event.key)][2] = new WMTS({
                url: layer.wmts_url,
                layer: getLayerId(
                  options.timeline[event.target.get(event.key)][1],
                ),
                matrixSet,
                format: layer.format,
                style: layer.style,
                projection: layer.projection,
                wrapX: true,
                tileGrid: vm.tileGrid,
              });
              options.timeline[
                event.target.get(event.key)
              ][2].setTileLoadFunction(
                vm.tileLoaderHook(
                  options.timeline[event.target.get(event.key)][2],
                  tileLayer,
                ),
              );
              vm.setUrlTimestamp(
                options.timeline[event.target.get(event.key)][2],
                moment.utc().unix(),
              );
            }
            tileLayer.setSource(
              options.timeline[event.target.get(event.key)][2],
            );

            if (options.refresh && options.autoRefreshStopped !== true) {
              tileLayer.stopAutoRefresh();
              tileLayer.startAutoRefresh();
            }
          }
        }
      });

      if (
        !options.refreshTimeline &&
        options.timelineRefresh &&
        options.fetchTimelineUrl
      ) {
        options.refreshTimeline = vm.refreshTimelineFunc(
          options,
          (layer, tileLayer, timeline) => {
            if (layer.timeline) {
              //reuse already created tile source
              $.each(timeline.layers, (index, timelineLayer) => {
                if (
                  layer.timeline.length > index &&
                  layer.timeline[index][2] &&
                  layer.timeline[index][1] === timelineLayer[1]
                ) {
                  timelineLayer[2] = layer.timeline[index][2];
                  //clear browser cache and tile cache
                  vm.setUrlTimestamp(timelineLayer[2], moment.utc().unix());
                  timelineLayer[2].tileCache.clear();
                }
              });
            }
          },
        );
      }

      tileLayer.postAdd = function () {
        if (options.refreshTimeline) {
          if (tileLayer.autoTimelineRefresh) {
            clearInterval(tileLayer.autoTimelineRefresh);
            tileLayer.autoTimelineRefresh = null;
          }
          options.refreshTimeline(true);
        } else {
          tileSource.setTileLoadFunction(
            vm.tileLoaderHook(tileSource, tileLayer),
          );
        }

        // if the "refresh" option is set, set a timer
        // to force a reload of the tile content
        this.startAutoRefresh();
        if (options.refresh) {
          tileLayer.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
      };

      tileLayer.postRemove = function () {
        vm._postRemove(this);
        if (this.autoTimelineRefresh) {
          clearInterval(this.autoTimelineRefresh);
          this.autoTimelineRefresh = null;
        }
      };

      tileLayer.refresh = function () {
        if (!this.refreshTimeline) {
          this.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
        vm.refreshLayerTile(this);
      };

      tileLayer.stopAutoRefresh = function () {
        vm._stopAutoRefresh(this);
      };

      tileLayer.startAutoRefresh = function () {
        vm._startAutoRefresh(this);
      };

      return tileLayer;
    },

    // loader to create a WMTS layer from a kmi datasource
    createTileLayer(options) {
      if (options.mapLayer) {
        return options.mapLayer;
      }
      const vm = this;
      if (options.base) {
        options.format = 'image/jpeg';
      }
      const layerId = getLayerId(options.identifier || options.id);
      const url = getLayerUrl(layerId, env);
      const layer = $.extend(
        {
          opacity: 1,
          name: 'Mapbox Outdoors',
          id: env.overviewLayer,
          format: 'image/png',
          tileSize: 1024,
          style: '',
          projection: 'EPSG:4326',
          wmts_url: `${url}/gwc/service/wmts`,
        },
        options,
      );
      if (isKbLayer(layerId)) {
        layer.wmts_url = `${url}/gwc/service/wmts`;
      }
      // // wmts_url: env.kmiService+ "/gwc/service/wmts"
      // create a tile grid using the stock KMI resolutions

      // var matrixSet = "mercator";
      // var projection2 = ol.proj.get("EPSG:4326");
      // //var projectionExtent = projection.getExtent();
      // var projectionExtent2 = projection2.getExtent();
      // var s = getWidth(projectionExtent2) / 256;
      // var matrixIds = new Array(21);
      // var resolutions = new Array(21);
      // for (var c = 0; c < 21; ++c)
      //     resolutions[c] = s / Math.pow(2, c),
      //     matrixIds[c] = matrixSet + ":" + c;

      // var resolutions2 = new Array(21);
      // var matrixIds2 = new Array(21);
      // var tileGrid = new WMTSTileGrid({
      //     origin: getTopLeft(projectionExtent2),
      //     resolutions: resolutions,
      //     matrixIds: matrixIds2,
      //     tileSize: 1024
      // });
      // var tileGrid = new WMTSTileGrid({
      //   origin: getTopLeft(projectionExtent),
      //   resolutions: resolutions,
      //   matrixIds: matrixIds
      //   //tileSize: layer.tileSize
      // })

      // override getZForResolution on tile grid object;
      // for weird zoom levels, the default is to round up or down to the
      // nearest integer to determine which tiles to use.
      // because we want the printing rasters to contain as much detail as
      // possible, we rig it here to always round up.
      // tileGrid.origGetZForResolution = tileGrid.getZForResolution
      // tileGrid.getZForResolution = function (resolution, optDirection) {
      //   return tileGrid.origGetZForResolution(resolution*1.4, -1)
      // }

      // var projection = ol.proj.get("EPSG:3857");
      // var projectionExtent = projection.getExtent();
      // var s = getWidth(projectionExtent) / 256;
      // var matrixSet = "mercator";
      // var resolutions = new Array(21);
      // var matrixIds = new Array(21);
      // for (var c = 0; c < 21; ++c)
      //     resolutions[c] = s / Math.pow(2, c),
      //     matrixIds[c] = matrixSet + ":" + c;
      // var m = new WMTSTileGrid({
      //       origin: getTopLeft(projectionExtent),
      //       resolutions: resolutions,
      //       matrixIds: matrixIds
      // });

      // create a tile grid using the stock KMI resolutions
      const matrixSet = matrixSets[layer.projection][layer.tileSize];

      console.log('WMTS configuration:', {
        matrixSet: matrixSet.name,
        tileSize: layer.tileSize,
        resolutionCount: resolutions.length,
        matrixIdCount: matrixSet.matrixIds.length,
        firstResolution: resolutions[0],
        firstMatrixId: matrixSet.matrixIds[0],
      });

      console.log(layer.projection);
      console.log(layer.tileSize);
      console.log(matrixSets[layer.projection]);
      console.log(matrixSets[layer.projection][layer.tileSize]);

      const tileGrid = new WMTSTileGrid({
        origin: getTopLeft([-180, -90, 180, 90]),
        resolutions,
        matrixIds: matrixSet.matrixIds,
        tileSize: layer.tileSize,
      });

      const orig = tileGrid.getTileCoordForCoordAndResolution;

      tileGrid.getTileCoordForCoordAndResolution = function (
        coord,
        resolution,
      ) {
        const result = orig.call(this, coord, resolution);

        console.log({
          coord,
          resolution,
          tileCoord: result,
          origin: this.getOrigin(),
        });

        return result;
      };

      // override getZForResolution on tile grid object;
      // for weird zoom levels, the default is to round up or down to the
      // nearest integer to determine which tiles to use.
      // because we want the printing rasters to contain as much detail as
      // possible, we rig it here to always round up.
      tileGrid.origGetZForResolution = tileGrid.getZForResolution;
      tileGrid.getZForResolution = function (resolution) {
        return tileGrid.origGetZForResolution(resolution * 1.4, -1);
      };

      const tileSource = new WMTS({
        url: layer.wmts_url,
        layer: getLayerId(layer.identifier || layer.id),
        matrixSet: matrixSet.name,
        format: layer.format,
        style: layer.style,
        projection: layer.projection,
        wrapX: true,
        tileGrid,
      });

      const tileLayer = new TileLayer({
        //name: "street",
        name: options.title,
        canDelete: 'no',
        visible: !0,
        source: tileSource,
      });

      // hook the tile loading function to update progress indicator
      tileLayer.progress = '';

      // set properties for use in layer selector
      tileLayer.set('name', layer.name, false);
      tileLayer.set('id', layer.mapLayerId, false);
      tileLayer.layer = options;
      options.mapLayer = tileLayer;

      if (options.lastUpdatetime) {
        tileLayer.set('updated', layer.lastUpdatetime);
      }

      // hook to swap the tile layer when timeIndex changes
      tileLayer.on('propertychange', (event) => {
        if (event.key === 'timeIndex') {
          if (options.timeline && options.timeline.length > 0) {
            if (!options.timeline[event.target.get(event.key)][2]) {
              options.timeline[event.target.get(event.key)][2] = new WMTS({
                url: layer.wmts_url,
                layer: getLayerId(
                  options.timeline[event.target.get(event.key)][1],
                ),
                matrixSet: matrixSet.name,
                format: layer.format,
                style: layer.style,
                projection: layer.projection,
                wrapX: true,
                tileGrid,
              });
              options.timeline[
                event.target.get(event.key)
              ][2].setTileLoadFunction(
                vm.tileLoaderHook(
                  options.timeline[event.target.get(event.key)][2],
                  tileLayer,
                ),
              );
              vm.setUrlTimestamp(
                options.timeline[event.target.get(event.key)][2],
                moment.utc().unix(),
              );
            }
            tileLayer.setSource(
              options.timeline[event.target.get(event.key)][2],
            );

            if (options.refresh && options.autoRefreshStopped !== true) {
              tileLayer.stopAutoRefresh();
              tileLayer.startAutoRefresh();
            }
          }
        }
      });

      if (
        !options.refreshTimeline &&
        options.timelineRefresh &&
        options.fetchTimelineUrl
      ) {
        options.refreshTimeline = vm.refreshTimelineFunc(
          options,
          (layer, tileLayer, timeline) => {
            if (layer.timeline) {
              //reuse already created tile source
              $.each(timeline.layers, (index, timelineLayer) => {
                if (
                  layer.timeline.length > index &&
                  layer.timeline[index][2] &&
                  layer.timeline[index][1] === timelineLayer[1]
                ) {
                  timelineLayer[2] = layer.timeline[index][2];
                  //clear browser cache and tile cache
                  vm.setUrlTimestamp(timelineLayer[2], moment.utc().unix());
                  timelineLayer[2].tileCache.clear();
                }
              });
            }
          },
        );
      }

      tileLayer.postAdd = function () {
        if (options.refreshTimeline) {
          if (tileLayer.autoTimelineRefresh) {
            clearInterval(tileLayer.autoTimelineRefresh);
            tileLayer.autoTimelineRefresh = null;
          }
          options.refreshTimeline(true);
        } else {
          tileSource.setTileLoadFunction(
            vm.tileLoaderHook(tileSource, tileLayer),
          );
        }

        // if the "refresh" option is set, set a timer
        // to force a reload of the tile content
        this.startAutoRefresh();
        if (options.refresh) {
          tileLayer.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
      };

      tileLayer.postRemove = function () {
        vm._postRemove(this);
        if (this.autoTimelineRefresh) {
          clearInterval(this.autoTimelineRefresh);
          this.autoTimelineRefresh = null;
        }
      };

      tileLayer.refresh = function () {
        if (!this.refreshTimeline) {
          this.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
        vm.refreshLayerTile(this);
      };

      tileLayer.stopAutoRefresh = function () {
        vm._stopAutoRefresh(this);
      };

      tileLayer.startAutoRefresh = function () {
        vm._startAutoRefresh(this);
      };

      return tileLayer;
    },

    // loader to create a WMTS layer from a kmi datasource
    createTileLayerOld(options) {
      // console.log("createTileLayer");
      // console.log(options);
      // console.log(options.map_server_url);

      if (options.mapLayer) {
        return options.mapLayer;
      }
      const vm = this;
      if (options.base) {
        options.format = 'image/jpeg';
      }
      const layerId = getLayerId(options.identifier || options.id);
      const layerUrl = isKbLayer(layerId)
        ? getLayerUrl(layerId, env)
        : options.map_server_url;
      const layer = $.extend(
        {
          opacity: 1,
          name: 'Mapbox Outdoors',
          id: env.overviewLayer,
          format: 'image/png',
          tileSize: 1024,
          style: '',
          projection: 'EPSG:4326',
          wmts_url: `${layerUrl}/gwc/service/wmts`,
        },
        options,
      );
      if (isKbLayer(layerId)) {
        layer.wmts_url = `${layerUrl}/gwc/service/wmts`;
      }
      // wmts_url: env.kmiService+ "/gwc/service/wmts"
      // create a tile grid using the stock KMI resolutions
      const matrixSet = matrixSets[layer.projection][layer.tileSize];
      const tileGrid = new WMTSTileGrid({
        origin: getTopLeft([-180, -90, 180, 90]),
        resolutions,
        matrixIds: matrixSet.matrixIds,
        tileSize: layer.tileSize,
      });

      // override getZForResolution on tile grid object;
      // for weird zoom levels, the default is to round up or down to the
      // nearest integer to determine which tiles to use.
      // because we want the printing rasters to contain as much detail as
      // possible, we rig it here to always round up.
      tileGrid.origGetZForResolution = tileGrid.getZForResolution;
      tileGrid.getZForResolution = function (resolution) {
        return tileGrid.origGetZForResolution(resolution * 1.4, -1);
      };

      // create a tile source
      const tileSource = new WMTS({
        url: layer.wmts_url,
        layer: getLayerId(layer.identifier || layer.id),
        matrixSet: matrixSet.name,
        format: layer.format,
        style: layer.style,
        projection: layer.projection,
        wrapX: true,
        tileGrid,
      });

      const tileLayer = new TileLayer({
        opacity: layer.opacity || 1,
        source: tileSource,
      });

      // hook the tile loading function to update progress indicator
      tileLayer.progress = '';

      // set properties for use in layer selector
      tileLayer.set('name', layer.name, false);
      tileLayer.set('id', layer.mapLayerId, false);
      tileLayer.layer = options;
      options.mapLayer = tileLayer;

      if (options.lastUpdatetime) {
        tileLayer.set('updated', layer.lastUpdatetime);
      }

      // hook to swap the tile layer when timeIndex changes
      tileLayer.on('propertychange', (event) => {
        if (event.key === 'timeIndex') {
          if (options.timeline && options.timeline.length > 0) {
            if (!options.timeline[event.target.get(event.key)][2]) {
              options.timeline[event.target.get(event.key)][2] = new WMTS({
                url: layer.wmts_url,
                layer: getLayerId(
                  options.timeline[event.target.get(event.key)][1],
                ),
                matrixSet: matrixSet.name,
                format: layer.format,
                style: layer.style,
                projection: layer.projection,
                wrapX: true,
                tileGrid,
              });
              options.timeline[
                event.target.get(event.key)
              ][2].setTileLoadFunction(
                vm.tileLoaderHook(
                  options.timeline[event.target.get(event.key)][2],
                  tileLayer,
                ),
              );
              vm.setUrlTimestamp(
                options.timeline[event.target.get(event.key)][2],
                moment.utc().unix(),
              );
            }
            tileLayer.setSource(
              options.timeline[event.target.get(event.key)][2],
            );

            if (options.refresh && options.autoRefreshStopped !== true) {
              tileLayer.stopAutoRefresh();
              tileLayer.startAutoRefresh();
            }
          }
        }
      });

      if (
        !options.refreshTimeline &&
        options.timelineRefresh &&
        options.fetchTimelineUrl
      ) {
        options.refreshTimeline = vm.refreshTimelineFunc(
          options,
          (layer, tileLayer, timeline) => {
            if (layer.timeline) {
              //reuse already created tile source
              $.each(timeline.layers, (index, timelineLayer) => {
                if (
                  layer.timeline.length > index &&
                  layer.timeline[index][2] &&
                  layer.timeline[index][1] === timelineLayer[1]
                ) {
                  timelineLayer[2] = layer.timeline[index][2];
                  //clear browser cache and tile cache
                  vm.setUrlTimestamp(timelineLayer[2], moment.utc().unix());
                  timelineLayer[2].tileCache.clear();
                }
              });
            }
          },
        );
      }

      tileLayer.postAdd = function () {
        if (options.refreshTimeline) {
          if (tileLayer.autoTimelineRefresh) {
            clearInterval(tileLayer.autoTimelineRefresh);
            tileLayer.autoTimelineRefresh = null;
          }
          options.refreshTimeline(true);
        } else {
          tileSource.setTileLoadFunction(
            vm.tileLoaderHook(tileSource, tileLayer),
          );
        }

        // if the "refresh" option is set, set a timer
        // to force a reload of the tile content
        this.startAutoRefresh();
        if (options.refresh) {
          tileLayer.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
      };

      tileLayer.postRemove = function () {
        vm._postRemove(this);
        if (this.autoTimelineRefresh) {
          clearInterval(this.autoTimelineRefresh);
          this.autoTimelineRefresh = null;
        }
      };

      tileLayer.refresh = function () {
        if (!this.refreshTimeline) {
          this.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
        vm.refreshLayerTile(this);
      };

      tileLayer.stopAutoRefresh = function () {
        vm._stopAutoRefresh(this);
      };

      tileLayer.startAutoRefresh = function () {
        vm._startAutoRefresh(this);
      };

      return tileLayer;
    },

    // loader to create a WMTS layer from a kmi datasource
    createImageLayer(options) {
      // console.log("CREATE IMAGE LAYER");
      // console.log(options);
      if (options.mapLayer) {
        return options.mapLayer;
      }
      const vm = this;
      let url;
      if (options.base) {
        options.format = 'image/jpeg';
      }
      if (isKbLayer(options.identifier || options.id)) {
        url = getLayerUrl(options.identifier || options.id, env);
      } else if (options.map_server_url) {
        url = options.map_server_url;
      } else {
        url = getLayerUrl(options.id, env);
      }

      const layer = $.extend(
        {
          opacity: 1,
          name: 'Mapbox Outdoors',
          id: env.overviewLayer,
          format: 'image/png',
          tileSize: 1024,
          style: '',
          projection: 'EPSG:4326',
          wms_url: `${url}/wms`,
        },
        options,
      );
      if (isKbLayer(options.identifier || options.id)) {
        layer.wms_url = `${url}/wms`;
      }
      // create a tile source
      const imgSource = new ImageWMS({
        url: layer.wms_url,
        crossOrigin: 'use-credentials',
        serverType: 'geoserver',
        params: {
          LAYERS: getLayerId(layer.identifier || layer.id),
          styles: layer.style,
        },
        projection: layer.projection,
      });

      const imgLayer = new Image({
        opacity: layer.opacity || 1,
        source: imgSource,
      });

      // hook the tile loading function to update progress indicator
      imgLayer.progress = '';

      imgLayer.postRemove = function () {
        vm._postRemove(this);
      };

      imgLayer.setParams = function (options) {
        const params = imgSource.getParams();
        $.extend(params, options);
        params['timestamp'] = moment.utc().unix();
        imgSource.updateParams(params);
      };

      imgLayer.refresh = function () {
        if (options.refresh) {
          imgLayer.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
        const params = imgSource.getParams();
        params['timestamp'] = moment.utc().unix();
        imgSource.updateParams(params);
      };

      // set properties for use in layer selector
      imgLayer.set('name', layer.name, false);
      imgLayer.set('id', layer.mapLayerId, false);
      imgLayer.layer = options;
      options.mapLayer = imgLayer;

      if (options.lastUpdatetime) {
        imgLayer.set('updated', layer.lastUpdatetime);
      }

      imgLayer.stopAutoRefresh = function () {
        vm._stopAutoRefresh(this);
      };

      imgLayer.startAutoRefresh = function () {
        vm._startAutoRefresh(this);
      };

      imgLayer.postAdd = function () {
        // if the "refresh" option is set, set a timer
        // to force a reload of the tile content
        this.startAutoRefresh();
        if (options.refresh) {
          imgLayer.set('updated', moment().toLocaleString());
          vm.active.refreshRevision += 1;
        }
      };

      return imgLayer;
    },

    enableDependentLayer(olLayer, dependentLayerId, enabled) {
      if (!olLayer.layer || !olLayer.layer.dependentLayers) {
        return;
      }

      const dependentLayer = olLayer.layer.dependentLayers.find((l) => {
        return l.mapLayerId === dependentLayerId;
      });

      if (!enabled) {
        //disable dependent layer
        if (dependentLayer && dependentLayer.mapLayer) {
          dependentLayer.mapLayer.show = false;
          if (
            this.olMap
              .getLayers()
              .getArray()
              .find((l) => {
                return l === dependentLayer.mapLayer;
              })
          ) {
            this.active.removeLayer(dependentLayer.mapLayer);
          }
        }
        return;
      }
      //enable dependent layer
      if (
        dependentLayer &&
        dependentLayer.mapLayer &&
        this.olMap
          .getLayers()
          .getArray()
          .find((l) => {
            return l === dependentLayer.mapLayer;
          })
      ) {
        //already enabled
        dependentLayer.mapLayer.show = true;
        return;
      }
      let index = this.olMap
        .getLayers()
        .getArray()
        .findIndex((l) => {
          return l === olLayer;
        });
      if (index < 0) {
        return;
      }
      const vm = this;
      for (let i = olLayer.layer.dependentLayers.length - 1; i >= 0; i--) {
        const l = olLayer.layer.dependentLayers[i];
        if (l.mapLayerId === dependentLayerId) {
          vm.olMap.getLayers().insertAt(index, l.mapLayer);
          l.mapLayer.show = true;
          vm.olMap.dispatchEvent(
            vm.createEvent(vm, 'addLayer', { mapLayer: l.mapLayer }),
          );
          break;
        } else if (l.mapLayer.show) {
          --index;
        }
      }
    },

    getMapLayer(id) {
      if (!this.olMap) {
        return undefined;
      }
      if (id && id.mapLayerId) {
        id = id.mapLayerId;
      } // if passed a catalogue layer, get actual id
      return this.olMap
        .getLayers()
        .getArray()
        .find((layer) => {
          if (
            id == 'hotspots:hotspot_centroids' &&
            layer.get('id') == 'hotspots:hotspot_centroids_two'
          ) {
            return true;
          } else {
            return layer.get('id') === id;
          }
        });
    },

    // initialise map
    init() {
      const vm = this;

      // add some extra projections
      proj4.defs(
        'EPSG:28349',
        '+proj=utm +zone=49 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
      );
      proj4.defs(
        'EPSG:28350',
        '+proj=utm +zone=50 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
      );
      proj4.defs(
        'EPSG:28351',
        '+proj=utm +zone=51 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
      );
      proj4.defs(
        'EPSG:28352',
        '+proj=utm +zone=52 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
      );
      proj4.defs(
        'EPSG:28353',
        '+proj=utm +zone=53 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
      );
      proj4.defs(
        'EPSG:28354',
        '+proj=utm +zone=54 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
      );
      proj4.defs(
        'EPSG:28355',
        '+proj=utm +zone=55 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
      );
      proj4.defs(
        'EPSG:28356',
        '+proj=utm +zone=56 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
      );

      // bump search bar over if there's no fullscreen button
      if (!document.fullscreenEnabled) {
        $('#map-search').addClass('noFullScreen');
        $('#map-search-button').addClass('noFullScreen');
      }

      this.view = new OlView({
        projection: 'EPSG:4326',
        center: useStateStore().view.center,
        // center: [118, -33],
        zoom: 6,
        maxZoom: 21,
        minZoom: 5,
      });

      this.olMap = new OlMap({
        logo: false,
        renderer: 'canvas',
        target: 'map',
        view: this.view,
        controls: [],
        interactions: defaultInteractions({
          altShiftDragRotate: false,
          pinchRotate: false,
          dragPan: false,
          doubleClickZoom: false,
          keyboard: false,
        }),
      });

      this.setScale(this.view.scale / 1000);

      // add some default interactions
      this.olMap.addInteraction(this.dragPanInter);
      this.olMap.addInteraction(this.doubleClickZoomInter);
      this.olMap.addInteraction(this.keyboardPanInter);
      this.olMap.addInteraction(this.keyboardZoomInter);
      this.olMap.addInteraction(this.middleDragPanInter);

      // Create the graticule component
      this.graticule.setMap(this.olMap);

      // setup scale events
      this.olMap.on('postrender', () => {
        const s = vm.getScale();
        if (s !== null) {
          vm.scale = s;
        }
      });

      vm.olMap.getLayers().on('remove', (ev) => {
        // vm.olMap.on("removeLayer",function(ev){
        if (ev.element.postRemove) {
          ev.element.postRemove();
        }
        if (ev.element.layer && ev.element.layer.dependentLayers) {
          $.each(ev.layer.dependentLayers, (index, dependentLayer) => {
            if (!dependentLayer['element']) {
              return;
            }
            if (dependentLayer['element'].show) {
              delete dependentLayer['element']['show'];
              vm.active.removeLayer(dependentLayer['element']);
            } else if (dependentLayer['element'].postRemove) {
              dependentLayer['element'].postRemove();
            }
          });
        }
      });

      vm.olMap.getLayers().on('add', (ev) => {
        // vm.olMap.on("addLayer", function(ev) {

        if (ev.element.postAdd) {
          ev.element.postAdd();
        }
        if (ev.element.layer && ev.element.layer.dependentLayers) {
          let position = vm.olMap
            .getLayers()
            .getArray()
            .findIndex((l) => {
              return l === ev.element;
            });
          if (position >= 0) {
            $.each(ev.element.layer.dependentLayers, (index, l) => {
              if (!l.map_server_url) {
                const catalogueLayer = vm.catalogue.getLayer(
                  ev.element.layer.id,
                );

                if (catalogueLayer && catalogueLayer.map_server_url) {
                  l.map_server_url = catalogueLayer.map_server_url;
                } else {
                  //added support for kb-layers thats not in catalogue
                  // Layer not in catalogue, fallback to getLayerUrl
                  l.map_server_url = getLayerUrl(ev.element.layer.id, env);
                }
              }
              if (!l.element) {
                l.element = vm[`create${l.type}`](l);
                l.element.setOpacity(l.opacity || 1);
                l.element.dependentLayer = true;
              }
              if (l.autoAdd === false) {
                return;
              }
              vm.olMap.getLayers().insertAt(position++, l.element);
              l.element.show = true;
              vm.olMap.dispatchEvent(
                vm.createEvent(vm, 'addLayer', { mapLayer: l.mapLayer }),
              );
            });
          }
        }
      });

      vm.olMap.on('changeLayerOrder', (ev) => {
        if (ev.mapLayer.layer && ev.mapLayer.layer.dependentLayers) {
          //remove dependentlayer first
          $.each(ev.mapLayer.layer.dependentLayers, (index, dependentLayer) => {
            if (
              !dependentLayer['mapLayer'] ||
              !dependentLayer['mapLayer'].show
            ) {
              return;
            }
            vm.olMap.removeLayer(dependentLayer['mapLayer']);
          });
          //add dependentlayer at the correct position
          let position = vm.olMap
            .getLayers()
            .getArray()
            .findIndex((l) => {
              return l === ev.mapLayer;
            });
          if (position >= 0) {
            $.each(
              ev.mapLayer.layer.dependentLayers,
              (index, dependentLayer) => {
                if (dependentLayer.mapLayer && dependentLayer.mapLayer.show) {
                  vm.olMap
                    .getLayers()
                    .insertAt(position++, dependentLayer.mapLayer);
                }
              },
            );
          }
          //send changeLayerOrder for dependent layers
          $.each(ev.mapLayer.layer.dependentLayers, (index, dependentLayer) => {
            if (
              !dependentLayer['mapLayer'] ||
              !dependentLayer['mapLayer'].show ||
              !dependentLayer.dependentLayers
            ) {
              return;
            }
            vm.olMap.dispatchEvent(
              vm.createEvent(vm, 'changeLayerOrder', {
                mapLayer: dependentLayer.mapLayer,
              }),
            );
          });
        }
      });
      const mapStore = useMapStore();
      mapStore.setMap(this);
    },

    initLayers(resolvedFixedLayers, activeLayers, catalogue) {
      const vm = this;

      $.each(resolvedFixedLayers, (index, entry) => {
        const { fixedLayer } = entry;
        const { catLayer } = entry;

        if (catLayer) {
          //fixed layer already exist, update the properties
          $.extend(catLayer, fixedLayer, {
            name: catLayer['name'] || fixedLayer['name'],
            title: catLayer['title'] || fixedLayer['title'],
            abstract: catLayer['abstract'] || fixedLayer['abstract'],
          });
          if (catLayer.dependentLayers) {
            $.each(catLayer.dependentLayers, (index, layer) => {
              layer.mapLayerId = layer.mapLayerId || layer.id;
            });
          }
        } else {
          //fixed layer not exist, add it
          catalogue.catalogue.push(fixedLayer);
        }
      });
      vm._overviewLayer =
        vm._overviewLayer ||
        $.extend({}, catalogue.getLayer(env.overviewLayer));

      //ignore the active layers which does not exist in the catalogue layers.
      activeLayers = activeLayers.filter((activeLayer) => {
        return catalogue.getLayer(activeLayer[0]) && true;
      });

      /*// Filter out any thermal imaging layers
		activeLayers = activeLayers.filter(function(activeLayer){
            return activeLayer[0] != "hotspots:hotspot_centroids" && activeLayer[0] != "hotspots:hotspot_flight_footprints" && activeLayer[0] != "hotspots:vrt-test" && true
        })*/

      //merge custom options of active layer to catalogue layer
      const initialLayers = activeLayers.reverse().map((activeLayer) => {
        return $.extend(catalogue.getLayer(activeLayer[0]), activeLayer[1]);
      });
      //add active layers into map
      $.each(initialLayers, (index, layer) => {
        catalogue.onLayerChange(layer, true);
      });
      //enable controls
      // ADD FROM V3 START
      const projection = get('EPSG:3857');
      const projectionExtent = projection.getExtent();
      const s = getWidth(projectionExtent) / 256;

      const matrixSet = 'mercator';
      const wmtsResolutions = new Array(21);
      const matrixIds = new Array(21);
      for (let c = 0; c < 21; ++c) {
        ((wmtsResolutions[c] = s / 2 ** c),
          (matrixIds[c] = `${matrixSet}:${c}`));
      }
      // new WMTS({ TODO double check this change
      new WMTSTileGrid({
        origin: getTopLeft(projectionExtent),
        resolutions: wmtsResolutions,
        matrixIds,
      });
      // Added from V3 END

      vm.mapControls = $.extend(vm.mapControls, {
        zoom: {
          enabled: false,
          autoenable: false,
          controls: new Zoom({
            target: $('#external-controls').get(0),
          }),
        },
        overviewMap: {
          enabled: false,
          autoenable: false,
          controls: new OverviewMap({
            className: 'ol-overviewmap ol-custom-overviewmap',
            layers: [],
            // source: new WMTS({
            //         url: "https://kmi.dpaw.wa.gov.au/geoserver/gwc/service/wmts",
            //         format: "image/png",
            //         // layer: "public:mapbox-streets",
            //         layer: "public:mapbox-outdoors",

            //         matrixSet: matrixSet,
            //         projection: projection,
            //         tileGrid: m
            // }),
            collapseLabel: '\u00BB',
            label: '\u00AB',
            collapsed: false,
            view: new OlView({
              projection: 'EPSG:4326',
            }),
          }),
          preenable(enable) {
            if (enable) {
              if (vm._overviewLayer && vm._overviewLayer.type) {
                this.controls
                  .getOverviewMap()
                  .addLayer(
                    vm[`create${vm._overviewLayer.type}`](vm._overviewLayer),
                  );
                // new ol.Map().addLayer(vm['create' + vm._overviewLayer.type](vm._overviewLayer))
                vm._overviewLayer.mapLayer.postAdd();
              }
            } else {
              if (this._interact) {
                this._interact.unset();
                this._interact = null;
              }
              try {
                this.controls
                  .getOverviewMap()
                  .removeLayer(
                    this.controls.getOverviewMap().getLayers().item(0),
                  );
              } catch {
                // No overview layer to remove.
              }
            }
          },
          // postenable:function(enable) {
          //     if (enable) {
          //         var overviewMapControl = this.controls
          //         var extentbox = $(".ol-custom-overviewmap").find(".ol-overlay-container")
          //         var overviewMap = $(".ol-custom-overviewmap").find(".ol-overviewmap-map")
          //         if (extentbox.length) {
          //             this._interact = interact(extentbox.get(0),{})
          //             .draggable({
          //                 intertia:true,
          //                 restrict:{
          //                     restriction:overviewMap.get(0),
          //                     endOnly:true,
          //                     elementRect:{top:0,left:0,bottom:1,right:1}
          //                 },
          //                 autoScroll:true,
          //                 onmove: function(event){
          //                     // keep the dragged position in the data-x/data-y attributes
          //                     //console.log(extentbox.get(0).style.left + "\t" + extentbox.get(0).style.right + "\t" + extentbox.get(0).style.top + "\t" + extentbox.get(0).style.bottom)
          //                     //console.log("x0 = " + event.x0 +",y0= " + event.y0 + ",clientX0=" + event.clientX0 + ",clientY0=" + event.clientY0 + ",dx=" + event.dx + ",dy=" + event.dy)
          //                     if (extentbox.get(0).style.left) {
          //                         extentbox.get(0).style.left = (parseInt(extentbox.get(0).style.left) + event.dx) + "px"
          //                     }
          //                     if (extentbox.get(0).style.right) {
          //                         extentbox.get(0).style.right = (parseInt(extentbox.get(0).style.right) + event.dx) + "px"
          //                     }
          //                     if (extentbox.get(0).style.bottom) {
          //                         extentbox.get(0).style.bottom = (parseInt(extentbox.get(0).style.bottom) - event.dy) + "px"
          //                     }
          //                     if (extentbox.get(0).style.top) {
          //                         extentbox.get(0).style.top = (parseInt(extentbox.get(0).style.top) - event.dy) + "px"
          //                     }
          //                 },
          //                 onend:function(event) {
          //                     var centralPosition = [
          //                         (extentbox.get(0).style.left)?(parseInt(extentbox.get(0).style.left) + extentbox.width() / 2):(parseInt(extentbox.get(0).style.right) - extentbox.width() / 2) ,
          //                         (extentbox.get(0).style.bottom)?(overviewMap.height() - parseInt(extentbox.get(0).style.bottom) - extentbox.height() / 2):(overviewMap.height() - parseInt(extentbox.get(0).style.top) + extentbox.height() / 2)
          //                     ]
          //                     //console.log(extentbox.get(0).style.left + "\t" + extentbox.get(0).style.bottom + "\t" + extentbox.width() + "\t" + extentbox.height() + "\t" + centralPosition + "\t" + overviewMapControl.getOverviewMap().getCoordinateFromPixel(centralPosition))
          //                     overviewMapControl.getMap().getView().setCenter(overviewMapControl.getOverviewMap().getCoordinateFromPixel(centralPosition))
          //                 }
          //             })
          //         }
          //     }
          // }
        },
        scaleLine: {
          enabled: false,
          autoenable: false,
          controls: new ScaleLine(),
        },
        mousePosition: {
          enabled: false,
          controls: new MousePosition({
            coordinateFormat(coordinate) {
              return `${vm.getDeg(coordinate)}<br/>${vm.getDMS(
                coordinate,
              )}<br/>${vm.getMGA(coordinate)}`;
            },
          }),
        },
        fullScreen: {
          enabled: false,
          controls: new FullScreen({
            source: $('body').get(0),
            target: $('#external-controls').get(0),
            label: $('<i/>', {
              class: 'fa fa-expand',
            })[0],
          }),
        },
        scale: {
          enabled: false,
          autoenable: false,
          controls: new Control({
            element: $('#menu-scale').get(0),
            target: $('#external-controls').get(0),
          }),
        },
        attribution: {
          enabled: false,
          controls: new Attribution(),
        },
      });

      $.each(vm.mapControls, (key, control) => {
        if (control.autoenable === undefined || control.autoenable) {
          vm.enableControl(key, true);
        }
      });

      console.log('Same map instance?', useMapStore().component === vm);

      // Show the overview (mini) map is the user setting is checked
      const show = useSettingsStore().settings.showOverviewMap;
      vm.enableControl('overviewMap', show);

      const overview = vm.mapControls.overviewMap.controls;

      console.log(
        'Overview layers:',
        overview.getOverviewMap().getLayers().getArray(),
      );

      const layer = overview.getOverviewMap().getLayers().item(0);
      const source = layer.getSource();

      console.log({
        sourceState: source.getState(),
        tileUrl: source.getUrls?.(),
      });
    },

    zoomToSelected(minScale, getExtent) {
      const { selectedFeatures } = this.annotations;
      if (selectedFeatures.getLength() === 0) {
      } else {
        let extent = null;
        if (selectedFeatures.getLength() === 1) {
          extent = getExtent
            ? getExtent(selectedFeatures.item(0))
            : selectedFeatures.item(0).getGeometry().getExtent();
          extent = isEmpty(extent) ? null : extent;
        } else {
          selectedFeatures.forEach((f) => {
            if (
              !isEmpty(getExtent ? getExtent(f) : f.getGeometry().getExtent())
            ) {
              extent = extent || createEmpty();
              extend(
                extent,
                getExtent ? getExtent(f) : f.getGeometry().getExtent(),
              );
            }
          });
        }
        if (extent) {
          this.olMap.getView().fit(extent, this.olMap.getSize());
          if (minScale && this.getScale() < minScale) {
            this.setScale(minScale);
          }
        }
      }
    },

    setRefreshInterval(layer, interval) {
      const vm = this;
      layer.refresh = interval;
      if (layer.dependentLayers) {
        $.each(layer.dependentLayers, (index, dependentLayer) => {
          vm.setRefreshInterval(
            dependentLayer,
            dependentLayer.inheritRefresh
              ? layer.refresh
              : dependentLayer.refresh,
          );
        });
      }
    },
    //Return the first feature which contains the coordinate.
    //layers: list of layer definition.{id:layerId,geom_field:geometry field,properties:{field:column}}
    getFeature(layers, coordinate, successCallback, failedCallback) {
      if (!Array.isArray(layers)) {
        layers = [layers];
      }
      const _getFeature = function (index) {
        const layerId = getLayerId(layers[index]['id']);
        const url = getLayerUrl(layerId, env);
        // KB layers use different geometry/attribute names; use the layer's 'kb' overrides when routed to KB
        const layer =
          url === env.kbService && layers[index]['kb']
            ? { ...layers[index], ...layers[index]['kb'] }
            : layers[index];
        $.ajax({
          url: `${
            url
          }/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${
            layerId
          }&outputFormat=json&cql_filter=CONTAINS(${
            layer['geom_field'] || 'wkb_geometry'
          },POINT(${coordinate[1]} ${coordinate[0]}))`,
          dataType: 'json',
          success(response) {
            if (response.totalFeatures === 0) {
              if (index === layers.length - 1) {
                if (successCallback) {
                  successCallback(null);
                } else {
                  alert('No found');
                }
              } else {
                _getFeature(index + 1);
              }
            } else {
              let feature = null;
              if (layer['properties']) {
                feature = {};
                $.each(layer['properties'], (field, column) => {
                  feature[field] = response.features[0]['properties'][column];
                });
              } else {
                feature = response.features[0];
              }
              if (successCallback) {
                successCallback(feature);
              } else {
                alert(JSON.stringify(feature));
              }
            }
          },
          error(xhr, status, message) {
            if (failedCallback) {
              alert(`${xhr.status} : ${xhr.responseText || message}`);
            } else {
              failedCallback(`${xhr.status} : ${xhr.responseText || message}`);
            }
          },
          xhrFields: {
            withCredentials: true,
          },
        });
      };
      _getFeature(0);
    },

    getGridData(coordinate, successCallback, failedCallback) {
      if (!successCallback) {
        successCallback = function (data) {
          alert(data);
        };
      }
      if (!failedCallback) {
        failedCallback = function (msg) {
          alert(msg);
        };
      }
      const feat = new Feature({ geometry: new Point(coordinate) });
      $.ajax({
        url: '/api/spatial',
        dataType: 'json',
        data: {
          features: geojson.writeFeatures([feat]),
          options: JSON.stringify({
            grid: {
              action: 'getClosestFeature',
              layers: [
                {
                  id: 'fd_grid_points',
                  layerid: env.fdGridPointsLayer,
                  kmiservice: getLayerUrl(env.fdGridPointsLayer, env),
                  buffer: 120,
                  properties: {
                    grid: 'FDGRID',
                  },
                },
                {
                  id: 'pilbara_grid_1km',
                  layerid: env.pilbaraGrid1kmLayer,
                  buffer: 800,
                  kmiservice: getLayerUrl(env.pilbaraGrid1kmLayer, env),
                  properties: {
                    grid: 'ID',
                  },
                },
              ],
            },
          }),
        },
        method: 'POST',
        success(response) {
          if (response.features[0]['grid']['failed']) {
            failedCallback(response.features[0]['grid']['failed']);
          } else if (response.features[0]['grid']['id'] === 'fd_grid_points') {
            successCallback(
              `FD:${response.features[0]['grid']['feature']['grid']}`,
            );
          } else if (
            response.features[0]['grid']['id'] === 'pilbara_grid_1km'
          ) {
            successCallback(
              `PIL:${response.features[0]['grid']['feature']['grid']}`,
            );
          } else {
            successCallback(null);
          }
        },
        error(xhr, status, message) {
          failedCallback(`${xhr.status} : ${xhr.responseText || message}`);
        },
        xhrFields: {
          withCredentials: true,
        },
      });
    },

    getPosition(coordinate, successCallback, failedCallback) {
      if (!successCallback) {
        successCallback = function () {};
      }
      if (!failedCallback) {
        failedCallback = function () {};
      }
      const buffers = [50, 100, 150, 200, 300, 400, 1000, 2000, 100000];
      const vm = this;
      const parsePositionResponse = function (raw) {
        if (!raw) {
          return null;
        }
        if (typeof raw === 'object') {
          return raw;
        }
        if (typeof raw !== 'string') {
          return null;
        }

        const text = raw.trim();
        if (!text) {
          return null;
        }

        try {
          return JSON.parse(text);
        } catch {
          // Ignore and try fallback parsing below.
        }

        // Some proxy paths prepend status text like "200: { ... }".
        const start = text.indexOf('{');
        const end = text.lastIndexOf('}');
        if (start >= 0 && end > start) {
          return JSON.parse(text.substring(start, end + 1));
        }
        return null;
      };

      const processPositionResponse = function (response, index) {
        if (
          !response ||
          response.totalFeatures === 0 ||
          !response.features ||
          response.features.length === 0
        ) {
          _getPosition(index + 1);
          return;
        }

        let nearestTown = null;
        let nearestDistance = null;
        let distance = null;
        $.each(response.features, (index, feature) => {
          if (nearestTown === null) {
            nearestTown = feature;
            nearestDistance = vm.measure.getLength([
              feature.geometry.coordinates,
              coordinate,
            ]);
          } else {
            distance = vm.measure.getLength([
              feature.geometry.coordinates,
              coordinate,
            ]);
            if (distance < nearestDistance) {
              nearestTown = feature;
              nearestDistance = distance;
            }
          }
        });
        nearestDistance = vm.measure.formatLength(nearestDistance, 'km');
        let bearing;
        let position;
        if (nearestDistance === 0) {
          position = `0m of ${nearestTown.properties['name']}`;
        } else {
          bearing = vm.measure.getBearing(
            nearestTown.geometry.coordinates,
            coordinate,
          );
          position = `${nearestDistance} ${vm.measure.getDirection(
            bearing,
            16,
          )} of ${nearestTown.properties['name']}`;
        }
        successCallback(position);
      };
      var _getPosition = function (index) {
        if (index >= buffers.length) {
          successCallback(null);
          return;
        }
        const buffered = bbox(
          buffer(point(coordinate), buffers[index], 'kilometers'),
        );
        const townsiteLayerId = env.townsitePointsLayer;
        const url = getLayerUrl(townsiteLayerId, env);
        $.ajax({
          url: `${
            url
          }/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${
            townsiteLayerId
          }&outputFormat=json&bbox=${buffered[1]},${buffered[0]},${
            buffered[3]
          },${buffered[2]}`,
          dataType: 'json',
          success(response) {
            processPositionResponse(response, index);
          },
          error(xhr, status, message) {
            let recoveredResponse = null;
            if (xhr) {
              recoveredResponse =
                parsePositionResponse(xhr.responseJSON) ||
                parsePositionResponse(xhr.responseText);
            }
            if (!recoveredResponse) {
              recoveredResponse = parsePositionResponse(message);
            }

            if (
              recoveredResponse &&
              (recoveredResponse.type === 'FeatureCollection' ||
                Array.isArray(recoveredResponse.features) ||
                recoveredResponse.totalFeatures !== undefined)
            ) {
              processPositionResponse(recoveredResponse, index);
              return;
            }
            const errorStatus = xhr ? xhr.status : 'error';
            const errorText = xhr ? xhr.responseText || message : message;
            failedCallback(`${errorStatus} : ${errorText}`);
          },
          xhrFields: {
            withCredentials: true,
          },
        });
      };
      _getPosition(0);
    },
  },
};
</script>

<style>
.ol-custom-overviewmap,
.ol-custom-overviewmap.ol-uncollapsible {
  position: absolute;
  width: fit-content;
  bottom: 0;
  right: 0;
  top: auto;
  left: auto;
  margin: 0;
}

.ol-custom-overviewmap:not(.ol-collapsed) {
  border: 1px solid black;
}

.ol-custom-overviewmap .ol-overviewmap-map {
  border: none;
  width: 300px;
  height: 150px;
}

.ol-custom-overviewmap .ol-overviewmap-box {
  border: 2px solid red;
}

.ol-custom-overviewmap > button {
  position: absolute;
  top: 1px;
  right: 1px;
  bottom: auto;
  left: auto;
  padding: 4px 8px 4px 8px;
  margin: 1px;
  border-radius: 4px;
  font-size: 18px;
  font-weight: bold;
  line-height: 1;
}

.ol-custom-overviewmap.ol-collapsed .ol-overviewmap-map {
  display: none;
}

.ol-custom-overviewmap.ol-collapsed {
  width: fit-content;
}

.ol-custom-overviewmap.ol-collapsed > button {
  position: static;
}

.ol-full-screen {
  position: absolute;
  top: 0.5em;
  right: 0.5em;
}

.ol-full-screen button {
  color: white;
  background-color: rgba(0, 60, 136, 0.5);
  border-radius: 4px;
  font-size: 18px;
  font-weight: bold;
}
</style>
