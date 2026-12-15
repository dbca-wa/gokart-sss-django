<template>
  <div v-cloak id="menu-tab-annotations" class="tabs-panel">
    <div class="row collapse">
      <div class="columns">
        <ul id="annotations-tabs" class="tabs">
          <li class="tabs-title is-active">
            <a class="label" aria-selected="true">Drawing Tools</a>
          </li>
        </ul>
      </div>
    </div>

    <div id="annotations-tab-panels" class="row collapse">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="annotations-tabs">
          <div v-cloak id="annotations-edit" class="tabs-panel is-active">
            <div id="annotations-fixed-part">
              <div class="tool-slice row collapse">
                <div class="small-12">
                  <div class="expanded button-group">
                    <!-- TODO: Old filter 
                    <a
                      v-for="t in annotationTools | filterIf 'showName' undefined"
                      class="button button-tool"
                      :class="{ selected: t.name == tool.name }"
                      @click="setTool(t)"
                      :title="t.label"
                      >{{{ icon(t) }}}</a
                    >
                    -->
                  </div>
                  <div class="row resetmargin">
                    <!-- TODO: Old filter 
                    <div
                      v-for="t in annotationTools | filterIf 'showName' true"
                      class="small-6"
                      :class="{ rightmargin: $index % 2 === 0 }"
                    >
                      <a
                        class="expanded secondary button"
                        :class="{ selected: t.name == tool.name }"
                        @click="setTool(t)"
                        :title="t.label"
                        >{{{ icon(t) }}} {{ t.label }}</a
                      >
                    </div>
                -->
                  </div>
                </div>
              </div>

              <div class="tool-slice row collapse">
                <div class="small-12">
                  <div class="expanded button-group hide">
                    <a class="button"
                      ><i class="fa fa-cut" aria-hidden="true"></i> Cut</a
                    >
                    <a class="button"
                      ><i class="fa fa-copy" aria-hidden="true"></i> Copy</a
                    >
                    <a class="button"
                      ><i class="fa fa-paste" aria-hidden="true"></i> Paste</a
                    >
                  </div>

                  <div class="expanded button-group">
                    <gk-drawinglogs ref="drawinglogs"></gk-drawinglogs>
                  </div>

                  <div class="expanded button-group">
                    <label
                      class="button"
                      for="uploadAnnotations"
                      :title="importSpatialFileTypeDesc"
                      ><i class="fa fa-upload"></i> Import Editing
                    </label>
                    <input
                      id="uploadAnnotations"
                      ref="annotationsfile"
                      type="file"
                      class="show-for-sr"
                      name="annotationsfile"
                      :accept="importSpatialFileTypes"
                      @change="importAnnotations()"
                    />
                    <a
                      class="button"
                      title="Export Editing as GeoJSON"
                      @click="downloadAnnotations('geojson')"
                      ><i class="fa fa-download" aria-hidden="true"></i> Export
                      Editing <br />(geojson)
                    </a>
                    <a
                      class="button"
                      title="Export Editing as GeoPackage"
                      @click="downloadAnnotations('gpkg')"
                      ><i class="fa fa-download" aria-hidden="true"></i> Export
                      Editing <br />(gpkg)</a
                    >
                  </div>
                </div>
              </div>

              <div
                v-show="shouldShowShapePicker"
                class="tool-slice row collapse"
              >
                <div class="small-2">
                  <label class="tool-label">Shape:</label>
                </div>
                <div class="small-10">
                  <div class="expanded button-group">
                    <template v-for="(s, index) in pointShapes" :key="index">
                      <a
                        :class="{ selected: shape && s[1] === shape }"
                        class="button pointshape"
                        @click="setProp('shape', s[1])"
                        ><img :src="s[0]"
                      /></a>
                    </template>
                  </div>
                  clippedOnly
                </div>
              </div>

              <div
                v-show="shouldShowSizePicker"
                class="tool-slice row collapse"
              >
                <div class="small-2">
                  <label class="tool-label">Size:<br />({{ size }})</label>
                </div>
                <div class="small-10">
                  <div class="expanded button-group">
                    <a
                      :class="{ selected: size == 1 }"
                      class="button"
                      @click="setProp('size', 1)"
                      ><img :src="thick1Svg"
                    /></a>
                    <a
                      :class="{ selected: size == 2 }"
                      class="button"
                      @click="setProp('size', 2)"
                      ><img :src="thick2Svg"
                    /></a>
                    <a
                      :class="{ selected: size == 4 }"
                      class="button"
                      @click="setProp('size', 4)"
                      ><img :src="thick4Svg"
                    /></a>
                  </div>
                </div>
              </div>

              <div
                v-show="shouldShowColourPicker"
                class="tool-slice row collapse"
              >
                <div class="small-2">
                  <label class="tool-label">Colour:</label>
                </div>
                <div class="small-10">
                  <div class="expanded button-group" @click="updateNote(false)">
                    <a
                      v-for="(c, index) in colours"
                      :key="index"
                      class="button"
                      :title="c[0]"
                      :class="{ selected: c[1] == colour }"
                      :style="{ backgroundColor: c[1] }"
                      @click="setProp('colour', c[1])"
                    ></a>
                  </div>
                </div>
              </div>

              <div
                v-show="shouldShowNoteEditor"
                class="tool-slice row collapse"
              >
                <div class="small-2">
                  <label class="tool-label">Note:</label>
                </div>
                <div class="small-10">
                  <select
                    name="select"
                    @change="
                      note.text = $event.target.value.split('<br>').join('\n')
                    "
                  >
                    <option value="">Text Templates</option>
                    <option
                      value="Sector: <br>Channel: <br>Commander: "
                      selected
                    >
                      Sector Details
                    </option>
                  </select>
                  <textarea
                    ref="notecontent"
                    v-model="note.text"
                    class="notecontent"
                    :style="{ backgroundImage: `url(${boxresizeSvg})` }"
                    @blur="updateNote(true)"
                    @keyup="updateNote(false)"
                    @click="updateNote(true)"
                    @mouseup="updateNote(false)"
                  ></textarea>
                </div>
              </div>
            </div>

            <div
              id="annotations-flexible-part"
              class="tool-slice row collapse scroller"
            >
              <div v-show="shouldShowNoteEditor" class="small-12 canvaspane">
                <canvas ref="textpreview"></canvas>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// TODO: This component requires a full variable scope check (const/let/var) and refactoring to ES6 syntax.
// It is currently using a mix of ES5 and ES6 syntax, which can lead to confusion and potential bugs.
import { markRaw } from 'vue';

import { mapState } from 'pinia';

import { debounce } from 'lodash-es';

import {
  importSpatialFileTypes,
  importSpatialFileTypeDesc,
} from '@/config/appData';
import { DPMM } from '@/config/appData';

import EventType from 'ol/events/EventType';

import Collection from 'ol/Collection';
import Feature from 'ol/Feature';

import Point from 'ol/geom/Point';
import MultiPoint from 'ol/geom/MultiPoint';
import Polygon from 'ol/geom/Polygon';
import LineString from 'ol/geom/LineString';
import MultiLineString from 'ol/geom/MultiLineString';
import MultiPolygon from 'ol/geom/MultiPolygon';
import GeometryCollection from 'ol/geom/GeometryCollection';

import { intersects } from 'ol/extent';

import Snap from 'ol/interaction/Snap';
import Draw from 'ol/interaction/Draw';
import Translate from 'ol/interaction/Translate';
import DragBox from 'ol/interaction/DragBox';
import Select from 'ol/interaction/Select';
import Interaction from 'ol/interaction/Interaction';
import Modify from 'ol/interaction/Modify';

import BaseEvent from 'ol/events/Event.js';

import Style from 'ol/style/Style';
import Icon from 'ol/style/Icon';
import Fill from 'ol/style/Fill';
import Stroke from 'ol/style/Stroke';
import Text from 'ol/style/Text';

import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';

import { squaredDistanceToSegment } from 'ol/coordinate';

import GeoJSON from 'ol/format/GeoJSON';

const geojson = new GeoJSON();

import {
  singleClick,
  mouseActionButton,
  mouseOnly,
  noModifierKeys,
  platformModifierKeyOnly,
} from 'ol/events/condition';

import {
  intersect,
  lineIntersect,
  booleanPointInPolygon,
  point,
  polygon,
  lineString,
} from '@turf/turf';

import { featureCollection } from '@turf/helpers';

import gkDrawinglogs from './DrawingLogs.vue';

const noteOffset = 0;
const notePadding = 10;

import thick1Svg from '@/assets/images/thick-1.svg';
import thick2Svg from '@/assets/images/thick-2.svg';
import thick4Svg from '@/assets/images/thick-4.svg';

import boxresizeSvg from '@/assets/images/boxresize.svg';

import iDSpriteSvg from '../../assets/images/iD-sprite.svg';

const symbols = import.meta.glob('../../assets/symbols/points/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

import { useLoadingStore } from '@/stores/loading';
import { useActiveStore } from '@/stores/active';
import { useAnnotationsStore } from '@/stores/annotations';
import { useMapStore } from '@/stores/map';
import { useExportStore } from '@/stores/export';
import { useMeasureStore } from '@/stores/measure';
import { useStateStore } from '@/stores/state';
import { useSearchStore } from '@/stores/search';
import { useCatalogueStore } from '@/stores/catalogue';
import { useLayoutStore } from '@/stores/layout.js';
import { useUserStore } from '@/stores/user.js';

const NOTE = {
  style: 'general',
  text: 'Sector: \nChannel: \nCommander: ',
  colour: '#000000',
};

const COLOURS = [
  ['red', '#cc0000'],
  ['orange', '#f57900'],
  ['yellow', '#edd400'],
  ['green', '#73d216'],
  ['blue', '#3465a4'],
  ['violet', '#75507b'],
  ['brown', '#8f5902'],
  ['grey', '#555753'],
  ['black', '#000000'],
];

const POINT_SHAPES = [
  // point image url, point title, [border colur,filling colour]
  [
    symbols['../../assets/symbols/points/circle.svg'],
    'Circle',
    [null, '#000000'],
  ],
  [
    symbols['../../assets/symbols/points/square.svg'],
    'Square',
    [null, '#000000'],
  ],
  [
    symbols['../../assets/symbols/points/triangle.svg'],
    'Triangle',
    [null, '#000000'],
  ],
  [symbols['../../assets/symbols/points/star.svg'], 'Star', [null, '#000000']],
  [symbols['../../assets/symbols/points/plus.svg'], 'Plus', [null, '#000000']],
  [
    symbols['../../assets/symbols/points/minus.svg'],
    'Minus',
    [null, '#000000'],
  ],
  [
    symbols['../../assets/symbols/points/Fire_Advice.svg'],
    'FireAdvice',
    ['#000000', '#000000'],
  ],
];

/**
 * @typedef {Interaction & {
 * events?: Record<string, boolean>
 * }} CustomInteraction
 */

/**
 * @typedef {Feature & {
 *   geometryRevision?: number
 * }} CustomFeature
 */

/**
 * @typedef {Draw & {
 *   events?: Record<string, boolean>,
 *   drawing?: boolean,
 *   setMulti?: (multi: boolean) => void
 * }} CustomDraw
 */

/**
 * @typedef {Select & {
 *   setMulti?: (multi: boolean) => void
 * }} CustomSelect
 */

/**
 * @typedef {DragBox & {
 *   setMulti?: (multi: boolean) => void
 * }} CustomDragBox
 */

/**
 * @typedef {Object} PrintStatus
 * @property {number} dpmm
 * @property {import('ol/interaction/Interaction').default[]} interactions
 * @property {string[]} controls
 * @property {number} jobs
 * @property {Object} oldLayout
 * @property {Object} layout
 * @property {Object} overviewMap
 * @property {Date | null} startTime
 * @property {Date | null} endTime
 */

export default {
  store: {
    whoami: 'whoami',
    hints: 'hints',
  },
  components: { gkDrawinglogs },
  setup() {
    return {
      thick1Svg,
      thick2Svg,
      thick4Svg,
      boxresizeSvg,
      iDSpriteSvg,
    };
  },
  data() {
    return {
      importSpatialFileTypes,
      importSpatialFileTypeDesc,
      ui: {},
      // TODO: Move the active annotation tool from Annotations.vue component
      // state into Pinia. Update hoverInfoSwitchable to derive its value
      // directly from store state instead of the registered component instance.
      tool: {},
      tools: [],
      annotationTools: [],
      features: markRaw(new Collection()),
      selectedFeatures: new Collection(),
      // array of layers that are selectable
      selectable: [],
      featureOverlay: {},
      annotationsfile: '',
      note: NOTE,
      notes: {},
      size: 2,
      colour: '#000000',
      colours: COLOURS,
      advanced: false,
      tints: {},
      pointShapes: POINT_SHAPES,
      shape: null,
      toolRevision: 1,
      currentToolValue: {},
      toolStatus: {},
      printStatus: /** @type {PrintStatus} */ ({
        oldLayout: {},
        layout: {},
        overviewMap: {},
        jobs: 0,
        dpmm: 0,
        interactions: [],
        controls: [],
        startTime: null,
        endTime: null,
      }),
      pointShapesMap: {},
      annotationStatus: null,
      debouncedRotateAll: null,
      cachedSelectedFeatures: {},
      featuresForSelection: null,
      listenerForSelection: null,
      sourceForSelection: null,
      isGeometryInPolygonFunction: null,
      styleForSelection: null,
      overlayForSelection: null,
      deleteSelectedFunction: null,
      selecting: false,
    };
  },
  computed: {
    ...mapState(useLayoutStore, [
      'screenHeight',
      'leftPanelHeadHeight',
      'hintsHeight',
    ]),
    ...mapState(useStateStore, [
      'activeMenu',
      'activeSubmenu',
      'drawingSequence',
      'annotations',
    ]),
    ...mapState(useUserStore, ['whoami']),
    mapReady() {
      return useMapStore().ready;
    },
    map() {
      return useMapStore().component;
    },
    catalogueReady() {
      return useCatalogueStore().ready;
    },
    catalogue() {
      return useCatalogueStore().component;
    },
    mapAndCatalogueReady() {
      return this.mapReady && this.catalogueReady;
    },
    exportComponent() {
      return useExportStore().component;
    },
    active() {
      return useActiveStore().component;
    },
    search() {
      return useSearchStore().component;
    },
    measure() {
      return useMeasureStore().component;
    },
    loading() {
      return useLoadingStore();
    },
    drawinglogs() {
      return this.$refs.drawinglogs;
    },
    state() {
      return useStateStore();
    },
    activeModule() {
      return useStateStore().activeModule;
    },
    selectedAnnotations() {
      return this.getSelectedFeatures('annotations');
    },
    featureEditing() {
      if (
        this.tool === this.ui.editStyle &&
        this.selectedAnnotations.getLength() > 0
      ) {
        return this.selectedAnnotations.item(0);
      } else {
        return null;
      }
    },
    shouldShowNoteEditor() {
      if (!this.tool || !this.tool.name) {
        return false;
      }
      // FIXME: replace this with a tool property
      return (
        this.tool === this.ui.defaultText ||
        (this.tool === this.ui.editStyle &&
          this.featureEditing &&
          this.getTool(this.featureEditing.get('toolName')) ===
            this.ui.defaultText)
      );
    },
    shouldShowShapePicker() {
      if (!this.tool || !this.tool.name) {
        return false;
      }
      // FIXME: replace this with a tool property
      return (
        this.tool === this.ui.defaultPoint ||
        (this.tool === this.ui.editStyle &&
          this.featureEditing &&
          this.getTool(this.featureEditing.get('toolName')) ===
            this.ui.defaultPoint)
      );
    },
    shouldShowSizePicker() {
      if (!this.tool || !this.tool.name) {
        return false;
      }
      // FIXME: replace this with a tool property
      return (
        this.tool === this.ui.defaultLine ||
        this.tool === this.ui.defaultPolygon ||
        (this.tool === this.ui.editStyle &&
          this.featureEditing &&
          [this.ui.defaultLine, this.ui.defaultPolygon].includes(
            this.getTool(this.featureEditing.get('toolName')),
          ))
      );
    },
    shouldShowColourPicker() {
      if (!this.tool || !this.tool.name) {
        return false;
      }
      // FIXME: replace this with a tool property
      return (
        this.tool === this.ui.defaultLine ||
        this.tool === this.ui.defaultPolygon ||
        this.tool === this.ui.defaultText ||
        this.tool === this.ui.defaultPoint ||
        (this.tool === this.ui.editStyle &&
          this.featureEditing &&
          [
            this.ui.defaultLine,
            this.ui.defaultPolygon,
            this.ui.defaultPoint,
            this.ui.defaultText,
          ].includes(this.getTool(this.featureEditing.get('toolName'))))
      );
    },
    currentTool: {
      get() {
        // TODO: Legacy code lazily initialized currentTool here:
        //
        // if (!t) {
        //   t = this.ui.defaultPan;
        //   this.currentToolValue[this.activeModule] = t;
        // }
        //
        // Vue computed getters should not mutate state. Verify whether
        // initialization is required once the application is runnable.

        const t =
          this.currentToolValue[this.activeModule] || this.ui.defaultPan;

        return this.toolRevision && t;
      },

      set(t) {
        this.toolRevision += 1;
        this.currentToolValue[this.activeModule] = t;
      },
    },
  },
  watch: {
    mapAndCatalogueReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseMapInteractions();
        }
      },
    },
    featureEditing(val) {
      if (val && val instanceof Feature && val.get) {
        if (val.get('note')) {
          //it is a text note
          this.note = val.get('note');
          this.drawNote(this.note);
          this.colour = this.note.colour || this.colour;
        } else if (val.get('shape')) {
          //it is a custom point
          this.shape = val.get('shape');
          this.colour = val.get('colour') || this.colour;
        } else {
          this.size = val.get('size') || this.size;
          this.colour = val.get('colour') || this.colour;
        }
      }
      this.adjustHeight();
    },
    tool() {
      this.adjustHeight();
    },
  },
  mounted() {
    const vm = this;

    this.annotationStatus = this.loading.register(
      'annotation',
      'Annotation Component',
    );

    const [firstShape] = vm.pointShapes;
    const [, selectedShape] = firstShape;
    vm.shape = selectedShape;

    $.each(this.pointShapes, (index, shape) => {
      const [, shapeName] = shape;
      vm.pointShapesMap[shapeName] = shape;
    });

    this.debouncedRotateAll = debounce(() => {
      $.each(vm.features.getArray(), (index, f) => {
        const tool = vm.getTool(f.get('toolName'));
        if (tool.perpendicular) {
          f.set(
            'rotation',
            vm.getPerpendicular(f.getGeometry().getCoordinates()),
          );
        }
      });
    }, 500);
  },
  methods: {
    adjustHeight() {
      if (this.activeModule === 'annotations') {
        $('#annotations-flexible-part').height(
          this.screenHeight -
            this.leftPanelHeadHeight -
            41 -
            $('#annotations-fixed-part').height() -
            this.hintsHeight,
        );
      }
    },
    getSelectedFeatures(menu, submenu) {
      const key = submenu ? `${menu}.${submenu}` : menu;
      let selectedFeatures = this.cachedSelectedFeatures?.[key];

      if (selectedFeatures) {
        return selectedFeatures;
      }

      const vm = this;

      selectedFeatures = new Collection();

      this.cachedSelectedFeatures = this.cachedSelectedFeatures || {};
      this.cachedSelectedFeatures[key] = selectedFeatures;

      // add/remove selected property
      selectedFeatures.on('add', (ev) => {
        if (vm.selectedFeatures === selectedFeatures) {
          vm.tintSelectedFeature(ev.element);
        }
      });
      selectedFeatures.on('remove', (ev) => {
        if (vm.selectedFeatures === selectedFeatures) {
          vm.tintUnselectedFeature(ev.element);
        }
      });
      return selectedFeatures;
    },
    restoreSelectedFeatures() {
      const selectedFeatures = this.getSelectedFeatures(
        this.activeMenu,
        this.activeSubmenu,
      );

      if (this.selectedFeatures === selectedFeatures) {
        return;
      }
      const vm = this;

      //untint the previous selected features
      this.selectedFeatures.forEach((feat) => {
        vm.tintUnselectedFeature(feat);
      });

      //tint the current selected features
      this.selectedFeatures = selectedFeatures;
      this.selectedFeatures.forEach((feat) => {
        vm.tintSelectedFeature(feat);
      });
    },
    importAnnotations() {
      const annotationsFileRef = this.$refs.annotationsfile;

      if (!(annotationsFileRef instanceof HTMLInputElement)) {
        throw new TypeError(
          'Expected annotationsFileRef to be an HTMLInputElement',
        );
      }

      if (!annotationsFileRef.files?.length) {
        return;
      }
      const vm = this;
      const [file] = annotationsFileRef.files;

      annotationsFileRef.value = '';
      this.exportComponent.importVector(file, (features, fileFormat) => {
        const ignoredFeatures = [];
        let f = null;
        if (fileFormat === 'gpx') {
          //gpx file
          for (let i = features.length - 1; i >= 0; i--) {
            const feature = features[i];
            const geometry = feature.getGeometry();
            if (geometry instanceof Point) {
              //feature.set('toolName','Spot Fire')
              ignoredFeatures.push(feature);
              features.splice(i, 1);
            } else if (geometry instanceof LineString) {
              vm.map.clearFeatureProperties(feature);
              const coordinates = geometry.getCoordinates();
              coordinates.push(coordinates[0]);
              feature.setGeometry(new Polygon([coordinates]));
              feature.set('toolName', 'Fire Boundary');
            } else if (geometry instanceof MultiLineString) {
              //convert each linstring in MultiLineString as a fire boundary
              vm.map.clearFeatureProperties(feature);
              features.splice(i, 1);
              const geom = geometry;
              let coordinates = null;
              $.each(geom.getLineStrings(), (index, linestring) => {
                f = feature.clone();
                coordinates = linestring.getCoordinates();
                coordinates.push(coordinates[0]);
                f.setGeometry(new Polygon([coordinates]));
                f.set('toolName', 'Fire Boundary');
                features.splice(i, 0, f);
              });
            } else {
              ignoredFeatures.push(feature);
              features.splice(i, 1);
            }
          }
        } else {
          //geo json file
          for (let i = features.length - 1; i >= 0; i--) {
            const feature = features[i];
            const geometry = feature.getGeometry();
            if (!vm.getTool(feature.get('toolName'))) {
              // external feature.
              if (geometry instanceof Point) {
                vm.map.clearFeatureProperties(feature);
                feature.set('toolName', 'Custom Point', true);
                feature.set('shape', vm.pointShapes[0][1], true);
                feature.set('colour', '#000000', true);
              } else if (geometry instanceof LineString) {
                vm.map.clearFeatureProperties(feature);
                feature.set('toolName', 'Custom Line', true);
                feature.set('size', 2, true);
                feature.set('colour', '#000000', true);
              } else if (geometry instanceof Polygon) {
                vm.map.clearFeatureProperties(feature);
                feature.set('toolName', 'Custom Area', true);
                feature.set('size', 2, true);
                feature.set('colour', '#000000', true);
              } else if (
                geometry instanceof MultiPoint ||
                geometry instanceof MultiLineString ||
                geometry instanceof MultiPolygon ||
                geometry instanceof GeometryCollection
              ) {
                //remove the MultiPoint feature
                features.splice(i, 1);
                //split the gemoetry collection into mutiple features
                let geometries = null;
                if (geometry instanceof MultiPoint) {
                  geometries = geometry.getPoints();
                } else if (geometry instanceof MultiLineString) {
                  geometries = geometry.getLineStrings();
                } else if (geometry instanceof MultiPolygon) {
                  geometries = geometry.getPolygons();
                } else if (geometry instanceof GeometryCollection) {
                  geometries = geometry.getGeometries();
                }

                //split MultiPoint to multiple point feature
                $.each(geometries, (_, individualGeometry) => {
                  f = new Feature({ individualGeometry });
                  features.splice(i, 0, f);
                  i += 1;
                });
              } else {
                ignoredFeatures.push(feature);
                features.splice(i, 1);
              }
            }
          }
        }
        if (ignoredFeatures.length) {
          console.warn(
            `The following features are ignored.\r\n${geojson.writeFeatures(
              features,
            )}`,
          );
        }
        if (features && features.length > 0) {
          $.each(features, (index, feature) => {
            vm.drawingSequence += 1;
            feature.set('id', vm.drawingSequence);
            vm.initFeature(feature);
          });
          vm.features.extend(features);
        }
      });
    },
    downloadAnnotations(fmt) {
      this.exportComponent.exportVector(
        this.features.getArray(),
        'annotations',
        fmt,
      );
    },
    getPerpendicular(coords) {
      // find the nearest Polygon or lineString in the annotations layer
      const nearestFeature = this.featureOverlay
        .getSource()
        .getClosestFeatureToCoordinate(coords, (feat) => {
          const geom = feat.getGeometry();
          return geom instanceof Polygon || geom instanceof LineString;
        });
      if (!nearestFeature) {
        // no feature == no rotation
        return 0.0;
      }
      const segments = [];
      let source;
      let segLength;
      // if a Polygon, join the last segment to the first
      if (nearestFeature.getGeometry() instanceof Polygon) {
        [source] = nearestFeature.getGeometry().getCoordinates();
        segLength = source.length;
      } else {
        // if a LineString, don't include the last segment
        source = nearestFeature.getGeometry().getCoordinates();
        segLength = source.length - 1;
      }
      for (let i = 0; i < segLength; i++) {
        segments.push([source[i], source[(i + 1) % source.length]]);
      }
      // sort segments by ascending distance from point
      segments.sort((a, b) => {
        return (
          squaredDistanceToSegment(coords, a) -
          squaredDistanceToSegment(coords, b)
        );
      });

      // head of the list is our target segment. reverse this to get the normal angle
      const offset = [
        segments[0][1][0] - segments[0][0][0],
        segments[0][1][1] - segments[0][0][1],
      ];
      const normal = Math.atan2(-offset[1], offset[0]);
      return normal;
    },
    snapToLineFactory(options) {
      const inter = new Snap({
        features: options?.features ?? this.features,
        edge: options?.edge ?? true,
        vertex: options?.vertex ?? false,
        pixelTolerance: options?.pixelTolerance ?? 16,
      });

      inter.addEventListener('addtomap', () => {
        inter.setActive(true);
      });

      return inter;
    },
    linestringDrawFactory(options) {
      const vm = this;
      return function (tool) {
        /** @type {CustomDraw} */
        const draw = /** @type {CustomDraw} */ (
          new Draw(
            $.extend(
              {
                type: 'LineString',
                features: (tool && tool.features) || vm.features,
              },
              (options && options.drawOptions) || {},
            ),
          )
        );
        draw.on('drawend', (ev) => {
          // set parameters
          vm.drawingSequence += 1;
          ev.feature.set('id', vm.drawingSequence);
          ev.feature.set('toolName', tool.name);
          ev.feature.setStyle(tool.style);
          ev.feature.set('author', vm.whoami.email);
          ev.feature.set('createTime', Date.now());
        });

        draw.addEventListener('addtomap', () => {
          draw.setActive(true);
        });

        draw.events = (options && options.events) || {};
        return draw;
      };
    },
    polygonDrawFactory(options) {
      const vm = this;
      return function (tool) {
        /** @type {CustomDraw} */
        const draw = /** @type {CustomDraw} */ new Draw(
          $.extend(
            {
              type: 'Polygon',
              features: (tool && tool.features) || vm.features,
            },
            (options && options.drawOptions) || {},
          ),
        );

        if (options && options.drawProperties) {
          for (const key in options.drawProperties) {
            draw.set(key, options.drawProperties[key], true);
          }
        }

        draw.drawing = false;
        draw.addEventListener('addtomap', () => {
          draw.setActive(true);
          draw.drawing = false;
        });

        draw.on('drawstart', function (ev) {
          this.drawing = true;
          if (options && options.listeners && options.listeners.drawstart) {
            options.listeners.drawstart(ev);
          }
        });

        draw.on('drawend', function (ev) {
          // set parameters
          vm.drawingSequence += 1;
          ev.feature.set('id', vm.drawingSequence);
          ev.feature.set('toolName', tool.name);
          ev.feature.setStyle(tool.style);
          ev.feature.set('author', vm.whoami.email);
          ev.feature.set('createTime', Date.now());
          this.drawing = false;
          if (options && options.listeners && options.listeners.drawend) {
            options.listeners.drawend(ev);
          }
        });

        return draw;
      };
    },
    pointDrawFactory(options) {
      const vm = this;
      return function (tool) {
        let sketchStyle = undefined;
        if (tool && tool.sketchStyle) {
          const defaultFeat = new Feature(
            $.extend({ toolName: tool.name }, options || {}),
          );
          sketchStyle = function (res) {
            return tool.sketchStyle.apply(defaultFeat, res);
          };
        }

        /** @type {CustomDraw} */
        const draw = /** @type {CustomDraw} */ (
          new Draw(
            $.extend(
              {
                //source: source,
                type: 'Point',
                features:
                  (options && options.features) ||
                  (tool && tool.features) ||
                  vm.features,
                style: sketchStyle,
              },
              (options && options.drawOptions) || {},
            ),
          )
        );

        // map.addInteraction(draw);
        draw.addEventListener('addtomap', () => {
          draw.setActive(true);
        });

        draw.on('drawend', (ev) => {
          // set parameters
          vm.drawingSequence += 1;
          ev.feature.set('id', vm.drawingSequence);
          ev.feature.set('toolName', tool.name);
          ev.feature.setStyle(tool.style);
          ev.feature.set('author', vm.whoami.email);
          //ev.feature.set('shape',vm.shape)
          ev.feature.set('createTime', Date.now());
          if (tool.perpendicular) {
            const geometry = ev.feature.getGeometry();

            if (!(geometry instanceof Point)) {
              return;
            }

            const coords = geometry.getCoordinates();
            ev.feature.set('rotation', vm.getPerpendicular(coords));
          }
        });
        draw.events = (options && options.events) || {};
        return draw;
      };
    },
    translateInterFactory() {
      const vm = this;
      return function (tool) {
        // allow translating of features by click+dragging
        const translateInter = new Translate({
          layers: (tool && tool.mapLayers) || [vm.featureOverlay],
          features: (tool && tool.selectedFeatures) || vm.selectedAnnotations,
        });

        translateInter.handleEvent = (function () {
          const _func = translateInter.handleEvent;
          return function (ev) {
            if (
              (!vm.toolStatus['selectTool'] ||
                vm.toolStatus['selectTool'] === this) &&
              noModifierKeys(ev)
            ) {
              return _func.call(this, ev);
            } else {
              return true;
            }
          };
        })();

        translateInter.addEventListener('addtomap', () => {
          translateInter.setActive(true);
        });

        translateInter.on('translating', function () {
          vm.toolStatus['selectTool'] = this;
        });
        translateInter.on('translateend', (ev) => {
          vm.toolStatus['selectTool'] = null;
          ev.features.forEach((f) => {
            if (f.get('toolName')) {
              const featureTool = vm.getTool(f.get('toolName'));
              if (featureTool?.typeIcon) {
                delete f['typeIconStyle'];
                delete f['typeIconMetadata'];
                f.changed();
              }
            }
          });
          let rotateAll = false;
          $.each(ev.features.getArray(), (index, f) => {
            if (
              f.getGeometry() instanceof LineString ||
              f.getGeometry() instanceof Polygon
            ) {
              rotateAll = true;
              return false;
            }
          });
          if (rotateAll) {
            vm.debouncedRotateAll();
          } else {
            $.each(ev.features.getArray(), (index, f) => {
              const featureTool = vm.getTool(f.get('toolName'));
              if (featureTool?.perpendicular) {
                const geometry = f.getGeometry();

                if (!(geometry instanceof Point)) {
                  throw new TypeError(
                    'Expected Point geometry for perpendicular rotation',
                  );
                }

                f.set(
                  'rotation',
                  vm.getPerpendicular(geometry.getCoordinates()),
                );
              }
            });
          }
        });
        return translateInter;
      };
    },
    polygonSelectInterFactory(options) {
      const vm = this;
      if (!vm.featuresForSelection) {
        vm.featuresForSelection = new Collection();
        vm.listenerForSelection = null;
        vm.sourceForSelection = new VectorSource({
          features: vm.featuresForSelection,
        });
        vm.styleForSelection = new Style({
          fill: new Fill({
            color: 'rgba(0,0,0, 0.25)',
          }),
          stroke: new Stroke({
            color: 'rgba(0, 0, 0, 0.5)',
            lineDash: [5, 5],
            width: 2,
          }),
        });
        vm.overlayForSelection = new VectorLayer({
          source: vm.sourceForSelection,
          style: vm.styleForSelection,
        });
        vm.isGeometryInPolygonFunction = function (geometry, turfPolygon) {
          let isSelected = false;
          if (geometry instanceof GeometryCollection) {
            $.each(geometry.getGeometries(), (index, geom) => {
              if (vm.isGeometryInPolygonFunction(geom, turfPolygon)) {
                isSelected = true;
                return false;
              }
            });
          } else if (geometry instanceof MultiPolygon) {
            $.each(geometry.getPolygons(), (index, geom) => {
              if (vm.isGeometryInPolygonFunction(geom, turfPolygon)) {
                isSelected = true;
                return false;
              }
            });
          } else if (geometry instanceof MultiLineString) {
            $.each(geometry.getLineStrings(), (index, geom) => {
              if (vm.isGeometryInPolygonFunction(geom, turfPolygon)) {
                isSelected = true;
                return false;
              }
            });
          } else if (geometry instanceof MultiPoint) {
            $.each(geometry.getPoints(), (index, geom) => {
              if (vm.isGeometryInPolygonFunction(geom, turfPolygon)) {
                isSelected = true;
                return false;
              }
            });
          } else if (geometry instanceof Polygon) {
            isSelected =
              intersect(
                featureCollection([
                  polygon(geometry.getCoordinates()),
                  turfPolygon,
                ]),
              ) !== null;
          } else if (geometry instanceof LineString) {
            isSelected =
              lineIntersect(lineString(geometry.getCoordinates()), turfPolygon)
                .features.length > 0;
          } else if (geometry instanceof Point) {
            isSelected = booleanPointInPolygon(
              point(geometry.getCoordinates()),
              turfPolygon,
            );
          } else {
            throw 'Geometry not supported.';
          }
          return isSelected;
        };
      }
      return function (tool) {
        const selectedFeatures_ = (tool && tool.selectedFeatures) || null;
        /** @type {CustomDraw} */
        const drawInter = /** @type {CustomDraw} */ (
          new Draw({
            source: vm.sourceForSelection,
            type: 'Polygon',
            style: vm.styleForSelection,
            stopClick: true,
            minPoints: 3,
            freehandCondition(mapBrowserEvent) {
              //ctrl and shift key
              const { originalEvent } = mapBrowserEvent;
              const isMac = navigator.platform.toUpperCase().includes('MAC');
              return (
                (!vm.toolStatus['selectTool'] ||
                  vm.toolStatus['selectTool'] === this) &&
                !originalEvent.altKey &&
                (isMac ? originalEvent.metaKey : originalEvent.ctrlKey) &&
                originalEvent.shiftKey
              );
            },
            condition: platformModifierKeyOnly,
          })
        );

        // TODO: Confirm the replacement books below achieve functional testing parity
        // drawInter.startDrawing_ = (function () {
        //   const _func = drawInter.startDrawing_;
        //   return function (event) {
        //     vm.toolStatus['selectTool'] = this;
        //     _func.call(this, event);
        //   };
        // })();

        // drawInter.abortDrawing_ = (function () {
        //   const _func = drawInter.abortDrawing_;
        //   return function () {
        //     const result = _func.call(this);
        //     vm.toolStatus['selectTool'] = null;
        //     return result;
        //   };
        // })();

        drawInter.on('drawstart', () => {
          vm.toolStatus['selectTool'] = drawInter;
        });

        drawInter.on('drawabort', () => {
          vm.toolStatus['selectTool'] = drawInter;
        });

        drawInter.on('drawend', function () {
          vm.toolStatus['selectTool'] = null;
          vm.overlayForSelection.setMap(vm.map.olMap);
          // if (vm.listenerForSelection) {
          //     vm.featuresForSelection.unByKey(vm.listenerForSelection)
          // }
          vm.listenerForSelection = vm.featuresForSelection.on(
            'add',
            function (ev) {
              const selectedFeatures = selectedFeatures_ || vm.selectedFeatures;
              try {
                const extent = ev.element.getGeometry().getExtent();
                const turfPolygon = polygon(
                  ev.element.getGeometry().getCoordinates(),
                );
                const multi = this.multi_ ?? true;
                selectedFeatures.clear();
                $.each(vm.selectable, (index, layer) => {
                  if (!multi && selectedFeatures.getLength() > 0) {
                    return false;
                  }
                  if (layer === vm.featureOverlay) {
                    //select all annotation features except text note
                    layer
                      .getSource()
                      .forEachFeatureIntersectingExtent(extent, (feature) => {
                        if (!multi && selectedFeatures.getLength() > 0) {
                          return true;
                        }
                        if (!feature.get('note')) {
                          if (
                            !vm.isGeometryInPolygonFunction(
                              feature.getGeometry(),
                              turfPolygon,
                            )
                          ) {
                            return;
                          }
                          selectedFeatures.push(feature);
                          return !multi;
                        }
                      });
                    //select text note
                    $.each(vm.features.getArray(), (index2, feature) => {
                      if (!multi && selectedFeatures.getLength() > 0) {
                        return false;
                      }
                      if (feature.get('note')) {
                        if (
                          ev.element
                            .getGeometry()
                            .intersectsExtent(vm.getNoteExtent(feature))
                        ) {
                          selectedFeatures.push(feature);
                          return multi;
                        }
                      }
                    });
                  } else {
                    layer
                      .getSource()
                      .forEachFeatureIntersectingExtent(extent, (feature) => {
                        if (!multi && selectedFeatures.getLength() > 0) {
                          return true;
                        }
                        if (
                          !vm.isGeometryInPolygonFunction(
                            feature.getGeometry(),
                            turfPolygon,
                          )
                        ) {
                          return;
                        }
                        selectedFeatures.push(feature);
                        return !multi;
                      });
                  }
                });
                if (
                  options &&
                  options.listeners &&
                  options.listeners.selected
                ) {
                  options.listeners.selected(selectedFeatures);
                }
                setTimeout(() => {
                  vm.featuresForSelection.clear();
                }, 100);
              } catch {
                setTimeout(() => {
                  vm.featuresForSelection.clear();
                }, 10);
              }
            },
          );
          this.setActive(true);
        });
        drawInter.addEventListener('removefrommap', () => {
          vm.overlayForSelection.setMap(null);

          if (vm.listenerForSelection) {
            vm.featuresForSelection.unByKey(vm.listenerForSelection);
          }
        });

        drawInter.setMulti = function (multi) {
          this.multi_ = multi;
        };

        return drawInter;
      };
    },
    dragSelectInterFactory(options) {
      const vm = this;
      return function (tool) {
        const selectedFeatures_ = (tool && tool.selectedFeatures) || null;
        // allow dragbox selection of features
        /** @type {CustomDragBox} */
        const dragSelectInter = new DragBox({
          condition(ev) {
            return (
              (!vm.toolStatus['selectTool'] ||
                vm.toolStatus['selectTool'] === this) &&
              noModifierKeys(ev)
            );
          },
          boxEndCondition(mapBrowserEvent) {
            if (vm.toolStatus['selectTool'] === this) {
              vm.toolStatus['selectTool'] = null;
            }
            // Use default box end condition from DragBox class
            return (
              mouseOnly(mapBrowserEvent) &&
              mouseActionButton(mapBrowserEvent) &&
              noModifierKeys(mapBrowserEvent)
            );
          },
        });
        // modify selectedFeatures after dragging a box
        dragSelectInter.addEventListener('addtomap', () => {
          dragSelectInter.setActive(true);
        });

        dragSelectInter.on('boxend', function (event) {
          const selectedFeatures = selectedFeatures_ || vm.selectedFeatures;
          selectedFeatures.clear();
          const extent = event.target.getGeometry().getExtent();
          const multi = this.multi_ ?? true;
          $.each(vm.selectable, (index, layer) => {
            if (!multi && selectedFeatures.getLength() > 0) {
              return false;
            }
            if (layer === vm.featureOverlay) {
              //select all annotation features except text note
              layer
                .getSource()
                .forEachFeatureIntersectingExtent(extent, (feature) => {
                  if (!multi && selectedFeatures.getLength() > 0) {
                    return true;
                  }
                  if (!feature.get('note')) {
                    selectedFeatures.push(feature);
                    return !multi;
                  }
                });
              //select text note
              $.each(vm.features.getArray(), (index2, feature) => {
                if (!multi && selectedFeatures.getLength() > 0) {
                  return false;
                }
                if (feature.get('note')) {
                  if (intersects(extent, vm.getNoteExtent(feature))) {
                    selectedFeatures.push(feature);
                    return multi;
                  }
                }
              });
            } else {
              layer
                .getSource()
                .forEachFeatureIntersectingExtent(extent, (feature) => {
                  if (!multi && selectedFeatures.getLength() > 0) {
                    return true;
                  }
                  selectedFeatures.push(feature);
                  return !multi;
                });
            }
          });
          if (options && options.listeners && options.listeners.selected) {
            options.listeners.selected(selectedFeatures);
          }
        });
        // clear selectedFeatures before dragging a box
        dragSelectInter.on('boxdrag', function () {
          vm.toolStatus['selectTool'] = this;
        });
        dragSelectInter.setMulti = function (multi) {
          this.multi_ = multi;
        };
        return dragSelectInter;
      };
    },
    isGeometrySelected(geom, mapBrowserEvent) {
      if (geom instanceof Point) {
        const geomPosition = this.map.olMap.getPixelFromCoordinate(
          geom.getCoordinates(),
        );
        const position = mapBrowserEvent.pixel;
        return (
          Math.abs(position[0] - geomPosition[0]) <= 12 &&
          Math.abs(position[1] - geomPosition[1]) <= 12
        );
      } else {
        return geom.intersectsCoordinate(mapBrowserEvent.coordinate);
      }
    },
    getSelectedGeometry(f, indexes, end) {
      const selectedIndexes = indexes || f['selectedIndex'];

      if (!selectedIndexes) {
        // Not in geometry selection mode
        return null;
      }

      const endIndex = end ?? selectedIndexes.length - 1;

      if (endIndex >= selectedIndexes.length) {
        return null;
      }

      if (endIndex < 0) {
        return f.getGeometry();
      }

      let geom = f.getGeometry();

      for (let i = 0; i <= endIndex; i++) {
        const index = selectedIndexes[i];

        if (geom instanceof GeometryCollection) {
          if (index >= geom.getGeometriesArray().length) {
            return null;
          }

          geom = geom.getGeometriesArray()[index];
        } else if (geom instanceof MultiPolygon) {
          if (index >= geom.getPolygons().length) {
            return null;
          }

          geom = geom.getPolygon(index);
        } else if (geom instanceof MultiPoint) {
          if (index >= geom.getPoints().length) {
            return null;
          }

          geom = geom.getPoint(index);
        } else if (geom instanceof MultiLineString) {
          if (index >= geom.getLineStrings().length) {
            return null;
          }

          geom = geom.getLineString(index);
        } else {
          return null;
        }
      }

      return geom;
    },
    deleteSelectedGeometry(f, interaction) {
      const indexes = f['selectedIndex'];
      if (!indexes) {
        return;
      }

      const geom = this.getSelectedGeometry(f, indexes, indexes.length - 2);
      if (!geom) {
        return;
      }

      const deleteIndex = indexes.at(-1);

      if (geom instanceof GeometryCollection) {
        if (deleteIndex >= geom.getGeometriesArray().length) {
          return null;
        }

        geom.getGeometriesArray().splice(deleteIndex, 1);
        geom.setGeometriesArray(geom.getGeometriesArray());
      } else if (
        geom instanceof MultiPolygon ||
        geom instanceof MultiPoint ||
        geom instanceof MultiLineString
      ) {
        // Narrow the geometry before retrieving its coordinates.
        if (geom instanceof MultiPolygon) {
          const coordinates = geom.getCoordinates();
          if (deleteIndex >= coordinates.length) {
            return null;
          }
          coordinates.splice(deleteIndex, 1);
          geom.setCoordinates(coordinates);
        } else if (geom instanceof MultiPoint) {
          const coordinates = geom.getCoordinates();
          if (deleteIndex >= coordinates.length) {
            return null;
          }
          coordinates.splice(deleteIndex, 1);
          geom.setCoordinates(coordinates);
        } else if (geom instanceof MultiLineString) {
          const coordinates = geom.getCoordinates();
          if (deleteIndex >= coordinates.length) {
            return null;
          }
          coordinates.splice(deleteIndex, 1);
          geom.setCoordinates(coordinates);
        }
      } else {
        return;
      }

      delete f['selectedIndex'];

      interaction.dispatchEvent(
        this.map.createEvent(interaction, 'deletefeaturegeometry', {
          feature: f,
          indexes,
        }),
      );

      f.getGeometry().changed();
    },
    getSelectedGeometryIndex(geom, mapBrowserEvent) {
      if (geom instanceof GeometryCollection) {
        const geometries = geom.getGeometriesArray();

        for (const [index, g] of geometries.entries()) {
          if (
            g instanceof MultiPoint ||
            g instanceof MultiLineString ||
            g instanceof MultiPolygon ||
            g instanceof GeometryCollection
          ) {
            const indexes = this.getSelectedGeometryIndex(g, mapBrowserEvent);

            if (indexes) {
              return [index, ...indexes];
            }
          } else if (this.isGeometrySelected(g, mapBrowserEvent)) {
            return [index];
          }
        }
      } else if (
        geom instanceof MultiPolygon ||
        geom instanceof MultiPoint ||
        geom instanceof MultiLineString
      ) {
        const geometries =
          geom instanceof MultiPolygon
            ? geom.getPolygons()
            : geom instanceof MultiPoint
              ? geom.getPoints()
              : geom.getLineStrings();

        for (const [index, g] of geometries.entries()) {
          if (this.isGeometrySelected(g, mapBrowserEvent)) {
            return [index];
          }
        }
      } else {
        return false;
      }

      return null;
    },
    selectInterFactory(options) {
      const vm = this;
      return function () {
        const { selectedFeatures } = vm;
        // allow selecting multiple features by clicking
        /** @type {CustomSelect} */
        const selectInter = new Select({
          layers(layer) {
            return vm.selectable.includes(layer);
          },
          features: /** @type {Collection<Feature>} */ (selectedFeatures),
          condition:
            (options && options.condition) ||
            function (ev) {
              const { originalEvent } = ev;
              return (
                !vm.toolStatus['selectTool'] &&
                singleClick(ev) &&
                !originalEvent.altKey &&
                !(originalEvent.metaKey || originalEvent.ctrlKey)
              );
            },
        });

        selectInter.addEventListener('addtomap', () => {
          selectInter.setActive(true);
        });

        selectInter.on('select', (ev) => {
          selectedFeatures.clear();
          vm.selectedFeatures.clear();

          if (ev.selected.length > 0) {
            vm.selectedFeatures.push(ev.selected[0]);
            // console.log(vm.selectedFeatures.getArray());

            vm.$nextTick(() => {
              if (
                options &&
                options.listeners &&
                typeof options.listeners.selected === 'function'
              ) {
                options.listeners.selected(vm.selectedFeatures);
              }
            });
          }
        });
        // selectInter.defaultHandleEvent = selectInter.defaultHandleEvent || selectInter.handleEvent
        // selectInter.handleEvent = function(event) {
        //   if (this.condition_(event)) {
        //       try {
        //           vm.selecting = true
        //           var result = this.defaultHandleEvent(event)
        //           if (tool && tool.selectMode === "geometry") {
        //               selectedFeatures.forEach(function(f){
        //                   var indexes = vm.getSelectedGeometryIndex(f.getGeometry(),event)
        //                   if (indexes) {
        //                       f['selectedIndex'] = indexes
        //                   } else {
        //                       delete f['selectedIndex']
        //                   }
        //                   f.changed()
        //               })
        //           } else {
        //               if (options && options.listeners && options.listeners.selected) {
        //                   options.listeners.selected(selectedFeatures)
        //               }
        //           }
        //           return result
        //       } finally {
        //           vm.selecting = false
        //       }
        //   } else {
        //       vm.selecting = false
        //       return this.defaultHandleEvent(event)
        //   }
        // }
        selectInter.setMulti = function (multi) {
          this.multi_ = multi;
        };
        return selectInter;
      };
    },
    /*
      options:{
        selectEnabled: boolean  enable select or not
        events: events fired by this interaction
            deletefeaturegeometry: delete feature geometry event
        deleteSelected: the function to delete selected feature or feature geometry
      }
      */
    keyboardInterFactory(options) {
      const vm = this;
      // OpenLayers3 hook for keyboard input
      vm.deleteSelectedFunction =
        vm.deleteSelectedFunction ||
        function (features, selectedFeatures) {
          if (vm.tool.selectMode === 'feature') {
            selectedFeatures.forEach((feature) => {
              features.remove(feature);
            });
            selectedFeatures.clear();
          } else if (vm.tool.selectMode === 'geometry') {
            selectedFeatures.forEach(function (feature) {
              vm.deleteSelectedGeometry(feature, this);
            });
          }
        };

      return function (tool) {
        const keyboardInter = /** @type {CustomInteraction} */ (
          new Interaction({
            handleEvent(mapBrowserEvent) {
              if (
                mapBrowserEvent.type !== EventType.KEYDOWN ||
                !(mapBrowserEvent.originalEvent instanceof KeyboardEvent)
              ) {
                return true;
              }

              const keyEvent = mapBrowserEvent.originalEvent;
              const features = tool?.features || vm.features;
              const selectedFeatures =
                tool?.selectedFeatures || vm.selectedFeatures;

              let stopEvent = false;

              switch (keyEvent.key) {
                case 'a':
                case 'A':
                  if (options?.selectEnabled !== false && keyEvent.ctrlKey) {
                    vm.selectAll(features, selectedFeatures);
                    stopEvent = true;
                  }
                  break;

                case 'Delete':
                  if (options?.deleteEnabled !== false) {
                    if (options?.deleteSelected) {
                      options.deleteSelected.call(
                        keyboardInter,
                        features,
                        selectedFeatures,
                      );
                    } else {
                      vm.deleteSelectedFunction.call(
                        keyboardInter,
                        features,
                        selectedFeatures,
                      );
                    }
                    stopEvent = true;
                  }
                  break;

                default:
                  break;
              }

              if (stopEvent) {
                keyEvent.preventDefault();
              }

              return !stopEvent;
            },
          })
        );

        keyboardInter.addEventListener('addtomap', () => {
          keyboardInter.setActive(true);
        });

        keyboardInter.events = options?.events || {};

        return keyboardInter;
      };
    },
    modifyInterFactory() {
      const vm = this;
      return function (tool) {
        // allow modifying features by click+dragging
        const modifyInter = new Modify({
          features: tool?.features || vm.features,
        });

        modifyInter.addEventListener('addtomap', () => {
          modifyInter.setActive(true);
        });

        modifyInter.on('modifystart', (ev) => {
          ev.features.forEach((feature) => {
            const customFeature = /** @type {CustomFeature} */ (feature);
            customFeature.geometryRevision = feature
              .getGeometry()
              .getRevision();
          });
        });
        modifyInter.on('modifyend', (ev) => {
          const modifiedFeatures = new Collection(
            ev.features.getArray().filter((feature) => {
              const customFeature = /** @type {CustomFeature} */ (feature);
              return (
                customFeature.geometryRevision !==
                feature.getGeometry().getRevision()
              );
            }),
          );
          let rotateAll = false;
          $.each(modifiedFeatures.getArray(), (index, f) => {
            if (
              f.getGeometry() instanceof LineString ||
              f.getGeometry() instanceof Polygon
            ) {
              rotateAll = true;
              return false;
            }
          });
          if (rotateAll) {
            vm.debouncedRotateAll();
          } else {
            $.each(modifiedFeatures.getArray(), (index, f) => {
              const featureTool = vm.getTool(f.get('toolName'));
              if (featureTool.perpendicular) {
                const geometry = f.getGeometry();

                if (!(geometry instanceof Point)) {
                  throw new TypeError(
                    'Expected Point geometry for perpendicular rotation',
                  );
                }

                f.set(
                  'rotation',
                  vm.getPerpendicular(geometry.getCoordinates()),
                );
              }
            });
          }
          const event = new BaseEvent('featuresmodified');

          Object.assign(event, {
            features: modifiedFeatures,
            originalEvent: ev,
          });

          modifyInter.dispatchEvent(event);
        });
        modifyInter.addEventListener('featuresmodified', (ev) => {
          const { features } = /** @type {BaseEvent & {
            features: Collection<Feature>
          }} */ (ev);

          features.forEach((f) => {
            if (f.get('toolName')) {
              const featureTool = vm.getTool(f.get('toolName'));
              if (featureTool?.typeIcon) {
                delete f['typeIconStyle'];
                delete f['typeIconMetadata'];
                f.changed();
              }
            }
          });
        });
        return modifyInter;
      };
    },
    icon(t) {
      let iconUrl;
      if (typeof t.icon === 'function') {
        iconUrl = t.icon();
      } else {
        iconUrl = t.icon;
      }
      if (iconUrl.startsWith('fa-')) {
        return `<i class="fa ${iconUrl}" aria-hidden="true"></i>`;
      } else if (iconUrl.search('#') === -1) {
        // plain svg/image
        return `<img class="icon" src="${iconUrl}" />`;
      } else {
        // svg reference
        return `<svg class="icon"><use xlink:href="${iconUrl}"></use></svg>`;
      }
    },
    getCustomPointTint(shape, colours) {
      const tint = [];
      $.each(this.pointShapesMap[shape][2], (index, srcColour) => {
        const targetColour = Array.isArray(colours) ? colours[index] : colours;
        if (srcColour && targetColour && srcColour !== targetColour) {
          tint.push([srcColour, targetColour]);
        }
      });
      return tint;
    },
    setProp(prop, value) {
      this[prop] = value;
      //note's property will be set by updateNote
      if (
        this.featureEditing instanceof Feature &&
        !this.featureEditing.get('note')
      ) {
        this.featureEditing.set(prop, value);
      }
    },
    setDefaultTool(menu, tool) {
      const selectedTool = typeof tool === 'string' ? this.getTool(tool) : tool;

      this.currentToolValue[menu] = selectedTool;
    },
    getTool(toolName) {
      return toolName
        ? this.tools.find((t) => {
            return t.name === toolName;
          })
        : null;
    },
    setTool(t, keepSelection = false) {
      const vm = this;
      let selectedTool = t;
      let preserveSelection = keepSelection;

      if (!selectedTool) {
        // Called when changing components
        if (!this.tool.scope || this.tool.scope.length === 0) {
          // Common tool, no need to change it
          return;
        }

        selectedTool = this.currentToolValue;
        preserveSelection = true;
      }

      if (typeof selectedTool === 'string') {
        selectedTool = this.getTool(selectedTool);
      }

      if (this.tool === selectedTool) {
        // Same tool selected, do nothing
        if (this.tool.scope && this.tool.scope.length > 0) {
          this.currentToolValue = selectedTool;
        }
        return;
      }

      if (this.tool.onUnset) {
        this.tool.onUnset();
      }

      const { map } = this;

      // Remove all custom tool interactions from map
      if (this.tool?.interactions) {
        this.tool.interactions.forEach((inter) => {
          map.olMap.removeInteraction(inter);
          inter.dispatchEvent(vm.map.createEvent(inter, 'removefrommap'));
        });
      }

      // Add interactions for the selected tool
      selectedTool.interactions.forEach((inter) => {
        map.olMap.addInteraction(inter);
        inter.dispatchEvent(vm.map.createEvent(inter, 'addtomap'));
      });

      // Change the cursor
      const viewport = $(map.olMap.getTargetElement()).find('.ol-viewport');

      if (typeof selectedTool.cursor === 'string') {
        viewport.css('cursor', selectedTool.cursor);
      } else if (Array.isArray(selectedTool.cursor)) {
        selectedTool.cursor.forEach((value) => {
          viewport.css('cursor', value);
        });
      } else {
        viewport.css('cursor', 'default');
      }

      if (
        (preserveSelection || selectedTool.keepSelection) &&
        selectedTool.selectMode !== this.tool.selectMode
      ) {
        this.selectedFeatures.forEach((feature) => {
          feature.changed();
        });
      }

      this.tool = selectedTool;

      if (this.tool.scope && this.tool.scope.length > 0) {
        // New tool is not a common tool
        this.currentToolValue = selectedTool;
      }

      // Remove selections when changing tools unless preservation is requested
      if (!(preserveSelection || selectedTool.keepSelection)) {
        this.selectedFeatures.clear();
      }

      if (selectedTool.onSet) {
        selectedTool.onSet(this.tool);
      }

      useStateStore().setHints(selectedTool.comments);
    },
    selectAll(features, selectedFeatures) {
      const availableFeatures = features || this.features;
      const selection = selectedFeatures || this.selectedFeatures;

      availableFeatures.forEach((feature) => {
        if (!selection.getArray().includes(feature)) {
          selection.push(feature);
        }
      });
    },
    updateNote(save) {
      let note;
      if (this.tool === this.ui.editStyle) {
        //edit mode
        if (!this.featureEditing || !this.featureEditing.get('note')) {
          //this feature is not a note. return
          return;
        }
        note = this.featureEditing.get('note');
      } else {
        //draw mode
        ({ note } = this);
      }
      const previousColour = note.colour;
      const noteContent = this.$refs.notecontent;
      if (!(noteContent instanceof HTMLTextAreaElement)) {
        throw new TypeError(
          'Expected noteContent to be an instance of HTMLInputElement',
        );
      }
      note.text = noteContent.value;
      note.colour = this.colour;
      this.drawNote(note, save);
      if (
        (save || previousColour !== this.colour) &&
        this.tool === this.ui.editStyle
      ) {
        this.featureEditing.set(
          'noteRevision',
          (this.featureEditing.get('noteRevision') || 0) + 1,
        );
      }
    },
    drawNote(note, save) {
      if (!note) {
        return;
      }

      const vm = this;
      const noteCanvas = this.$refs.textpreview;

      if (!(noteCanvas instanceof HTMLCanvasElement)) {
        throw new TypeError('Expected noteCanvas to be an HTMLCanvasElement');
      }

      const ctx = noteCanvas.getContext('2d');

      const font =
        '16px "Helvetica Neue", Helvetica, Roboto, Arial, sans-serif';

      // Measure text
      ctx.font = font;

      const metrics = ctx.measureText(note.text);

      note.size = [
        Math.ceil(metrics.width) + noteOffset + notePadding,
        16 + notePadding + noteOffset,
      ];

      [noteCanvas.width, noteCanvas.height] = note.size;

      // Canvas resize resets context state
      ctx.font = font;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      const x = noteOffset + notePadding;
      const y = notePadding;

      // Outline
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.strokeText(note.text, x, y);

      // Fill
      ctx.fillStyle = note.colour;
      ctx.fillText(note.text, x, y);

      if (save) {
        const key = JSON.stringify(note);

        vm.notes[key] = '';

        noteCanvas.toBlob((blob) => {
          vm.notes[key] = window.URL.createObjectURL(blob);

          vm.features.getArray().forEach((f) => {
            if (JSON.stringify(f.get('note')) === key) {
              f.changed();
            }
          });

          vm.drawNote(vm.note, false);
        }, 'image/png');
      }
    },
    getNoteUrl(note) {
      const key = JSON.stringify(note);
      if (!(key in this.notes)) {
        this.drawNote(note, true);
      }
      return this.notes[key];
    },
    setup() {
      const vm = this;

      //restore the selected features
      this.restoreSelectedFeatures();

      // enable annotations layer, if disabled
      const { catalogue } = this;
      if (!this.map.getMapLayer('annotations')) {
        catalogue.onLayerChange(catalogue.getLayer('annotations'), true);
      } else if (this.active.isHidden(this.map.getMapLayer('annotations'))) {
        this.active.toggleHidden(this.map.getMapLayer('annotations'));
      }
      // runs on switch to this tab
      this.selectable.push(this.featureOverlay);
      this.setTool();
      // add feature to place an point based on coordinate
      this.search.setSearchPointFunc((searchMethod, coords) => {
        if (
          vm.tool &&
          ['DMS', 'MGA'].includes(searchMethod) &&
          [
            'Origin Point',
            'Spot Fire',
            'Road Closure',
            'Custom Point',
          ].includes(vm.tool.name)
        ) {
          let feat = null;
          vm.map.olMap.forEachFeatureAtPixel(
            vm.map.olMap.getPixelFromCoordinate(coords),
            (f) => {
              const toolName = f.get('toolName');
              if (
                toolName &&
                [
                  'Origin Point',
                  'Spot Fire',
                  'Road Closure',
                  'Custom Point',
                ].includes(toolName)
              ) {
                if (
                  f.getGeometry().getCoordinates()[0] === coords[0] &&
                  f.getGeometry().getCoordinates()[1] === coords[1]
                ) {
                  //already added.
                  feat = f;
                  return true;
                }
              }
            },
          );

          if (feat) {
            //already have a annotation point at that coordinate
            return false;
          }
          feat = new Feature({
            geometry: new Point(coords),
          });
          vm.drawingSequence += 1;
          feat.set('id', vm.drawingSequence);
          feat.set('toolName', vm.tool.name);
          feat.setStyle(vm.tool.style);
          feat.set('author', vm.whoami.email);
          feat.set('createTime', Date.now());
          if (vm.tool.perpendicular) {
            feat.set('rotation', vm.getPerpendicular(coords));
          }
          if (vm.tool === vm.ui.defaultPoint) {
            feat.set('shape', vm.shape, true);
            feat.set('colour', vm.colour, true);
          }
          vm.features.push(feat);
          return true;
        }
      });
    },
    teardown() {
      this.search.setSearchPointFunc(null);
      this.selectable.splice(0, this.selectable.length);
    },
    getNoteExtent(feature) {
      const note = feature.get('note');
      if (!note) {
        return null;
      }
      const map = this.map.olMap;
      const bottomLeftCoordinate = feature.getGeometry().getFirstCoordinate();
      const bottomLeftPosition =
        map.getPixelFromCoordinate(bottomLeftCoordinate);
      const upRightCoordinate = map.getCoordinateFromPixel([
        bottomLeftPosition[0] + note.size[0],
        bottomLeftPosition[1] - note.size[1],
      ]);
      return [
        bottomLeftCoordinate[0],
        bottomLeftCoordinate[1],
        upRightCoordinate[0],
        upRightCoordinate[1],
      ];
    },
    tintSelectedFeature(feature) {
      const tool = feature.get('toolName')
        ? this.getTool(feature.get('toolName'))
        : false;
      if (tool && tool.selectedTint) {
        if (typeof tool.selectedTint === 'function') {
          feature['tint'] = tool.selectedTint(feature);
        } else {
          feature['tint'] = tool.selectedTint;
        }
      } else {
        feature['tint'] = 'selected';
      }
      if (tool && tool.typeIcon) {
        feature['typeIconTint'] = tool.typeIconSelectedTint || 'selected';
      }

      feature.changed();
    },
    tintUnselectedFeature(feature) {
      delete feature['tint'];
      const tool = feature.get('toolName')
        ? this.getTool(feature.get('toolName'))
        : false;
      if (tool && tool.typeIcon) {
        delete feature['typeIconTint'];
      }
      feature.changed();
    },
    getStyleProperty(f, property, defaultValue, tool) {
      const result =
        f[property] ||
        f.get(property) ||
        (tool || this.getTool(f.get('toolName')) || {})[property] ||
        (defaultValue === undefined ? 'default' : defaultValue);
      return typeof result === 'function' ? result(f) : result;
    },

    getStylePropertyOLD(f, property, defaultValue, tool) {
      let toolName;

      if (Object.hasOwn(f, 'tool')) {
        toolName = f.tool?.name;
      } else {
        toolName = f.get('toolName');
      }

      const result =
        f[property] ||
        (tool || this.getTool(toolName) || {})[property] ||
        (defaultValue === undefined ? 'default' : defaultValue);

      return typeof result === 'function' ? result(f) : result;
    },
    getIconStyleFunction(tints) {
      const vm = this;

      return function (res) {
        const feature = res || this;

        let selectMode = 'none';
        let keySuffix;
        if (feature['tint'] === undefined || feature['tint'] === '') {
          //not selected
          selectMode = 'none';
          keySuffix = 'none';
        } else if (vm.tool.selectMode !== 'geometry') {
          //not in geometry selection mode
          selectMode = 'all';
          keySuffix = 'all';
        } else {
          const selectedGeometry = vm.getSelectedGeometry(feature);
          if (!selectedGeometry) {
            selectMode = 'none';
            keySuffix = `${feature.get('tint')}:none`;
          } else if (selectedGeometry instanceof Point) {
            selectMode = 'partial';
            keySuffix = `${feature.get('tint')}:partial`;
          } else {
            selectMode = 'none';
            keySuffix = `${feature.get('tint')}:none`;
          }
        }
        const style = vm.map.cacheStyle(
          (cachedFeature) => {
            let tint = null;
            let iconStyle;

            try {
              if (
                (selectMode === 'none' && cachedFeature['tint']) ||
                selectMode === 'partial'
              ) {
                ({ tint } = cachedFeature);
                delete cachedFeature['tint'];
              }

              const src = vm.map.getBlob(
                cachedFeature,
                ['icon', 'tint'],
                tints || {},
              );

              if (!src) {
                // console.log("Unable to find blob file 1");
                // console.log(src);
                return false;
              }

              let rot = 0.0;
              if (Object.hasOwn(cachedFeature, 'rotation')) {
                rot = cachedFeature.get('rotation');
              }
              // console.log("SRC vm.map.cacheStyle 1" +src);
              // console.log(src);
              iconStyle = new Style({
                image: new Icon({
                  src,
                  scale: 0.5,
                  rotation: rot,
                  rotateWithView: true,
                }),
              });
            } finally {
              if (tint) {
                cachedFeature['tint'] = tint;
              }
            }
            if (selectMode === 'partial') {
              const src = vm.map.getBlob(
                cachedFeature,
                ['icon', 'tint'],
                tints || {},
              );
              // src = "/static/sss/img/redpin.png";
              if (!src) {
                // console.log("Unable to find blob file 2");
                return false;
              }
              const rot = cachedFeature.get('rotation') || 0.0;
              // console.log("SRC vm.map.cacheStyle 2"+src);
              // console.log(src);
              iconStyle = [
                iconStyle,
                new Style({
                  geometry(f) {
                    return vm.getSelectedGeometry(f);
                  },

                  image: new Icon({
                    src,
                    scale: 0.5,
                    rotation: rot,
                    rotateWithView: true,
                  }),
                }),
              ];
            }
            return iconStyle;
          },
          feature,
          ['icon', 'tint', 'rotation'],
          keySuffix,
        );

        return style;
      };
    },
    getLabelStyleFunc(tints, labelProperty = 'label') {
      const vm = this;

      return function () {
        const feature = this;
        const tool = feature.get('toolName')
          ? vm.getTool(feature.get('toolName')) || vm.tool
          : vm.tool;

        const tint = vm.getStyleProperty(feature, 'tint', '', tool);
        const strokeTint = `${tint}.textStroke`;
        const fillTint = `${tint}.textFill`;
        const labelStyle = tool.labelStyle || {};

        return new Style({
          text: new Text({
            offsetX: labelStyle.offsetX || 12,
            text: feature.get(labelProperty),
            textAlign: 'left',
            font: labelStyle.font || '12px Helvetica,Roboto,Arial,sans-serif',
            fill: new Fill({
              color: tints[fillTint] || '#333',
            }),
            stroke: new Stroke({
              color: tints[strokeTint],
              width: labelStyle.strokeWidth || 4,
            }),
          }),
        });
      };
    },
    getVectorStyleFunc(tints) {
      const vm = this;
      // return function() { console.log("getVectorStyleFunc function");};
      return function (featone) {
        const f = featone;
        let tool = null;

        if (f.get('toolName')) {
          tool = vm.getTool(f.get('toolName')) || vm.tool;
        } else {
          ({ tool } = vm);
        }
        let selectMode = 'none';
        if (f['tint'] === undefined || f['tint'] === '') {
          //not selected
          selectMode = 'none';
        } else if (vm.tool.selectMode !== 'geometry') {
          //not in geometry selection mode
          selectMode = 'all';
        } else {
          const selectedGeometry = vm.getSelectedGeometry(f);
          if (!selectedGeometry) {
            selectMode = 'none';
          } else if (!(selectedGeometry instanceof Point)) {
            selectMode = 'partial';
          } else {
            selectMode = 'none';
          }
        }

        const baseStyle = vm.map.cacheStyle(
          (cachedFeature) => {
            if (selectMode === 'partial') {
              return [
                new Style({
                  fill: new Fill({
                    color: vm.getStyleProperty(
                      cachedFeature,
                      'fillColour',
                      'rgba(255, 255, 255, 0.2)',
                      tool,
                    ),
                  }),
                  stroke: new Stroke({
                    color: vm.getStyleProperty(
                      cachedFeature,
                      'colour',
                      'rgba(0,0,0,1.0)',
                      tool,
                    ),
                    width:
                      2 * vm.getStyleProperty(cachedFeature, 'size', 1, tool),
                  }),
                }),
                new Style({
                  geometry(geometryFeature) {
                    return vm.getSelectedGeometry(geometryFeature);
                  },
                  fill: new Fill({
                    color: vm.getStyleProperty(
                      f,
                      'selectedFillColour',
                      'rgba(255, 255, 255, 0.2)',
                      tool,
                    ),
                  }),
                  stroke: new Stroke({
                    color: vm.getStyleProperty(
                      cachedFeature,
                      'selectedColour',
                      '#2199e8',
                      tool,
                    ),
                    width: 2 * vm.getStyleProperty(f, 'size', 1, tool) + 2,
                  }),
                }),
                new Style({
                  geometry(geometryFeature) {
                    //console.log("===============" + f.get('label'))
                    return vm.getSelectedGeometry(geometryFeature);
                  },
                  stroke: new Stroke({
                    color: '#ffffff',
                    width:
                      2 * vm.getStyleProperty(cachedFeature, 'size', 1, tool),
                  }),
                }),
              ];
            } else if (selectMode === 'all') {
              return [
                new Style({
                  fill: new Fill({
                    color: vm.getStyleProperty(
                      f,
                      'selectedFillColour',
                      'rgba(255, 255, 255, 0.2)',
                      tool,
                    ),
                  }),
                  stroke: new Stroke({
                    color: vm.getStyleProperty(
                      f,
                      'selectedColour',
                      '#2199e8',
                      tool,
                    ),
                    width: 2 * vm.getStyleProperty(f, 'size', 1, tool) + 2,
                  }),
                }),
                new Style({
                  stroke: new Stroke({
                    color: '#ffffff',
                    width: 2 * vm.getStyleProperty(f, 'size', 1, tool),
                  }),
                }),
              ];
            } else {
              return new Style({
                fill: new Fill({
                  color: vm.getStyleProperty(
                    f,
                    'fillColour',
                    'rgba(255, 255, 255, 0.2)',
                    tool,
                  ),
                }),
                stroke: new Stroke({
                  color: vm.getStyleProperty(
                    f,
                    'colour',
                    'rgba(0,0,0,1.0)',
                    tool,
                  ),
                  width: 2 * vm.getStyleProperty(f, 'size', 1, tool),
                }),
              });
            }
          },
          f,
          ['size', 'colour'],
          selectMode,
        );

        //get type icon style
        let typeIconStyle = null;
        if (!vm.getStyleProperty(f, 'typeIcon', false, tool)) {
          return baseStyle;
        }
        //draw typeSymbol along the line.
        //does not support geometry select mode

        if (f['typeIconStyle']) {
          const diffs =
            vm.map.getScale() / f['typeIconMetadata']['points']['scale'];
          const typeIconTint =
            f['typeIconTint'] ||
            f.get('typeIconTint') ||
            tool['typeIconTint'] ||
            'default';
          if (diffs >= 0.5 && diffs <= 1.5) {
            ({ typeIconStyle } = f);
            if (typeIconTint !== f['typeIconMetadata']['points']['tint']) {
              const newStyle = [];
              const src = vm.map.getBlob(
                f,
                ['typeIcon', 'typeIconTint', 'typeIconDims'],
                tints || {},
              );
              if (!src) {
                return baseStyle;
              }

              $.each(typeIconStyle, (index, item) => {
                newStyle.push(
                  new Style({
                    geometry: item.getGeometry(),
                    image: new Icon({
                      src,
                      rotation: item.getImage().getRotation(),
                      rotateWithView: item.getImage().getRotateWithView(),
                    }),
                  }),
                );
              });
              f['typeIconStyle'] = newStyle;
              f['typeIconMetadata']['points']['tint'] = typeIconTint;
              typeIconStyle = newStyle;
            }
          } else {
            f['typeIconMetadata']['points'] = false;
          }
        }
        if (!typeIconStyle) {
          let linestring;
          if (f.getGeometry() instanceof Polygon) {
            linestring = new LineString(f.getGeometry().getCoordinates()[0]);
          } else if (f.getGeometry() instanceof LineString) {
            linestring = f.getGeometry();
          } else {
            return baseStyle;
          }

          const src = vm.map.getBlob(
            f,
            ['typeIcon', 'typeIconTint', 'typeIconDims'],
            tints || {},
          );
          if (!src) {
            return baseStyle;
          }

          typeIconStyle = [];
          let currentSegmentMetadata = null;
          let metadata = f['typeIconMetadata'];
          if (!metadata) {
            metadata = {};
            f['typeIconMetadata'] = metadata;
          }
          let perimeter = 0;
          if (!metadata['segments']) {
            const segmentsMetadata = [];
            linestring.forEachSegment((start, end) => {
              currentSegmentMetadata = {
                length: vm.measure.getLength([start, end]),
                rotation:
                  -1 * Math.atan2(end[1] - start[1], end[0] - start[0]) +
                  (Number(Math.PI) * 1) / 4,
              };
              segmentsMetadata.push(currentSegmentMetadata);
              perimeter += currentSegmentMetadata['length'];
            });
            metadata['perimeter'] = perimeter;
            metadata['closed'] =
              linestring.getFirstCoordinate()[0] ===
                linestring.getLastCoordinate()[0] &&
              linestring.getFirstCoordinate()[1] ===
                linestring.getLastCoordinate()[1];
            //get the position of each segment's end point in overall linestring
            let len = 0;
            $.each(segmentsMetadata, (index, segmentMetadata) => {
              len += segmentMetadata['length'];
              segmentMetadata['position'] = len / perimeter;
            });
            metadata['segments'] = segmentsMetadata;
          }
          if (!metadata['points']) {
            const pointsMetadata = {};
            const iconSize = tool['typeIconDims']
              ? tool['typeIconDims'][0]
              : 48;
            pointsMetadata['scale'] = vm.map.getScale();
            const perimeterInPixels = Math.trunc(
              (metadata['perimeter'] / (pointsMetadata['scale'] * 1000)) *
                1000 *
                DPMM,
            );
            if (perimeterInPixels < iconSize) {
              pointsMetadata['symbolSize'] = 1;
              pointsMetadata['symbolPercentage'] = 0.5;
            } else if (perimeterInPixels < iconSize * 2) {
              pointsMetadata['symbolSize'] = 2;
              pointsMetadata['symbolPercentage'] = metadata['closed'] ? 0.5 : 1;
            } else {
              pointsMetadata['symbolSize'] = Math.trunc(
                perimeterInPixels / (iconSize * 2),
              ); //each symbol occupy 2 times symbol size
              pointsMetadata['symbolPercentage'] =
                1 / pointsMetadata['symbolSize'];
              if (!metadata['closed']) {
                //geomoetry is not closed, drop a symbol at the end
                pointsMetadata['symbolSize'] = pointsMetadata['symbolSize'] + 1;
              }
            }
            pointsMetadata['tint'] =
              f['typeIconTint'] ||
              f.get('typeIconTint') ||
              tool['typeIconTint'] ||
              'default';
            metadata['points'] = pointsMetadata;
          }
          const { symbolSize, symbolPercentage } = metadata.points;
          if (symbolSize === 1) {
            const segmentIndex = metadata['segments'].findIndex((segment) => {
              return segment.position >= symbolPercentage;
            });

            typeIconStyle.push(
              new Style({
                geometry: new Point(
                  linestring.getCoordinateAt(symbolPercentage),
                ),
                image: new Icon({
                  src,
                  rotation: metadata['segments'][segmentIndex]['rotation'],
                  rotateWithView: true,
                }),
              }),
            );
          } else {
            let segmentIndex = 0;
            currentSegmentMetadata = metadata['segments'][segmentIndex];
            let symbolPoints = [];
            let fraction;
            for (let i = 0; i <= symbolSize; i++) {
              if (
                i === symbolSize ||
                currentSegmentMetadata['position'] < i * symbolPercentage
              ) {
                typeIconStyle.push(
                  new Style({
                    geometry: new MultiPoint(symbolPoints),
                    image: new Icon({
                      src,
                      rotation: currentSegmentMetadata['rotation'],
                      rotateWithView: true,
                    }),
                  }),
                );
                if (i === symbolSize) {
                  break;
                }
                segmentIndex += 1;
                currentSegmentMetadata = metadata['segments'][segmentIndex];
                symbolPoints = [];
              }
              fraction = Math.min(Math.max(i * symbolPercentage, 0), 1);
              symbolPoints.push(linestring.getCoordinateAt(fraction));
            }
          }
          f['typeIconStyle'] = typeIconStyle;
        }
        return baseStyle.concat(typeIconStyle);
      };
    },
    initFeature(feature) {
      const tool = feature.get('toolName')
        ? this.getTool(feature.get('toolName'))
        : false;

      if (tool) {
        feature.setStyle(tool.style);
      }
    },
    initialiseMapInteractions() {
      const vm = this;
      const { map } = this;

      // collection to store all annotation features
      this.features.on('add', (ev) => {
        const tool = vm.getTool(ev.element.get('toolName'));

        if (tool.onAdd) {
          tool.onAdd(ev.element);
        }
        vm.debouncedRotateAll();
      });
      this.features.on('remove', () => {
        vm.debouncedRotateAll();
      });

      this.featureOverlay = new VectorLayer({
        source: new VectorSource({
          features: this.features,
        }),
      });

      this.featureOverlay.set('id', 'annotations');
      this.featureOverlay.set('name', 'My Drawing');
      // collection for tracking selected features

      // the following interacts are bundled into the Select and Edit tools.
      // main difference is that Select allows movement of whole features around the map,
      // whereas Edit is for movement of individual nodes

      this.ui.translateInter = this.translateInterFactory()();
      this.ui.dragSelectInter = this.dragSelectInterFactory()();
      this.ui.polygonSelectInter = this.polygonSelectInterFactory()();
      this.ui.selectInter = this.selectInterFactory()();
      this.ui.keyboardInter = this.keyboardInterFactory()();
      this.ui.modifyInter = this.modifyInterFactory()();

      // load default tools
      this.ui.defaultPan = {
        name: 'Pan',
        icon: 'fa-hand-paper-o',
        cursor: ['-webkit-grab', '-moz-grab'],
        scope: ['annotation'],
        keepSelection: true,
        interactions: [
          map.dragPanInter,
          map.doubleClickZoomInter,
          map.keyboardPanInter,
          map.keyboardZoomInter,
        ],
        /*
        comments:[
          {
              name:"Tips",
              description:[
                  "Pan on the map using keyboard or mouse",
                  "Zoom the map using keyboard or mouse"
              ]
          }
        ]
        */
      };
      this.ui.editStyle = {
        name: 'Edit Style',
        icon: 'fa-pencil-square-o',
        scope: ['annotation'],
        interactions: [this.ui.dragSelectInter, this.ui.selectInter],
        onSet() {
          vm.ui.dragSelectInter.setMulti(false);
          vm.ui.selectInter.setMulti(false);
        },
        comments: [
          {
            name: 'Tips',
            description: ['Edit selected text node'],
          },
        ],
      };
      this.ui.defaultSelect = {
        name: 'Select',
        icon: 'fa-mouse-pointer',
        scope: ['annotation'],
        keepSelection: true,
        interactions: [
          this.ui.keyboardInter,
          this.ui.dragSelectInter,
          this.ui.polygonSelectInter,
          this.ui.selectInter,
          this.ui.translateInter,
        ],
        onSet() {
          vm.ui.dragSelectInter.setMulti(true);
          vm.ui.selectInter.setMulti(true);
        },
        comments: [
          {
            name: 'Tips',
            description: [
              "Select all features using shortcut key 'Ctrl + A'",
              'Select features using mouse.',
              "Hold 'Ctrl' to enable polygon selection",
              "Delete selected features using key 'Del'",
            ],
          },
        ],
      };
      this.ui.defaultEdit = {
        name: 'Edit Geometry',
        icon: 'fa-pencil',
        scope: ['annotation'],
        interactions: [
          this.ui.keyboardInter,
          this.ui.selectInter,
          this.ui.dragSelectInter,
          this.ui.modifyInter,
        ],
        onSet() {
          vm.ui.dragSelectInter.setMulti(false);
          vm.ui.selectInter.setMulti(false);
        },
        comments: [
          {
            name: 'Tips',
            description: ['Edit annotation features'],
          },
        ],
      };
      this.tools = [
        this.ui.defaultPan,
        this.ui.defaultSelect,
        this.ui.defaultEdit,
        this.ui.editStyle,
      ];

      const noteStyleCache = {};
      const noteStyle = function (res) {
        let f = this;
        if (res) {
          f = res;
        }
        let url;
        if (f) {
          url = vm.getNoteUrl(f.get('note'));
        } else {
          return null;
        }
        const tint = f['tint'] || f.get('tint') || 'notselected';
        if (!noteStyleCache[url]) {
          noteStyleCache[url] = [];
        }
        if (!noteStyleCache[url][tint]) {
          const color = tint === 'selected' ? '#70BDF0' : undefined;
          noteStyleCache[url][tint] = new Style({
            image: new Icon({
              anchorOrigin: 'bottom-left',
              anchor: [0, 0],
              color,
              src: url,
            }),
          });
        }
        return noteStyleCache[url][tint];
      };
      this.ui.defaultText = {
        name: 'Text Note',
        icon: 'fa-comment',
        style: noteStyle,
        interactions: [vm.pointDrawFactory()],
        showName: true,
        scope: ['annotation'],
        onAdd(f) {
          f.getGeometry().defaultGetExtent =
            f.getGeometry().defaultGetExtent || f.getGeometry().getExtent;
          f.getGeometry().getExtent = function () {
            // TODO for functional testing: Investigate whether Text Note selection should use
            // getNoteExtent() instead of the geometry's default extent.
            if (vm.selecting) {
              return vm.getNoteExtent(f);
            } else {
              return this.defaultGetExtent();
            }
          };
          if (f.get('note')) {
            return;
          }
          f.set('note', $.extend({}, vm.note));
        },
        comments: [
          {
            name: 'Tips',
            description: ['Create a text note and place it into map.'],
          },
        ],
      };

      const customAdd = function (f) {
        if (!f.get('size')) {
          f.set('size', vm.size);
        }
        if (!f.get('colour')) {
          f.set('colour', vm.colour);
        }
      };

      const customPointAdd = function (f) {
        if (!f.get('shape')) {
          f.set('shape', vm.shape);
        }
        if (!f.get('colour')) {
          f.set('colour', vm.colour);
        }
      };

      this.ui.defaultPoint = {
        name: 'Custom Point',
        icon(feature) {
          if (feature) {
            //  console.log(vm.features);
            return vm.pointShapesMap[feature.get('shape')][0];
          } else {
            // TODO: This was always returning ''. Double check during functional testing
            // return ('../../assets/symbols/fire/custom_point.svg', '');
            return '../../assets/symbols/fire/custom_point.svg';
          }
        },
        interactions: [this.pointDrawFactory()],
        showName: true,
        scope: ['annotation'],
        onAdd: customPointAdd,
        style: vm.getIconStyleFunction(vm.tints),
        sketchStyle() {
          const feat = this;

          feat.set('shape', vm.shape, true);
          feat.set('colour', vm.colour, true);
          const style = vm.map.cacheStyle(
            (cachedFeature) => {
              const src = vm.map.getBlob(
                cachedFeature,
                ['icon', 'tint'],
                vm.tints || {},
              );
              if (!src) {
                return false;
              }
              const rot = cachedFeature.get('rotation') || 0.0;
              return new Style({
                image: new Icon({
                  src,
                  scale: 0.5,
                  rotation: rot,
                  rotateWithView: true,
                }),
              });
            },
            feat,
            ['icon', 'tint', 'rotation'],
          );

          return style;
        },
        tint(feature) {
          const shape = feature.get('shape');
          const colour = feature.get('colour');
          if (shape) {
            return vm.getCustomPointTint(shape, [null, colour]);
          } else {
            return 'default';
          }
        },
        selectedTint(feature) {
          // console.log("Custom Point defaultPoint selectedTint");
          const shape = feature.get('shape');
          if (shape) {
            return vm.getCustomPointTint(shape, ['#2199e8', '#2199e8']);
          } else {
            return 'selected';
          }
        },
        comments: [
          {
            name: 'Tips',
            description: ['Create a customized point and place it in map. '],
          },
        ],
      };

      this.ui.defaultLine = {
        name: 'Custom Line',
        icon: `${iDSpriteSvg}#icon-line`,
        interactions: [this.linestringDrawFactory()],
        showName: true,
        scope: ['annotation'],
        onAdd: customAdd,
        style: vm.getVectorStyleFunc(this.tints),
        comments: [
          {
            name: 'Tips',
            description: [
              'Draw a line on map',
              "Hold down the 'SHIFT' key during drawing to enable freehand mode. ",
            ],
          },
        ],
      };

      this.ui.defaultPolygon = {
        name: 'Custom Area',
        icon: `${iDSpriteSvg}#icon-area`,
        interactions: [this.polygonDrawFactory()],
        showName: true,
        scope: ['annotation'],
        onAdd: customAdd,
        style: vm.getVectorStyleFunc(this.tints),
        measureLength: true,
        measureArea: true,
        comments: [
          {
            name: 'Tips',
            description: [
              'Draw a polygon on map',
              "Hold down the 'SHIFT' key during drawing to enable freehand mode. ",
            ],
          },
        ],
      };

      const getFeatureInfo = function (feature) {
        const tool = vm.getTool(feature.get('toolName'));
        let { icon } = tool;
        if (typeof icon === 'function') {
          icon = icon(feature);
        }

        if (!icon) {
          return { name: tool.name };
        } else if (icon.startsWith('fa-')) {
          return { name: tool.name, icon: `fa ${icon}` };
        } else if (icon.search('#') === -1) {
          // plain svg/image
          return { name: tool.name, img: icon };
        } else {
          // svg reference
          return { name: tool.name, svg: icon };
        }
      };

      // add annotations layer to catalogue list
      this.catalogue.catalogue.push({
        type: 'Annotations',
        id: 'annotations',
        name: 'My Drawing',
        getFeatureInfo,
      });

      this.measure.register('annotations', this.features);

      this.annotationStatus.phaseEnd('initialize');

      this.annotationStatus.phaseBegin(
        'load_features',
        10,
        'Load saved features',
      );
      const savedFeatures = geojson.readFeatures(this.state.annotations);
      this.annotationStatus.phaseEnd('load_features');

      this.annotationStatus.phaseBegin(
        'gk-init',
        40,
        "Listen 'gk-init' event",
        true,
        true,
      );

      // TODO: Do we need to check the readiness of other components for this code to succeed?
      //   this.$on('gk-init', function () {
      this.annotationStatus.phaseEnd('gk-init');

      this.annotationStatus.phaseBegin(
        'import_features',
        10,
        'Import features',
      );
      if (savedFeatures) {
        //set feature style

        $.each(savedFeatures, (index, feature) => {
          if (!feature.get('id')) {
            vm.drawingSequence += 1;
            feature.set('id', vm.drawingSequence);
          }
          vm.initFeature(feature);
        });
        this.features.extend(savedFeatures);
      }
      this.annotationStatus.phaseEnd('import_features');

      this.annotationStatus.phaseBegin('init_tools', 20, 'Initialize tools');
      //initialize tool's interaction
      $.each(vm.tools, (_, tool) => {
        $.each(tool.interactions, (subindex, interact) => {
          if (typeof interact === 'function') {
            tool.interactions[subindex] = interact(tool);
          }
        });
        tool.keepSelection =
          tool.keepSelection === undefined ? false : tool.keepSelection;
        tool.selectMode =
          tool.selectMode === undefined ? 'feature' : tool.selectMode;
        if (!tool.label) {
          tool.label = tool.name;
        }
      });
      vm.annotationTools = this.tools.filter((t) => {
        return t.scope && t.scope.includes('annotation');
      });
      vm.setDefaultTool('annotations', 'Edit');
      this.annotationStatus.phaseEnd('init_tools');
      //   });

      const annotationsStore = useAnnotationsStore();
      annotationsStore.setComponent(vm);
    },
  },
};
</script>

<style>
.notecontent {
  width: 100%;
  height: 100px;
  resize: both;
  background-repeat: no-repeat;
  background-position: right bottom;
}
.canvaspane {
  overflow: hidden;
  width: 100px;
  height: 40vh;
}
.row.resetmargin {
  margin: 0px;
}
.resetmargin .small-6.rightmargin {
  margin-right: 1px;
}
.resetmargin .small-6 {
  margin-right: -1px;
  padding-right: 1px;
}
.resetmargin .expanded.button {
  margin-bottom: 2px;
}
.fa.red {
  color: #b43232;
}
.pointshape {
  padding-left: 5px;
  padding-right: 5px;
}
</style>
