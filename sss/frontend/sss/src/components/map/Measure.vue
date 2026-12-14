<template>
  <div id="map-measure-tooltips"></div>
</template>

<script>
import { mapState } from 'pinia';

import Collection from 'ol/Collection';
import Overlay from 'ol/Overlay';

import Point from 'ol/geom/Point';
import MultiPoint from 'ol/geom/MultiPoint';
import Polygon from 'ol/geom/Polygon';
import LineString from 'ol/geom/LineString';
import MultiLineString from 'ol/geom/MultiLineString';
import MultiPolygon from 'ol/geom/MultiPolygon';
import GeometryCollection from 'ol/geom/GeometryCollection';

import Style from 'ol/style/Style';
import Fill from 'ol/style/Fill';
import Stroke from 'ol/style/Stroke';
import Circle from 'ol/style/Circle';

import Draw from 'ol/interaction/Draw';
import Snap from 'ol/interaction/Snap';
import Translate from 'ol/interaction/Translate';
import Modify from 'ol/interaction/Modify';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';

import { getDistance, getArea } from 'ol/sphere';

import { transform } from 'ol/proj';

import { unByKey } from 'ol/Observable.js';

const DEGREES_TO_RADIANS = Math.PI / 180;
const RADIANS_TO_DEGREES = 180 / Math.PI;

const DIRECTIONS = {
  4: [360 / 4, Math.floor((360 / 8) * 100) / 100, ['N', 'E', 'S', 'W']],
  8: [
    360 / 8,
    Math.floor((360 / 16) * 100) / 100,
    ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  ],
  16: [
    360 / 16,
    Math.floor((360 / 32) * 100) / 100,
    [
      'N',
      'NNE',
      'NE',
      'ENE',
      'E',
      'ESE',
      'SE',
      'SSE',
      'S',
      'SSW',
      'SW',
      'WSW',
      'W',
      'WNW',
      'NW',
      'NNW',
    ],
  ],
  32: [
    360 / 32,
    Math.floor((360 / 64) * 100) / 100,
    [
      'N',
      'NbE',
      'NNE',
      'NEbN',
      'NE',
      'NEbE',
      'ENE',
      'EbN',
      'E',
      'EbS',
      'ESE',
      'SEbE',
      'SE',
      'SEbS',
      'SSE',
      'SbE',
      'S',
      'SbW',
      'SSW',
      'SWbS',
      'SW',
      'SWbW',
      'WSW',
      'WbS',
      'W',
      'WbN',
      'WNW',
      'NWbW',
      'NW',
      'NWbN',
      'NNW',
      'NbW',
    ],
  ],
};

import { useActiveStore } from '@/stores/active';
import { useSettingsStore } from '@/stores/settings';
import { useAnnotationsStore } from '@/stores/annotations';
import { useLoadingStore } from '@/stores/loading';
import { useMapStore } from '@/stores/map';
import { useMeasureStore } from '@/stores/measure';

/**
 * @typedef {Draw & {
 *   events?: Record<string, boolean>
 * }} CustomDraw
 */

/**
 * @param {import('ol/Observable.js').default} interaction
 * @param {string} eventName
 * @param {(event: any) => void} listener
 */
function onCustomEvent(interaction, eventName, listener) {
  const { on } = interaction;

  /** @type {(type: string, listener: (event: any) => void) => unknown} */
  const customOn = /** @type {any} */ (on);

  customOn.call(interaction, eventName, listener);
}

export default {
  data() {
    return {
      measureStatus: null,
      measureInitialised: false,
      featuresChangedListener: null,
      addFeatureGeometryListener: null,
      deleteFeatureGeometryListener: null,
      deleteFeatureAllGeometriesListener: null,
      measureLayers: [],
      features: null,
      drawingFeature: null,
      clearFeatureMeasurementFunction: null,
      remeasureFeatureFunction: null,
      featureChangedFunction: null,
      changeOpacityHandlerFunction: null,
      geometryChangeHandler: null,
      overlay: null,
      style: null,
      source: null,
    };
  },
  // parts of the template to be computed live
  computed: {
    ...mapState(useSettingsStore, {
      areaUnit: (store) => store.settings.areaUnit,
      lengthUnit: (store) => store.settings.lengthUnit,
      measureFeature: (store) => store.settings.measureFeature,
    }),
    loading() {
      return useLoadingStore();
    },
    map() {
      return useMapStore().component;
    },
    active() {
      return useActiveStore().component;
    },
    annotationsReady() {
      return useAnnotationsStore().ready;
    },
    annotations() {
      return useAnnotationsStore()?.component;
    },
    measureReady() {
      return Boolean(this.map && this.annotations);
    },
    measureType() {
      if (!this.annotationsReady) {
        return '';
      }
      if (
        ['MeasureLength', 'MeasureArea', 'MeasureBearing'].includes(
          this.annotations.tool.name,
        )
      ) {
        return this.annotations.tool.name;
      } else {
        return '';
      }
    },
    showClear() {
      return this.measureType !== '' && this.features.getLength();
    },
  },
  watch: {
    measureReady: {
      immediate: true,
      handler(ready) {
        if (ready && !this.measureInitialised) {
          this.initialiseMeasure();
        }
      },
    },
    lengthUnit() {
      const vm = this;
      this.features.forEach((feature) => {
        vm.measuring(feature, null, true, false, false, 'changeUnit', true);
      });

      $.each(vm.measureLayers, (index, layer) => {
        layer[1].forEach((feature) => {
          const tool = vm.annotations.getTool(feature.get('toolName'));
          if (tool.measureLength) {
            vm.measuring(
              feature,
              tool ? tool.getMeasureGeometry : null,
              true,
              false,
              false,
              'changeUnit',
            );
          }
        });
      });
    },
    areaUnit() {
      const vm = this;
      this.features.forEach((feature) => {
        vm.measuring(feature, null, false, true, false, 'changeUnit', true);
      });

      $.each(vm.measureLayers, (index, layer) => {
        layer[1].forEach((feature) => {
          const tool = vm.annotations.getTool(feature.get('toolName'));
          if (tool.measureArea) {
            vm.measuring(
              feature,
              tool ? tool.getMeasureGeometry : null,
              false,
              true,
              false,
              'changeUnit',
            );
          }
        });
      });
    },
    measureFeature(newValue) {
      const vm = this;
      $.each(this.measureLayers, (index, layer) => {
        const mapLayer = vm.map.getMapLayer(layer[0]);
        if (mapLayer && !vm.active.isHidden(mapLayer)) {
          vm.enableLayerMeasurement(layer, newValue);
        }
      });
    },
    // TODO: Verify geometryChangeHandler cleanup when switching
    // measurement tools during functional testing.
    measureType(newVal, oldVal) {
      if (newVal === '') {
        //switchoff
        if (this.overlay) {
          this.overlay.setMap(null);
        }
        if (this.drawingFeature) {
          this.removeTooltip(this.drawingFeature);
          this.drawingFeature = null;
        }
        //hidden measuretips
        this.showTooltip(this.features, false);
      } else if (oldVal === '') {
        //switchon
        this.overlay.setMap(this.map.olMap);
        this.showTooltip(this.features, true);
      } else {
        //switch measure type
        if (this.drawingFeature) {
          this.removeTooltip(this.drawingFeature);
          this.drawingFeature = null;
        }
      }
    },
  },
  mounted() {
    const vm = this;
    this.measureStatus = vm.loading.register(
      'measure',
      'Measurement Component',
    );

    this.measureStatus.phaseBegin('initialize', 30, 'Initialize');

    //initialize the overlay and interactions
    this.features = new Collection();
    this.features.on('remove', (event) => {
      if (event.element['tooltipElement']) {
        //console.log("Remove measured tooltip")
        vm.removeTooltip(event.element);
      }
    });
    this.style = new Style({
      fill: new Fill({
        color: 'rgba(0,0,0, 0.25)',
      }),
      stroke: new Stroke({
        color: 'rgba(0, 0, 0, 0.5)',
        lineDash: [10, 10],
        width: 2,
      }),
      image: new Circle({
        radius: 5,
        fill: new Fill({
          color: 'rgb(0, 153, 255)',
        }),
      }),
    });
    this.source = new VectorSource({
      features: this.features,
    });
    this.overlay = new VectorLayer({
      source: this.source,
      style: this.style,
    });

    this.measureStatus.phaseEnd('initialize');

    this.measureStatus.phaseBegin(
      'gk-init',
      30,
      "Listen 'gk-init' event",
      true,
      true,
    );
    useMeasureStore().setComponent(vm);
  },
  // methods callable from inside the template
  methods: {
    initialiseMeasure() {
      this.initialiseMeasureTools();
      this.initialiseMeasureMapEvents();
      this.measureInitialised = true;
    },
    initialiseMeasureTools() {
      const vm = this;
      const measureSnap = new Snap({
        features: vm.annotations.features,
      });

      const measureLengthInter = new Draw({
        source: vm.source,
        type: 'LineString',
        style: vm.style,
      });

      const cleanupDrawing = () => {
        console.log('cleanupDrawing called');

        if (vm.geometryChangeHandler) {
          unByKey(vm.geometryChangeHandler);
          vm.geometryChangeHandler = null;
        }

        vm.drawingFeature = null;
      };

      const drawendHandler = (ev) => {
        vm.endMeasure(ev.feature);
        cleanupDrawing();
      };

      measureLengthInter.on(
        'drawstart',
        vm.startMeasureFunc(true, false, false),
      );
      measureLengthInter.on('drawend', drawendHandler);
      measureLengthInter.on('drawabort', cleanupDrawing);

      const measureLength = {
        name: 'MeasureLength',
        keepSelection: true,
        interactions: [
          //vm.map.dragPanInter,
          //vm.map.doubleClickZoomInter,
          //vm.map.keyboardPanInter,
          //vm.map.keyboardZoomInter,
          measureLengthInter,
          measureSnap,
        ],
      };
      vm.annotations.tools.push(measureLength);

      const measureBearingInter = new Draw({
        source: vm.source,
        type: 'LineString',
        style: vm.style,
        freehand: false,
        maxPoints: 2,
        minPoints: 2,
      });

      measureBearingInter.on(
        'drawstart',
        vm.startMeasureFunc(false, false, true),
      );
      measureBearingInter.on('drawend', drawendHandler);
      measureBearingInter.on('drawabort', cleanupDrawing);

      const measureBearing = {
        name: 'MeasureBearing',
        keepSelection: true,
        interactions: [
          //vm.map.dragPanInter,
          //vm.map.doubleClickZoomInter,
          //vm.map.keyboardPanInter,
          //vm.map.keyboardZoomInter,
          measureBearingInter,
          measureSnap,
        ],
      };
      vm.annotations.tools.push(measureBearing);

      const measureAreaInter = new Draw({
        source: vm.source,
        type: 'Polygon',
        style: vm.style,
      });
      measureAreaInter.on('drawstart', vm.startMeasureFunc(true, true, false));
      measureAreaInter.on('drawend', drawendHandler);
      measureAreaInter.on('drawabort', cleanupDrawing);

      const measureArea = {
        name: 'MeasureArea',
        keepSelection: true,
        interactions: [
          //vm.map.dragPanInter,
          //vm.map.doubleClickZoomInter,
          //vm.map.keyboardPanInter,
          //vm.map.keyboardZoomInter,
          measureAreaInter,
          measureSnap,
        ],
      };

      //add measure tooltips when adding annotation layer and measureFeature is true
      vm.changeOpacityHandlerFunction = function (ev) {
        if (!vm.measureFeature) {
          return;
        }
        if (ev.target.get(ev.key) === 0) {
          vm.enableLayerMeasurement(ev.target.get('id'), false);
        } else if (ev.oldValue === 0) {
          vm.enableLayerMeasurement(ev.target.get('id'), true);
        }
      };
      vm.featureChangedFunction = function (feature) {
        const tool = vm.annotations.getTool(feature.get('toolName'));
        if (!tool) {
          return;
        }
        if (!(tool.measureLength || tool.measureArea || tool.measureBearing)) {
          return;
        }
        feature.unset('measurement', true);
        if (feature.tooltip) {
          if (vm.measureFeature) {
            vm.measuring(
              feature,
              tool.getMeasureGeometry,
              tool.measureLength,
              tool.measureArea,
              false,
              'show',
            );
            //console.log("Recalculated")
          } else {
            feature.unset('measurement', true);
            //console.log("Remove tooltip because feature is changed")
          }
        }
      };

      vm.annotations.tools.push(measureArea);
      vm.featuresChangedListener = function (ev) {
        ev.features.forEach((feature) => {
          vm.featureChangedFunction(feature);
        });
      };
      // TODO: Unused. Why?
      // var featureChangedListener = function (ev) {
      //   vm.featureChangedFunction(ev.feature);
      // };
      vm.addFeatureGeometryListener = function (ev) {
        let tool = ev.feature.get('toolName');
        tool = tool ? vm.annotations.getTool(tool) : null;
        if (!tool) {
          return;
        }
        if (!(tool.measureLength || tool.measureArea || tool.measureBearing)) {
          return;
        }

        vm.createTooltip(
          ev.feature,
          tool.getMeasureGeometry,
          tool.measureLength,
          tool.measureArea,
          false,
          vm.measureFeature,
          ev.indexes,
        );
        vm.measuring(
          ev.feature,
          tool.getMeasureGeometry,
          tool.measureLength,
          tool.measureArea,
          false,
          vm.measureFeature ? 'show' : 'measure',
          vm.measureFeature,
          ev.indexes,
        );
      };
      vm.deleteFeatureGeometryListener = function (ev) {
        let tool = ev.feature.get('toolName');
        tool = tool ? vm.annotations.getTool(tool) : null;
        if (!tool) {
          return;
        }
        if (!(tool.measureLength || tool.measureArea || tool.measureBearing)) {
          return;
        }

        vm.removeTooltip(ev.feature, true, ev.indexes);
        vm.removeMeasurementObject(
          ev.feature,
          'measurement',
          ev.indexes,
          null,
          true,
        );
      };
      vm.deleteFeatureAllGeometriesListener = function (ev) {
        let tool = ev.feature.get('toolName');
        tool = tool ? vm.annotations.getTool(tool) : null;
        if (!tool) {
          return;
        }
        if (!(tool.measureLength || tool.measureArea || tool.measureBearing)) {
          return;
        }

        vm.removeTooltip(ev.feature, true);
        ev.feature.unset('measurement', true);
      };
    },
    initialiseMeasureMapEvents() {
      const vm = this;

      vm.measureStatus.phaseEnd('gk-init');

      vm.measureStatus.phaseBegin(
        'attach_event_to_olMap',
        10,
        'Attach event to olMap',
      );
      //add measure tooltips when adding annotation layer and measureFeature is true
      vm.map.olMap.on('addLayer', (ev) => {
        const layer = vm.measureLayers.find((l) => {
          return l[0] === ev.mapLayer.get('id');
        });
        if (layer) {
          if (vm.measureFeature) {
            vm.enableLayerMeasurement(layer, true);
          }
          ev.mapLayer._change_opacity =
            ev.mapLayer._change_opacity ||
            ev.mapLayer.on('change:opacity', vm.changeOpacityHandlerFunction);
        }
      });

      //remove measure tooltips when removing annotation layer
      vm.map.olMap.on('removeLayer', (ev) => {
        const layer = vm.measureLayers.find((l) => {
          return l[0] === ev.mapLayer.get('id');
        });
        if (layer) {
          if (ev.mapLayer._change_opacity) {
            ev.mapLayer.unByKey(ev.mapLayer._change_opacity);
            delete ev.mapLayer._change_opacity;
          }
          if (vm.measureFeature) {
            vm.enableLayerMeasurement(layer, false);
          }
        }
      });
      vm.measureStatus.phaseEnd('attach_event_to_olMap');

      vm.measureStatus.phaseBegin(
        'gk-postinit',
        20,
        "Listen 'gk-postinit' event",
        true,
        true,
      );
    },
    initialiseInteractionEvents() {
      const vm = this;
      const processedInteractions = new Set();

      for (const tool of vm.annotations.tools) {
        for (const interaction of tool.interactions) {
          if (processedInteractions.has(interaction)) {
            continue;
          }

          const customInteraction = /** @type {CustomDraw} */ (interaction);

          if (interaction instanceof Modify) {
            onCustomEvent(
              interaction,
              'featuresmodified',
              vm.featuresChangedListener,
            );
          } else if (interaction instanceof Translate) {
            interaction.on('translateend', vm.featuresChangedListener);
          } else if (
            interaction instanceof Draw &&
            customInteraction.events?.addfeaturegeometry
          ) {
            onCustomEvent(
              interaction,
              'addfeaturegeometry',
              vm.addFeatureGeometryListener,
            );
          }

          if (customInteraction.events?.deletefeaturegeometry) {
            onCustomEvent(
              interaction,
              'deletefeaturegeometry',
              vm.deleteFeatureGeometryListener,
            );
          }

          if (customInteraction.events?.deleteallgeometries) {
            onCustomEvent(
              interaction,
              'deleteallgeometries',
              vm.deleteFeatureAllGeometriesListener,
            );
          }

          processedInteractions.add(interaction);
        }
      }
      if (vm.measureFeature) {
        $.each(vm.measureLayers, (index, layer) => {
          if (vm.active.isHidden(vm.map.getMapLayer(layer[0])) === false) {
            vm.enableLayerMeasurement(layer, true);
          }
        });
      }
    },
    initialiseMeasureToolEvents() {},
    //layer can be layer id, layer object
    register(layer, features, filter) {
      this.measureLayers = this.measureLayers || [];
      this.measureLayers.push([
        layer['id'] || layer,
        features || null,
        filter || null,
        {},
      ]);
    },
    selectTool() {},
    toggleTool(enable, tool) {
      this.toggleMeasure(tool.toolid, enable);
    },
    isToolActivated() {
      return this.measureType !== '';
    },
    showAssistantButton() {
      return this.showClear;
    },
    clickAssistantButton() {
      this.clearMeasure();
    },
    //layer can be layerid, layer object, and memeber of this.measureLayers
    enableLayerMeasurement(layer, enable) {
      const resolvedLayer = Array.isArray(layer)
        ? layer
        : this.measureLayers.find((l) => l[0] === (layer.id || layer));

      if (!resolvedLayer) {
        return;
      }

      const [layerId, features, measureEnabled, listeners] = resolvedLayer;

      if (!enable) {
        if (listeners.featuresRemove) {
          unByKey(listeners.featuresRemove);
          delete listeners.featuresRemove;
        }

        if (listeners.featuresAdd) {
          unByKey(listeners.featuresAdd);
          delete listeners.featuresAdd;
        }

        this.showTooltip(features, false);
        return;
      }

      // Register feature removal listener.
      listeners.featuresRemove ||= features.on('remove', (ev) => {
        const feature = ev.element;

        if (feature.tooltip) {
          this.removeTooltip(feature);
        }
      });

      // Register feature addition listener.
      listeners.featuresAdd ||= features.on('add', (ev) => {
        if (!this.map.getMapLayer(layerId)) {
          return;
        }

        const feature = ev.element;

        if (!measureEnabled || resolvedLayer[2]) {
          const tool = this.annotations.getTool(feature.get('toolName'));

          if (!tool) {
            return;
          }

          if ((tool.measureLength || tool.measureArea) && this.measureFeature) {
            this.createTooltip(
              feature,
              tool.getMeasureGeometry,
              tool.measureLength,
              tool.measureArea,
            );

            this.measuring(
              feature,
              tool.getMeasureGeometry,
              tool.measureLength,
              tool.measureArea,
              false,
              'show',
            );
          }
        }
      });

      // Register opacity change listener.
      const mapLayer = this.map.getMapLayer(layerId);

      if (mapLayer && !mapLayer._change_opacity) {
        mapLayer._change_opacity = mapLayer.on(
          'change:opacity',
          this.changeOpacityHandlerFunction,
        );
      }

      // Initialise measurements for existing features.
      for (const feature of features.getArray()) {
        const tool = this.annotations.getTool(feature.get('toolName'));

        if (!tool || (!tool.measureLength && !tool.measureArea)) {
          continue;
        }

        if (feature.tooltip) {
          this.showTooltip(feature, true);

          if (feature.get('measurement')) {
            continue;
          }
        } else {
          this.createTooltip(
            feature,
            tool.getMeasureGeometry,
            tool.measureLength,
            tool.measureArea,
          );
        }

        this.measuring(
          feature,
          tool.getMeasureGeometry,
          tool.measureLength,
          tool.measureArea,
          false,
          'show',
        );
      }
    },
    clearFeatureMeasurement(feature) {
      const vm = this;
      vm.clearFeatureMeasurementFunction =
        vm.clearFeatureMeasurementFunction ||
        function (feat) {
          if (!feat) {
            return;
          }
          this.removeTooltip(feat, true);
          feat.unset('measurement', true);
        };
      if (feature instanceof Collection) {
        feature.forEach((feat) => {
          vm.clearFeatureMeasurementFunction(feat);
        });
      } else if (Array.isArray(feature)) {
        $.each(feature, (index, feat) => {
          vm.clearFeatureMeasurementFunction(feat);
        });
      } else {
        vm.clearFeatureMeasurementFunction(feature);
      }
    },
    remeasureFeature(feature) {
      const vm = this;
      vm.remeasureFeatureFunction =
        vm.remeasureFeatureFunction ||
        function (feat) {
          if (!feat) {
            return;
          }
          const tool = vm.annotations.getTool(feat.get('toolName'));
          if (!tool) {
            return;
          }
          if (!(
            tool.measureLength ||
            tool.measureArea ||
            tool.measureBearing
          )) {
            return;
          }

          this.removeTooltip(feat, true);
          feat.unset('measurement', true);

          vm.createTooltip(
            feat,
            tool.getMeasureGeometry,
            tool.measureLength,
            tool.measureArea,
          );
          vm.measuring(
            feat,
            tool.getMeasureGeometry,
            tool.measureLength,
            tool.measureArea,
            false,
            'show',
          );
        };
      if (feature instanceof Collection) {
        feature.forEach((feat) => {
          vm.remeasureFeatureFunction(feat);
        });
      } else if (Array.isArray(feature)) {
        $.each(feature, (index, feat) => {
          vm.remeasureFeatureFunction(feat);
        });
      } else {
        vm.remeasureFeatureFunction(feature);
      }
    },
    toggleMeasure(type, enable) {
      if (enable === true && this.measureType === type) {
        //already enabled
      } else if (enable === false && this.measureType !== type) {
        //already disabled
      } else if (this.measureType === type) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else {
        this.annotations.setTool(type);
      }
    },
    clearMeasure() {
      const vm = this;
      if (this.features) {
        this.features.clear();
      }
      if (this.drawingFeature) {
        this.removeTooltip(this.drawingFeature);
        this.drawingFeature = null;
      }
      if (this.measureType) {
        //readd the interact to remove the drawing features.
        $.each(this.annotations.tool.interactions, (index, interact) => {
          vm.map.olMap.removeInteraction(interact);
        });
        $.each(this.annotations.tool.interactions, (index, interact) => {
          vm.map.olMap.addInteraction(interact);
        });
      }
    },
    startMeasureFunc(measureLength, measureArea, measureBearing) {
      return (evt) => {
        const { feature } = evt;
        this.drawingFeature = feature;

        this.createTooltip(
          feature,
          null,
          measureLength,
          measureArea,
          measureBearing,
          true,
        );

        if (this.geometryChangeHandler) {
          unByKey(this.geometryChangeHandler);
          this.geometryChangeHandler = null;
        }

        this.geometryChangeHandler = feature.getGeometry().on('change', () => {
          this.measuring(
            feature,
            null,
            measureLength,
            measureArea,
            measureBearing,
            'drawing',
            true,
          );
        });
      };
    },
    measureGeometry(
      feature,
      geom,
      tooltipElement,
      tooltip,
      measurement,
      measureLength,
      measureArea,
      measureBearing,
      mode,
    ) {
      if (!tooltipElement) {
        return measurement;
      }

      if (geom instanceof LineString || geom instanceof Polygon) {
        const currentMeasurement = measurement || {};

        if (
          (geom instanceof LineString && (measureLength || measureBearing)) ||
          (geom instanceof Polygon && measureLength)
        ) {
          let length;

          if (!currentMeasurement.length || mode === 'drawing') {
            if (geom instanceof LineString) {
              length = this.getLength(geom.getCoordinates());
            } else {
              length = this.getLength(geom.getLinearRing(0).getCoordinates());
            }

            currentMeasurement.length = length;
          } else {
            ({ length } = currentMeasurement);
          }

          if (measureLength) {
            tooltipElement.find('.length').html(this.formatLength(length));
          }
        }

        if (measureArea && geom instanceof Polygon) {
          let area;

          if (!currentMeasurement.area || mode === 'drawing') {
            area = this.getArea(geom);
            currentMeasurement.area = area;
          } else {
            ({ area } = currentMeasurement);
          }

          tooltipElement.find('.area').html(this.formatArea(area));
        }

        if (measureBearing && geom instanceof LineString) {
          let bearing;

          if (!currentMeasurement.bearing || mode === 'drawing') {
            const coordinates = geom.getCoordinates();

            bearing = `${
              Math.round(
                this.getBearing(coordinates[0], coordinates.at(-1)) * 100,
              ) / 100
            }&deg;`;

            bearing = `<span style='color:red;font-weight:bold'>${
              bearing
            }\n${this.formatLength(
              currentMeasurement.length,
              'nm',
            )}</span>\n${this.formatLength(currentMeasurement.length, 'km')}`;

            currentMeasurement.bearing = bearing;
          } else {
            ({ bearing } = currentMeasurement);
          }

          tooltipElement.find('.bearing').html(bearing);
        }

        if (mode === 'drawing' || mode === 'show' || mode === 'measure') {
          let tooltipCoord = null;

          if (geom instanceof Polygon) {
            tooltipCoord = geom.getInteriorPoint().getCoordinates();
          } else if (geom instanceof LineString) {
            tooltipCoord = measureBearing
              ? geom.getCoordinateAt(0.5)
              : geom.getLastCoordinate();
          }

          tooltip.setPosition(tooltipCoord);
        }

        if (mode === 'show') {
          tooltipElement.get(0).className = 'tooltip-measure tooltip-measured';
          tooltip.setOffset([0, -7]);
        } else if (mode === 'measure') {
          tooltipElement.get(0).className = 'tooltip-measure tooltip-measured';

          if (tooltip.getMap()) {
            this.map.olMap.removeOverlay(tooltip);
          }
        }

        return currentMeasurement;
      }

      // Handle recursive geometry collections.
      let geometries;

      if (geom instanceof MultiPolygon && (measureLength || measureArea)) {
        geometries = geom.getPolygons();
      } else if (
        geom instanceof MultiLineString &&
        (measureLength || measureBearing)
      ) {
        geometries = geom.getLineStrings();
      } else if (
        geom instanceof GeometryCollection &&
        (measureLength || measureBearing || measureArea)
      ) {
        geometries = geom.getGeometriesArray();
      } else {
        return measurement;
      }

      const currentMeasurement = measurement || [];

      geometries.forEach((geometry, index) => {
        const previousMeasurement =
          index >= currentMeasurement.length ? null : currentMeasurement[index];

        const result = this.measureGeometry(
          feature,
          geometry,
          tooltipElement[index],
          tooltip[index],
          previousMeasurement,
          measureLength,
          measureArea,
          measureBearing,
          mode,
        );

        if (index >= currentMeasurement.length) {
          currentMeasurement.push(result);
        } else {
          currentMeasurement[index] = result;
        }
      });

      return currentMeasurement;
    },
    measuring(
      feature,
      getMeasureGeometry,
      measureLength,
      measureArea,
      measureBearing,
      mode,
      measureFeature,
      indexes,
    ) {
      const shouldMeasureFeature =
        (measureFeature ?? this.measureFeature) &&
        (measureLength || measureArea || measureBearing);
      if (
        indexes &&
        feature.get('measurement') !== undefined &&
        feature.get('measurement') !== null
      ) {
        const geom = this.annotations.getSelectedGeometry(feature, indexes);
        let measurement = this.getMeasurementObject(
          feature.get('measurement'),
          indexes,
          true,
          indexes.length - 2,
        );
        measurement.splice(
          indexes.at(-1),
          0,
          geom instanceof GeometryCollection ||
            geom instanceof MultiPoint ||
            geom instanceof MultiLineString ||
            geom instanceof MultiPolygon
            ? []
            : geom instanceof Point
              ? null
              : {},
        );
        measurement = measurement[indexes.at(-1)];
        this.measureGeometry(
          feature,
          geom,
          this.getMeasurementObject(feature.tooltipElement, indexes),
          this.getMeasurementObject(feature.tooltip, indexes),
          measurement,
          measureLength,
          measureArea,
          measureBearing,
          mode,
        );
      } else if (
        shouldMeasureFeature ||
        (feature.get('measurement') !== undefined &&
          feature.get('measurement') !== null)
      ) {
        const measurement = this.measureGeometry(
          feature,
          getMeasureGeometry
            ? getMeasureGeometry.call(feature)
            : feature.getGeometry(),
          feature.tooltipElement,
          feature.tooltip,
          feature.get('measurement'),
          measureLength,
          measureArea,
          measureBearing,
          mode,
        );
        if (measurement && measurement !== feature.get('measurement')) {
          feature.set('measurement', measurement, true);
        }
      }
    },
    endMeasure(feature) {
      this.endMeasureTooltip(feature.tooltipElement, feature.tooltip);
    },

    endMeasureTooltip(tooltipElement, tooltip) {
      if (!tooltipElement) {
        return;
      }

      if (Array.isArray(tooltipElement)) {
        tooltipElement.forEach((element, index) => {
          this.endMeasureTooltip(element, tooltip[index]);
        });
        return;
      }

      tooltipElement.get(0).className = 'tooltip-measure tooltip-measured';
      tooltip.setOffset([0, -7]);
    },
    showTooltipOverlay(tooltip, show) {
      if (!tooltip) {
        return true;
      }

      if (Array.isArray(tooltip)) {
        for (const item of tooltip) {
          if (this.showTooltipOverlay(item, show) === false) {
            return false;
          }
        }

        return true;
      }

      if (show) {
        if (tooltip.getMap()) {
          return false;
        }

        this.map.olMap.addOverlay(tooltip);
        tooltip.setOffset([0, -7]);
        return true;
      }

      if (tooltip.getMap()) {
        this.map.olMap.removeOverlay(tooltip);
        return true;
      }

      return false;
    },
    showTooltip(feature, show) {
      if (feature instanceof Collection || Array.isArray(feature)) {
        const features =
          feature instanceof Collection ? feature.getArray() : feature;

        features.forEach((item) => {
          this.showTooltipOverlay(item.tooltip, show);
        });

        return;
      }

      this.showTooltipOverlay(feature.tooltip, show);
    },
    getMeasurementObject(obj, indexes, createIfEmpty, end) {
      if (obj === null || obj === undefined) {
        return null;
      }

      const lastIndex = end ?? indexes.length - 1;

      let current = obj;

      for (let i = 0; i <= lastIndex; i++) {
        const index = indexes[i];

        if (!current[index] && createIfEmpty) {
          current[index] = [];
        }

        current = current[index];
      }

      return current;
    },
    removeMeasurementObject(
      feature,
      property,
      indexes,
      removeFunc,
      isProperty,
    ) {
      let measurementObj = this.getMeasurementObject(
        isProperty ? feature.get(property) : feature[property],
        indexes,
        false,
        indexes.length - 2,
      );
      if (measurementObj) {
        if (measurementObj[indexes.at(-1)] && removeFunc) {
          removeFunc(measurementObj[indexes.at(-1)]);
        }
        //try to remove the empty array if the remove object is the only member
        measurementObj.splice(indexes.at(-1), 1);
        for (
          let i = indexes.length - 3;
          i >= -1 && measurementObj.length === 0;
          i--
        ) {
          measurementObj = this.getMeasurementObject(
            isProperty ? feature.get(property) : feature[property],
            indexes,
            false,
            i,
          );
          measurementObj.splice(indexes[i + 1], 1);
        }
        if (isProperty) {
          if (feature.get(property) && feature.get(property).length === 0) {
            feature.unset(property, true);
          }
        } else {
          if (feature[property] && feature[property].length === 0) {
            delete feature[property];
          }
        }
      }
    },
    createTooltipElement(geom, measureLength, measureArea, measureBearing) {
      if (geom instanceof Point) {
        return null;
      }

      if (
        (geom instanceof LineString && (measureLength || measureBearing)) ||
        (geom instanceof Polygon && (measureLength || measureArea))
      ) {
        const measureTooltipElement = $('<div></div>');

        if (measureLength) {
          measureTooltipElement.append("<div class='length'></div>");
        }

        if (measureArea && geom instanceof Polygon) {
          measureTooltipElement.append("<div class='area'></div>");
        }

        if (measureBearing && geom instanceof LineString) {
          measureTooltipElement.append(
            "<div class='bearing' style='white-space:pre;'></div>",
          );
        }

        measureTooltipElement.addClass('tooltip-measure tooltip-measuring');
        $('#map-measure-tooltips').append(measureTooltipElement);

        return measureTooltipElement;
      }

      if (
        geom instanceof MultiLineString &&
        (measureLength || measureBearing)
      ) {
        return geom
          .getLineStrings()
          .map((g) =>
            this.createTooltipElement(
              g,
              measureLength,
              measureArea,
              measureBearing,
            ),
          );
      }

      if (geom instanceof MultiPolygon && (measureLength || measureArea)) {
        return geom
          .getPolygons()
          .map((g) =>
            this.createTooltipElement(
              g,
              measureLength,
              measureArea,
              measureBearing,
            ),
          );
      }

      if (
        geom instanceof GeometryCollection &&
        (measureLength || measureArea || measureBearing)
      ) {
        return geom
          .getGeometriesArray()
          .map((g) =>
            this.createTooltipElement(
              g,
              measureLength,
              measureArea,
              measureBearing,
            ),
          );
      }

      return null;
    },
    createTooltipOverlay(tooltipElement) {
      if (!tooltipElement) {
        return null;
      }

      if (Array.isArray(tooltipElement)) {
        return tooltipElement.map((element) =>
          this.createTooltipOverlay(element),
        );
      }

      const measureTooltip = new Overlay({
        element: tooltipElement.get(0),
        offset: [0, -15],
        stopEvent: false,
        positioning: 'bottom-center',
      });

      this.map.olMap.addOverlay(measureTooltip);

      return measureTooltip;
    },
    createTooltip(
      feature,
      getMeasureGeometry,
      measureLength,
      measureArea,
      measureBearing,
      measureFeature,
      indexes,
    ) {
      const shouldMeasureFeature =
        (measureFeature ?? this.measureFeature) &&
        (measureLength || measureArea || measureBearing);

      let tooltipElement = null;

      if (
        feature.tooltipElement === null ||
        feature.tooltipElement === undefined
      ) {
        if (shouldMeasureFeature) {
          tooltipElement = this.createTooltipElement(
            getMeasureGeometry
              ? getMeasureGeometry.call(feature)
              : feature.getGeometry(),
            measureLength,
            measureArea,
            measureBearing,
          );

          if (
            tooltipElement &&
            (!Array.isArray(tooltipElement) || tooltipElement.length > 0)
          ) {
            feature.tooltipElement = tooltipElement;
          }
        }
      } else if (Array.isArray(indexes)) {
        const elements = this.getMeasurementObject(
          feature.tooltipElement,
          indexes,
          true,
          indexes.length - 2,
        );

        const geom = this.annotations.getSelectedGeometry(feature, indexes);
        const index = indexes.at(-1);

        elements.splice(
          index,
          0,
          this.createTooltipElement(
            geom,
            measureLength,
            measureArea,
            measureBearing,
          ),
        );

        tooltipElement = elements[index];
      } else {
        return;
      }

      if (feature.tooltip === null || feature.tooltip === undefined) {
        if (shouldMeasureFeature && feature.tooltipElement) {
          feature.tooltip = this.createTooltipOverlay(feature.tooltipElement);
        }
      } else if (Array.isArray(indexes)) {
        const tooltips = this.getMeasurementObject(
          feature.tooltip,
          indexes,
          true,
          indexes.length - 2,
        );

        tooltips.splice(
          indexes.at(-1),
          0,
          this.createTooltipOverlay(tooltipElement),
        );
      }
    },
    removeTooltipOverlay(tooltip) {
      if (!tooltip) {
        return;
      }

      if (Array.isArray(tooltip)) {
        tooltip.forEach((t) => this.removeTooltipOverlay(t));
        return;
      }

      if (tooltip.getMap()) {
        this.map.olMap.removeOverlay(tooltip);
      }
    },
    removeTooltipElementNode(tooltipElement) {
      if (!tooltipElement) {
        return;
      }

      if (Array.isArray(tooltipElement)) {
        tooltipElement.forEach((element) => {
          this.removeTooltipElementNode(element);
        });
        return;
      }

      tooltipElement.remove();
    },

    removeTooltip(feature, removeTooltipElement = true, indexes) {
      if (feature.tooltip) {
        if (indexes) {
          this.removeMeasurementObject(feature, 'tooltip', indexes, (tooltip) =>
            this.removeTooltipOverlay(tooltip),
          );
        } else {
          this.removeTooltipOverlay(feature.tooltip);
          delete feature.tooltip;
        }
      }

      if (removeTooltipElement && feature.tooltipElement) {
        if (indexes) {
          this.removeMeasurementObject(
            feature,
            'tooltipElement',
            indexes,
            (element) => this.removeTooltipElementNode(element),
          );
        } else {
          this.removeTooltipElementNode(feature.tooltipElement);
          delete feature.tooltipElement;
        }
      }
    },
    getArea(polygon) {
      const rings = Array.isArray(polygon)
        ? polygon
        : polygon.getLinearRings().map((ring) => ring.getCoordinates());

      const calculateArea = (coordinates) => {
        const ringPolygon = new Polygon([coordinates]);
        return Math.abs(getArea(ringPolygon));
      };

      return rings.reduce((area, coordinates, index) => {
        const ringArea = calculateArea(coordinates);
        return index === 0 ? area + ringArea : area - ringArea;
      }, 0);
    },
    getTotalArea(geom) {
      let area = 0;
      const vm = this;
      if (geom instanceof Polygon) {
        area = this.getArea(geom);
      } else if (geom instanceof MultiPolygon) {
        $.each(geom.getPolygons(), (index, p) => {
          area += vm.getArea(p);
        });
      } else if (geom instanceof GeometryCollection) {
        $.each(geom.getGeometriesArray(), (index, g) => {
          area += vm.getTotalArea(g);
        });
      }
      return area;
    },
    convertArea(area, unit = 'km2') {
      if (unit === 'ha') {
        return area / 10000;
      } else if (unit === 'km2') {
        return area / 1000000;
      } else {
        return area;
      }
    },
    getLength(coordinates) {
      let length = 0;
      const sourceProj = this.map.olMap.getView().getProjection();
      for (let i = 0, ii = coordinates.length - 1; i < ii; ++i) {
        const c1 = transform(coordinates[i], sourceProj, 'EPSG:4326');
        const c2 = transform(coordinates[i + 1], sourceProj, 'EPSG:4326');
        //   length += this.wgs84Sphere.haversineDistance(c1, c2)
        length += getDistance(c1, c2, 6378137);
      }
      return length;
    },
    getTotalLength(geom) {
      if (geom instanceof Polygon) {
        return this.getLength(geom.getLinearRing(0).getCoordinates());
      }

      if (geom instanceof LineString) {
        return this.getLength(geom.getCoordinates());
      }

      if (geom instanceof MultiPolygon) {
        return geom
          .getPolygons()
          .reduce(
            (total, polygon) =>
              total + this.getLength(polygon.getLinearRing(0).getCoordinates()),
            0,
          );
      }

      if (geom instanceof MultiLineString) {
        return geom
          .getLineStrings()
          .reduce(
            (total, line) => total + this.getLength(line.getCoordinates()),
            0,
          );
      }

      if (geom instanceof GeometryCollection) {
        return geom
          .getGeometriesArray()
          .reduce(
            (total, geometry) => total + this.getTotalLength(geometry),
            0,
          );
      }

      return 0;
    },
    convertLength(length, unit = 'm') {
      if (unit === 'nm') {
        return (length * 250) / (463 * 1000);
      } else if (unit === 'mile') {
        return (length * 15625) / (25146 * 1000);
      } else if (unit === 'km') {
        return length / 1000;
      } else {
        return length;
      }
    },
    getBearing(coordinates1, coordinates2) {
      const lon1 = DEGREES_TO_RADIANS * coordinates1[0];
      const lon2 = DEGREES_TO_RADIANS * coordinates2[0];
      const lat1 = DEGREES_TO_RADIANS * coordinates1[1];
      const lat2 = DEGREES_TO_RADIANS * coordinates2[1];
      const a = Math.sin(lon2 - lon1) * Math.cos(lat2);
      const b =
        Math.cos(lat1) * Math.sin(lat2) -
        Math.sin(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1);

      const bearing = RADIANS_TO_DEGREES * Math.atan2(a, b);
      return bearing >= 0 ? bearing : bearing + 360;
    },
    getDirection(bearing, mode = 16) {
      const key = DIRECTIONS[mode] ? mode : 16;

      const directionIndex =
        (Math.floor(bearing / DIRECTIONS[key][0]) +
          (Math.round((bearing % DIRECTIONS[key][0]) * 100) / 100 <=
          DIRECTIONS[key][1]
            ? 0
            : 1)) %
        key;
      return DIRECTIONS[key][2][directionIndex];
    },
    formatLength(length, unit = this.lengthUnit) {
      let suffix;
      let targetUnit = unit;

      if (unit === 'nm') {
        suffix = 'nm';
      } else if (unit === 'mile') {
        suffix = ' mile';
      } else if (length > 100) {
        targetUnit = 'km';
        suffix = 'km';
      } else {
        targetUnit = 'm';
        suffix = 'm';
      }

      const convertedLength = this.convertLength(length, targetUnit);

      const roundedLength =
        convertedLength < 10
          ? Math.round(convertedLength * 100) / 100
          : Math.round(convertedLength);

      return `${roundedLength}${suffix}`;
    },
    formatArea(area) {
      let unit;
      let suffix;

      if (this.areaUnit === 'ha') {
        unit = 'ha';
        suffix = 'ha';
      } else if (area > 10000) {
        unit = 'km2';
        suffix = 'km<sup>2</sup>';
      } else {
        unit = 'm2';
        suffix = 'm<sup>2</sup>';
      }

      const convertedArea = this.convertArea(area, unit);

      const roundedArea =
        convertedArea < 10
          ? Math.round(convertedArea * 100) / 100
          : Math.round(convertedArea);

      return `${roundedArea}${suffix}`;
    },
    featureChanged(feature) {
      const vm = this;
      if (feature instanceof Collection) {
        feature.forEach((feat) => {
          vm.featureChangedFunction(feat);
        });
      } else if (Array.isArray(feature)) {
        $.each(feature, (index, feat) => {
          vm.featureChangedFunction(feat);
        });
      } else {
        vm.featureChangedFunction(feature);
      }
    },
  },
};
</script>

<style>
#map-measure button {
  width: 48px;
  height: 48px;
  margin: 0;
}

#map-measure button {
  margin-bottom: 1px;
}

.feature-icon {
  width: 24px;
  height: 24px;
}
#map-measure {
  position: absolute;
  left: auto;
  right: 16px;
  bottom: auto;
  padding: 0;
}
#map-measure .selected {
  background-color: #2199e8;
}
</style>
