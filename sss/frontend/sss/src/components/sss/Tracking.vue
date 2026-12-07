<template>
  <div id="menu-tab-tracking" class="tabs-panel">
    <div class="row collapse">
      <div class="columns">
        <ul id="tracking-tabs" class="tabs">
          <li class="tabs-title is-active">
            <a class="label" aria-selected="true">Resource Tracking</a>
          </li>
        </ul>
      </div>
    </div>
    <div id="tracking-tab-panels" class="row collapse">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="tracking-tabs">
          <div v-cloak id="tracking-list-tab" class="tabs-panel is-active">
            <div id="tracking-list-controller-container">
              <div class="tool-slice row collapse">
                <div class="small-12">
                  <!-- TODO: Older filters 
                <div class="expanded button-group">
                  <a
v-for="(t, index) in tools | filterIf 'showName' undefined" :key="index" class="button button-tool" :class="{'selected': t.name == annotations.tool.name}"
                    @click="annotations.setTool(t)" :title="t.label">{{{ annotations.icon(t) }}}</a>
                </div>
                <div class="row resetmargin">
                  <div v-for="(t, index) in tools | filterIf 'showName' true" :key="index" class="small-6" :class="{'rightmargin': index % 2 === 0}" >
                    <a
class="expanded secondary button" :class="{'selected': t.name == annotations.tool.name}" @click="annotations.setTool(t)"
                      :title="t.label">{{{ annotations.icon(t) }}} {{ t.label }}</a>
                  </div>
                </div>
                --></div>
              </div>
              <div class="row">
                <div class="small-9 columns">
                  <div class="row">
                    <div class="switch tiny">
                      <input
                        id="resourcesInViewport"
                        class="switch-input"
                        type="checkbox"
                        :checked="viewportOnly"
                        @change="toggleViewportOnly"
                      />
                      <label class="switch-paddle" for="resourcesInViewport">
                        <span class="show-for-sr">Viewport resources only</span>
                      </label>
                    </div>
                    <label for="resourcesInViewport" class="side-label"
                      >Restrict to viewport ({{ extentFeaturesSize }}/{{
                        featurelistSize
                      }})</label
                    >
                  </div>
                </div>
                <div
                  class="small-3 columns"
                  style="text-align: right; padding-right: 0px"
                >
                  <span
                    style="cursor: pointer"
                    @click="showToggles = !showToggles"
                    ><i
                      class="fa {{showToggles?'fa-angle-double-up':'fa-angle-double-down'}}"
                      aria-hidden="true"
                    ></i>
                    Toggles</span
                  >
                </div>
              </div>
              <div v-show="showToggles">
                <div class="row">
                  <div class="switch tiny">
                    <input
                      id="toggleDBCAResourceLabels"
                      class="switch-input"
                      type="checkbox"
                      :disabled="clippedOnly"
                      :checked="showDBCAResource"
                      @change="showDBCAResource = !showDBCAResource"
                    />
                    <label class="switch-paddle" for="toggleDBCAResourceLabels">
                      <span class="show-for-sr">Show DBCA Resources</span>
                    </label>
                  </div>
                  <label for="toggleDBCAResourceLabels" class="side-label"
                    >Show DBCA Resources</label
                  >
                </div>

                <div class="row">
                  <div class="switch tiny">
                    <input
                      id="toggleDFESResourceLabels"
                      class="switch-input"
                      type="checkbox"
                      :disabled="clippedOnly"
                      :checked="showDFESResource"
                      @change="showDFESResource = !showDFESResource"
                    />
                    <label class="switch-paddle" for="toggleDFESResourceLabels">
                      <span class="show-for-sr">Show DFES Resources</span>
                    </label>
                  </div>
                  <label for="toggleDFESResourceLabels" class="side-label"
                    >Show DFES Resources</label
                  >
                </div>

                <div class="row">
                  <div class="switch tiny">
                    <input
                      id="toggleOtherExternalResourceLabels"
                      class="switch-input"
                      type="checkbox"
                      :disabled="clippedOnly"
                      :checked="showOtherExternalResource"
                      @change="
                        showOtherExternalResource = !showOtherExternalResource
                      "
                    />
                    <label
                      class="switch-paddle"
                      for="toggleOtherExternalResourceLabels"
                    >
                      <span class="show-for-sr"
                        >Show Other Aviation Resources</span
                      >
                    </label>
                  </div>
                  <label for="toggleDBCAResourceLabels" class="side-label"
                    >Show Other Aviation Resources</label
                  >
                </div>

                <div class="row">
                  <div class="switch tiny">
                    <input
                      id="toggleResourceLabels"
                      class="switch-input"
                      type="checkbox"
                      :checked="resourceLabels"
                      :disabled="featureLabelDisabled"
                      @change="toggleResourceLabels"
                    />
                    <label class="switch-paddle" for="toggleResourceLabels">
                      <span class="show-for-sr">Display resource labels</span>
                    </label>
                  </div>
                  <label for="toggleResourceLabels" class="side-label"
                    >Display resource labels</label
                  >
                </div>

                <div class="row">
                  <div class="switch tiny">
                    <input
                      id="toggleResourceDirections"
                      class="switch-input"
                      type="checkbox"
                      :checked="resourceDirections"
                      :disabled="featureDirDisabled"
                      @change="toggleResourceDirections"
                    />
                    <label class="switch-paddle" for="toggleResourceDirections">
                      <span class="show-for-sr"
                        >Display resource directions</span
                      >
                    </label>
                  </div>
                  <label for="toggleResourceDirections" class="side-label"
                    >Display resource directions</label
                  >
                </div>

                <div class="row">
                  <div class="switch tiny">
                    <input
                      id="toggleResourceInfo"
                      class="switch-input"
                      type="checkbox"
                      :disabled="!systemSetting.hoverInfoSwitchable"
                      :checked="systemSetting.hoverInfo"
                      @change="systemSetting.toggleHoverInfo"
                    />
                    <label class="switch-paddle" for="toggleResourceInfo">
                      <span class="show-for-sr"
                        >Display hovering resource info</span
                      >
                    </label>
                  </div>
                  <label for="toggleResourceInfo" class="side-label"
                    >Display hovering resource info</label
                  >
                </div>

                <div class="row">
                  <div class="small-12">
                    <div class="columns">
                      <div class="row">
                        <div class="switch tiny">
                          <input
                            id="clippedResourceOnly"
                            v-model="clippedOnly"
                            class="switch-input"
                            :disabled="clippedFeatures.length === 0"
                            type="checkbox"
                            @change="updateCQLFilter()"
                          />
                          <label
                            class="switch-paddle"
                            for="clippedResourceOnly"
                          >
                            <span class="show-for-sr"
                              >Show saved selection</span
                            >
                          </label>
                        </div>
                        <label
                          for="clippedResourceOnly"
                          style="side-label"
                          class="side-label"
                          >Show saved selection
                        </label>
                        <a
                          class="button tiny secondary"
                          title="Save selection"
                          style="
                            margin-top:;
                            margin-bottom: 5px;
                            padding-top: 6px;
                            padding-left: 1px;
                            padding-right: 1px;
                            padding-bottom: 0;
                            border: 0;
                            height: 24px;
                            font-size: 0.73rem;
                            background-color: #2199e8;
                          "
                          :disabled="selectedFeaturesSize === 0"
                          @click="clipToSelection()"
                        >
                          Save selection ({{ selectedFeaturesSize }})
                        </a>
                        ({{ clippedFeatures.length }})
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="row collapse">
                <div class="small-6 columns">
                  <select
                    v-model="groupFilter"
                    name="select"
                    :disabled="clippedOnly"
                    @change="updateCQLFilter()"
                  >
                    <option value="" selected>All resources</option>
                    <option value="symbolid LIKE '%aircraft'">Aircraft</option>
                    <option value="symbolid LIKE '%comms_bus'">
                      Communications Bus
                    </option>
                    <option value="symbolid LIKE '%gang_truck'">
                      Gang Truck
                    </option>
                    <option value="symbolid LIKE '%heavy_duty'">
                      Heavy Duty
                    </option>
                    <option
                      value="(symbolid LIKE '%heavy_duty' OR symbolid LIKE '%gang_truck')"
                    >
                      Gang Truck and Heavy Duty
                    </option>
                    <option value="symbolid LIKE '%light_unit'">
                      Light Unit
                    </option>
                    <option
                      value="(symbolid LIKE '%dozer' OR symbolid LIKE '%grader' OR symbolid LIKE '%loader')"
                    >
                      Machinery
                    </option>
                    <option
                      value="(symbolid LIKE '%2_wheel_drive' OR symbolid LIKE '%4_wheel_drive_passenger' OR symbolid LIKE '%4_wheel_drive_ute')"
                    >
                      Other Light Fleet
                    </option>
                  </select>
                </div>
                <div class="small-6 columns">
                  <input
                    v-model="search"
                    type="search"
                    placeholder="Find a resource"
                    @keyup="updateFeatureFilter(500)"
                  />
                </div>
              </div>
              <div class="row">
                <div class="small-7">
                  <div class="columns">
                    <div class="row">
                      <div class="switch tiny">
                        <input
                          id="resourceHistory"
                          v-model="toggleHistory"
                          class="switch-input"
                          type="checkbox"
                          @change="clearHistory"
                        />
                        <label class="switch-paddle" for="resourceHistory">
                          <span class="show-for-sr">Query history</span>
                        </label>
                      </div>
                      <label for="resourceHistory" class="side-label"
                        >Query history</label
                      >
                    </div>
                  </div>
                </div>
                <div class="small-5">
                  <a
                    title="Zoom to selected"
                    class="button"
                    @click="map.zoomToSelected()"
                    ><i class="fa fa-search"></i
                  ></a>
                  <a
                    title="Download list as geoJSON"
                    class="button"
                    :href="`${selectRevision && env.resourceTrackingService}/devices/download`"
                    ><i class="fa fa-download"></i
                  ></a>
                  <!-- TODO: Without the v-if here it has an issues because downloadCsvUrl tries to access selectedFeatures before it's set -->
                  <a
                    v-if="selectedFeatures"
                    title="Download all or selected as CSV"
                    class="button"
                    :href="`${selectRevision && env.resourceTrackingService}/devices/download/?format=csv&${downloadCsvUrl}`"
                    target="_blank"
                    ><i class="fa fa-table"></i
                  ></a>
                </div>
              </div>
              <div v-show="toggleHistory" id="history-panel">
                <div class="row collapse tool-slice">
                  <div class="small-2">
                    <label for="historyFrom">From:</label>
                  </div>
                  <div class="small-5">
                    <DateTimeInput
                      id="historyFromDate"
                      v-model="historyFromDate"
                      class="span2"
                      placeholder="YYYY-MM-DD HH:mm"
                      :min="minDate"
                      :max="maxDate"
                      :disabled="historyRange !== '-1'"
                      readonly
                    />
                  </div>
                  <div class="small-5">
                    <select v-model="historyRange" name="select">
                      <option value="21001">Last hour</option>
                      <option value="21003">Last 3 hours</option>
                      <option value="21024">Last 24 hours</option>
                      <option value="31007">Last 7 days</option>
                      <option value="31030">Last 30 days</option>
                      <option value="-1">User Defined</option>
                    </select>
                  </div>
                </div>
                <div class="row collapse tool-slice">
                  <div class="small-2">
                    <label for="historyTo">To:</label>
                  </div>
                  <div class="small-5">
                    <DateTimeInput
                      id="historyToDate"
                      v-model="historyToDate"
                      class="span2"
                      placeholder="YYYY-MM-DD HH:mm"
                      :disabled="historyRange !== '-1'"
                      readonly
                    />
                  </div>
                  <div class="small-3"></div>
                  <div class="small-2">
                    <button
                      :disabled="queryHistoryDisabled"
                      class="button"
                      style="float: right"
                      @click="historyCQLFilter"
                    >
                      Go
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div
              id="tracking-list"
              class="layers-flexibleframe scroller"
              style="margin-left: -15px; margin-right: -15px"
            >
              <template v-for="(f, index) in featurelist" :key="index">
                <div
                  v-if="showFeature(f)"
                  class="row feature-row"
                  :class="{ 'feature-selected': isFeatureSelected(f) }"
                  @click="toggleSelect(f)"
                >
                  <div class="columns">
                    <a
                      v-if="
                        ['tracplus', 'dfes'].indexOf(
                          f.get('source_device_type'),
                        ) < 0
                      "
                      title="Edit resource"
                      :href="`${env.resourceTrackingService}}/devices/${f.get('id')}/update/`"
                      :target="env.resourceTrackingService"
                      class="button tiny secondary float-right"
                      @click.stop.prevent="editResource($event)"
                      ><i class="fa fa-pencil"></i
                    ></a>

                    <div class="feature-title">
                      <img
                        id="device-icon-{{f.get('id')}}"
                        class="feature-icon"
                        :src="featureIconSrc(f)"
                      />
                      {{ f.get('label') }}
                      <i
                        ><small>({{ ago(f.get('seen')) }})</small></i
                      >
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
// @ts-nocheck

import { debounce } from 'lodash-es';

import Feature from 'ol/Feature';
import Collection from 'ol/Collection';

import Text from 'ol/style/Text';
import Style from 'ol/style/Style';
import Stroke from 'ol/style/Stroke';
import Icon from 'ol/style/Icon';

import { containsCoordinate } from 'ol/extent';

import Point from 'ol/geom/Point';
import LineString from 'ol/geom/LineString';

import { editResource, getDateRange, nextDate, checkPermission } from '@/utils';

import env from '@/config/env';

import directionSvg from '@/assets/symbols/device/direction.svg';
import externalDSvg from '@/assets/symbols/device/external_d.svg';
import dfesGenericSvg from '@/assets/symbols/device/dfes_generic.svg';
import externalESvg from '@/assets/symbols/device/external_e.svg';

import { useActiveStore } from '@/stores/active';
import { useSystemSettingStore } from '@/stores/systemSetting';
import { useSettingsStore } from '@/stores/settings';
import { useAnnotationsStore } from '@/stores/annotations';
import { useLoadingStore } from '@/stores/loading';
import { useStateStore } from '@/stores/state';
import { useMapStore } from '@/stores/map';

import DateTimeInput from '@/components/forms/DateTimeInput.vue';
import { useInfoStore } from '@/stores/info';
import { useCatalogueStore } from '@/stores/catalogue';
import { useExportStore } from '@/stores/export';
import { useUserStore } from '@/stores/user';
import { assetUrl } from '@/utils/assets';

export default {
  store: {
    hintsHeight: 'layout.hintsHeight',
    screenHeight: 'layout.screenHeight',
    leftPanelHeadHeight: 'layout.leftPanelHeadHeight',
    activeMenu: 'activeMenu',
  },
  components: {
    DateTimeInput,
  },
  setup() {
    (directionSvg, externalDSvg, dfesGenericSvg, externalESvg);
  },
  data: function () {
    var fill = '#ff6600';
    var stroke = '#7c3100';
    return {
      env,
      trackingStatus: null,
      toggleHistory: false,
      showToggles: false,
      clippedOnly: false,
      search: '',
      groupFilter: '',
      sourceflag: 3,
      tools: [],
      historyRange: '21001',
      fields: [
        'id',
        'registration',
        'rin_display',
        'deviceid',
        'symbol',
        'district_display',
        'usual_driver',
        'callsign_display',
        'usual_location',
        'current_driver',
        'contractor_details',
        'source_device_type',
      ],
      features: new Collection(),
      extentFeaturesSize: 0,
      featureLabelDisabled: false,
      featureDirDisabled: false,
      clippedFeatures: [],
      historyFromDate: '',
      historyToDate: '',
      tints: {
        red: [
          [fill, '#ed2727'],
          [stroke, '#480000'],
        ],
        orange: [
          [fill, '#ff6600'],
          [stroke, '#562200'],
        ],
        yellow: [
          [fill, '#ffd700'],
          [stroke, '#413104'],
        ],
        green: [
          [fill, '#71c837'],
          [stroke, '#1b310d'],
        ],
        selected: [
          ['#000000', '#2199e8'],
          [stroke, '#2199e8'],
          [fill, '#ffffff'],
        ],
      },
      revision: 1,
      selectRevision: 1,
      featureCollection: null,
      rinSymbols: [
        'heavy duty',
        'gang truck',
        'dozer',
        'loader',
        'grader',
        'tender',
        'float',
      ],
    };
  },
  computed: {
    mapReady() {
      return useMapStore().ready;
    },
    annotationsReady() {
      return useAnnotationsStore().ready;
    },
    mapAndAnnotationsReady() {
      return this.mapReady && this.annotationsReady;
    },
    map() {
      return useMapStore()?.component;
    },
    active: function () {
      return useActiveStore().component;
    },
    whoami() {
      return useUserStore().whoami;
    },
    annotations: function () {
      return useAnnotationsStore().component;
    },
    info: function () {
      return useInfoStore().component;
    },
    systemSetting: function () {
      return useSystemSettingStore();
    },
    setting() {
      return useSettingsStore();
    },
    viewportOnly() {
      return this.setting?.viewportOnly;
    },
    resourceDirections() {
      return this.setting?.resourceDirections;
    },
    resourceLabels() {
      return this.setting?.resourceLabels;
    },
    catalogue: function () {
      return useCatalogueStore().component;
    },
    export: function () {
      return useExportStore().component;
    },
    loading: function () {
      return useLoadingStore();
    },
    minDate() {
      return moment().subtract(10, 'years').format('YYYY-MM-DD') + 'T00:00';
    },
    maxDate() {
      return moment().format('YYYY-MM-DD') + 'T23:59';
    },
    isTrackingMapLayerHidden: function () {
      return this.active?.isHidden(this.trackingMapLayer);
    },
    isHistoryMapLayerHidden: function () {
      return this.active?.isHidden(this.historyMapLayer);
    },
    selectedFeatures: function () {
      return this.annotations?.getSelectedFeatures('tracking');
    },
    selectedFeaturesSize: function () {
      return this.selectRevision && this.selectedFeatures?.getLength();
    },
    queryHistoryDisabled: function () {
      return !(
        this.selectRevision &&
        this.selectedFeatures &&
        this.selectedFeatures.getLength() &&
        this.historyFromDate !== ''
      );
    },
    showOtherExternalResource: {
      get: function () {
        return (this.sourceflag & 1) === 1;
      },
      set: function (show) {
        this.setSourceFlag(1, show);
      },
    },
    showDBCAResource: {
      get: function () {
        return (this.sourceflag & 2) === 2;
      },
      set: function (show) {
        this.setSourceFlag(2, show);
      },
    },
    showDFESResource: {
      get: function () {
        return (this.sourceflag & 4) === 4;
      },
      set: function (show) {
        this.setSourceFlag(4, show);
      },
    },
    trackingLayer: function () {
      return this.catalogue?.getLayer(env.resourceTrackingLiveLayer);
    },
    trackingMapLayer: function () {
      return this.map ? this.map.getMapLayer(this.trackingLayer) : undefined;
    },
    historyLayer: function () {
      return this.catalogue?.getLayer(env.resourceTrackingHistoryLayer);
    },
    historyMapLayer: function () {
      return this.map ? this.map.getMapLayer(this.historyLayer) : undefined;
    },
    featurelist: function () {
      try {
        return this.revision && this.featureCollection.getArray();
      } catch {
        return [];
      }
    },
    featurelistSize: function () {
      try {
        return this.revision && this.featureCollection.getLength();
      } catch {
        return 0;
      }
    },
    hasFeatureFilter: function () {
      return this.search && this.search.trim() ? true : false;
    },
    downloadCsvUrl() {
      var deviceFilter = '';
      if (this.selectedFeatures.getLength() > 0) {
        deviceFilter =
          'deviceid__in=' +
          this.selectedFeatures
            .getArray()
            .map(function (o) {
              return o.get('deviceid');
            })
            .join(',') +
          '';
      }
      // TODO: This console log just old debugging or useful for something?
      // console.log(deviceFilter);
      return deviceFilter;
    },
  },
  watch: {
    mapAndAnnotationsReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseTracking();
        }
      },
    },
    isTrackingMapLayerHidden: function (newValue, oldValue) {
      if (newValue === undefined || oldValue === undefined) {
        //layer is turned on or turned off
        return;
      } else if (this.map.resolution >= 0.003) {
        //label is turned on, but resolution is not less than 0.003
        return;
      } else {
        //label is enabled, hiding/showing tracking layer requires resetting the style text.
        this.trackingMapLayer.changed();
      }
    },
    isHistoryMapLayerHidden: function (newValue, oldValue) {
      if (newValue === undefined || oldValue === undefined) {
        //layer is turned on or turned off
        return;
      } else if (this.map.resolution >= 0.003) {
        //label is turned on, but resolution is not less than 0.003
        return;
      } else {
        //label is enabled, hiding/showing tracking layer requires resetting the style text.
        this.historyMapLayer.changed();
      }
    },
    resourceLabels: function () {
      this.showResourceLabelsOrDirections();
    },
    resourceDirections: function () {
      this.showResourceLabelsOrDirections();
    },
    toggleHistory: function () {
      this.adjustHeight();
    },
    showToggles: function () {
      this.adjustHeight();
    },
    sourceflag: function () {
      this.updateCQLFilter(1000);
    },
    historyRange: function () {
      this.changeHistoryRange();
    },
    historyFromDate: function () {
      this.changeHistoryFromDate();
    },
    historyToDate: function () {
      this.changeHistoryToDate();
    },
  },
  mounted() {
    const vm = this;
    vm.trackingStatus = this.loading.register(
      'tracking',
      'Resource Tracking Component',
    );
    vm.featureCollection = new Collection();

    vm.trackingStatus.phaseBegin('initialize', 20, 'Initialize');

    // TODO: Native DateTimeInput replacement currently used.
    // Review whether we want to restore:
    // - custom << and >> navigation arrows
    // - minuteStep behaviour
    // - any other Foundation Datepicker UX features
    //
    // Original code:
    //
    // $("#historyFromDate").fdatepicker({
    //   format: "yyyy-mm-dd hh:ii",
    //   disableDblClickSelection: true,
    //   leftArrow: "<<",
    //   rightArrow: ">>",
    //   startDate: moment().subtract(10, "years").format("YYYY-MM-DD") + " 00:00",
    //   endDate: moment().format("YYYY-MM-DD") + " 23:59",
    //   pickTime: true,
    //   minuteStep: 1,
    // });

    try {
      this._historyFromDatePicker = $('#historyFromDate').data().datepicker;
    } catch (ex) {
      console.log(ex);
      this._historyFromDatePicker = null;
    }

    // TODO: Native DateTimeInput replacement currently used.
    // Review whether we want to restore:
    // - custom << and >> navigation arrows
    // - minuteStep behaviour
    // - any other Foundation Datepicker UX features
    //
    // Original code:
    //
    // $("#historyToDate").fdatepicker({
    //   format: "yyyy-mm-dd hh:ii",
    //   disableDblClickSelection: true,
    //   leftArrow: "<<",
    //   rightArrow: ">>",
    //   startDate: moment().subtract(10, "years").format("YYYY-MM-DD") + " 00:00",
    //   endDate: moment().format("YYYY-MM-DD") + " 23:59",
    //   pickTime: true,
    //   minuteStep: 1,
    // });

    try {
      this._historyToDatePicker = $('#historyToDate').data().datepicker;
    } catch {
      this._historyToDatePicker = null;
    }

    this.changeHistoryRange();

    var resourceTrackingStyleFunc = function (layerId) {
      return function (feat, res) {
        //var feat = this;
        //var feat = res;
        // cache styles for performance
        var style = vm.map.cacheStyle(
          function (feat) {
            var src = vm.map.getBlob(feat, ['icon', 'tint'], vm.tints);

            if (!src) {
              return false;
            }
            return new Style({
              image: new Icon({
                src: src,
                scale: 0.5,
                snapToPixel: true,
              }),
              text: new Text({
                offsetX: 12,
                textAlign: 'left',
                font: '12px Helvetica,Roboto,Arial,sans-serif',
                stroke: new Stroke({
                  color: '#fff',
                  width: 4,
                }),
              }),
              stroke: new Stroke({
                color: [52, 101, 164, 0.6],
                width: 4.0,
              }),
            });
          },
          feat,
          ['icon', 'tint'],
        );
        if (style[0].getText && style[0].getText()) {
          if (
            res < 0.003 &&
            vm.resourceLabels &&
            !vm.active?.isHidden(vm.map.getMapLayer(layerId))
          ) {
            style[0].getText().setText(feat.get('label'));
          } else {
            style[0].getText().setText('');
          }
        }
        if (res < 0.003 && vm.resourceDirections) {
          var heading = feat.get('heading');
          var speed = feat.get('velocity');
          if (heading !== undefined && (heading !== 0 || speed !== 0)) {
            //style.getImage().setRotation( (heading + 90) / 180 * Math.PI )
            if (!vm.styleWithDirection) {
              vm.styleWithDirection = style.concat([
                new Style({
                  image: new Icon({
                    src: directionSvg,
                    scale: 1,
                    snapToPixel: true,
                  }),
                }),
              ]);
            } else {
              vm.styleWithDirection[0] = style[0];
            }
            vm.styleWithDirection[1]
              .getImage()
              .setRotation((heading / 180) * Math.PI);
            return vm.styleWithDirection;
          }
        }
        return style;
      };
    };

    var deviceLabel = function (device) {
      var name;

      //var callsign_display = device.get('callsign_display');
      var callsign = device.get('callsign');
      var registration = device.get('registration');
      /*if (!district || district == 'Aviation' || district == 'Other'){
			if (!callsign_display || rin_symbols.indexOf(symbol) === -1){
                name = registration
            } else {
                name = callsign_display +' '+ registration
            }
        } else {
	    if (!callsign_display || rin_symbols.indexOf(symbol) === -1){
                name = district +' '+ registration
            } else {
                name = callsign_display +' '+ registration
            }
        }
        return name*/
      //name = callsign_display +' '+ registration
      name = callsign + ' ' + registration;
      name = name.replace('null', '');
      return name;
    };

    var addResourceFunc = function (styleFunc) {
      return function (f) {
        var now = moment();
        var timestamp = moment(f.get('seen'));
        var tint = 'red';
        if (now.diff(timestamp, 'hours') < 24) {
          tint = 'orange';
        }
        if (now.diff(timestamp, 'hours') < 3) {
          tint = 'yellow';
        }
        if (now.diff(timestamp, 'hours') < 1) {
          tint = 'green';
        }
        if (f.get('source_device_type') === 'dfes') {
          f.set('icon', [externalDSvg, dfesGenericSvg], true);
        } else if (f.get('source_device_type') === 'tracplus') {
          f.set(
            'icon',
            [
              externalESvg,
              assetUrl(
                `../../assets/symbols/device/${f.get('symbolid')}.svg`,
                import.meta.url,
              ),
            ],
            true,
          );
        } else {
          f.set(
            'icon',
            assetUrl(
              `../../assets/symbols/device/${f.get('symbolid')}.svg`,
              import.meta.url,
            ),
            true,
          );
        }
        f.set('tint', tint, true);
        f.set('originalTint', tint, true);
        f.set('label', deviceLabel(f), true);
        f.set('time', timestamp.toLocaleString(), true);
        // Set a different vue template for rendering
        f.set('partialId', 'resourceInfo', true);
        // Set id for select tools
        f.set('selectId', f.get('deviceid'), true);
        f.setStyle(styleFunc, true);
      };
    };

    var deviceExtraHoverLabel = function (device) {
      var symbol = device.get('symbol');
      var returnLabel = '';
      var callsignLabel = '';
      var callsignDisplay = device.get('callsign_display');
      var currentDriverLabel = '';
      var uLabel = '';
      var currentDriver = ' ' + (device.get('current_driver') || '');
      var usualDriver = ' ' + (device.get('usual_driver') || '');
      var usualLocation = ' ' + (device.get('usual_location') || '');
      var contractorLabel =
        'Contractor: ' + (device.get('contractor_details') || '');

      // Set "Callsign" Label for "Light vehicles" (no RIN)

      if (callsignDisplay && this.rinSymbols.indexOf(symbol) === -1) {
        callsignLabel = 'Callsign: ' + callsignDisplay;
      }

      // Set "Usual" Label
      if (usualDriver != ' ') {
        uLabel += 'Usual driver:' + usualDriver;
        if (usualLocation != ' ') {
          uLabel += ', Location:' + usualLocation;
        }
      } else if (usualLocation != ' ') {
        uLabel += 'Usual location:' + usualLocation;
      }

      // Set "Current" Label
      if (currentDriver != ' ') {
        currentDriverLabel += 'Current driver:' + currentDriver;
      }

      // Generate Full Label
      if (callsignLabel != '') {
        returnLabel += callsignLabel;
      }
      if ((callsignLabel != '') & (currentDriverLabel != '')) {
        returnLabel += '<br>' + currentDriverLabel;
      } else if (currentDriverLabel != '') {
        returnLabel += currentDriverLabel;
      }
      if ((currentDriverLabel != '' || callsignLabel != '') && uLabel != '') {
        returnLabel += '<br>' + uLabel;
      } else if (uLabel != '') {
        returnLabel += uLabel;
      }
      if (
        (currentDriverLabel != '' || uLabel != '') &&
        contractorLabel != 'Contractor: '
      ) {
        returnLabel += '<br>' + contractorLabel;
      } else if (contractorLabel != 'Contractor: ') {
        returnLabel += contractorLabel;
      }

      return returnLabel;
    };

    vm.trackingStatus.phaseBegin(
      'load_resources',
      30,
      'Load resources',
      false,
      true,
    );

    var _addResourceFunc = addResourceFunc(
      resourceTrackingStyleFunc(env.resourceTrackingLiveLayer),
    );

    useStateStore().fixedLayers.push(
      {
        type: 'WFSLayer',
        // name: 'Resource Tracking',
        name: 'DBCA Resource Tracking (Live)',
        id: env.resourceTrackingLiveLayer,
        features: vm.featureCollection,
        cql_filter: vm.getSourceFilter(),
        getFeatureInfo: function (f) {
          var extraDeviceLabel = deviceExtraHoverLabel(f);
          return {
            name: f.get('label'),
            img: vm.map.getBlob(f, ['icon', 'tint']),
            comments:
              '(' +
              vm.ago(f.get('seen')) +
              ' ago, Heading:' +
              f.get('heading') +
              '&deg;)<br>' +
              extraDeviceLabel,
          };
        },
        refresh: 60,
        onerror: function (status, message) {
          vm.trackingStatus.phaseFailed(
            'load_resources',
            status + ' : ' + message,
          );
        },
        onload: function (loadType, vectorSource, features) {
          function processResources() {
            $.each(features, function (index, f) {
              _addResourceFunc(f);
            });

            if (vm.selectedFeatures.getLength() > 0) {
              var loadedFeature;
              for (
                var index = vm.selectedFeatures.getLength() - 1;
                index >= 0;
                index--
              ) {
                var f = vm.selectedFeatures.item(index);
                loadedFeature = features.find(function (f1) {
                  return f1.get('deviceid') === f.get('deviceid');
                });
                if (loadedFeature) {
                  vm.selectedFeatures.setAt(index, loadedFeature);
                } else {
                  vm.selectedFeatures.removeAt(index);
                }
              }
            }

            vm.features.clear();
            vm.features.extend(features.sort(vm.featureOrder));
            vm.updateViewport(0);
            vm.updateFeatureFilter(0);
            //remove nonexisted deviceid from clippedFeatures
            if (loadType === 'querySavedSelection') {
              for (
                let index = vm.clippedFeatures.length - 1;
                index >= 0;
                index--
              ) {
                if (
                  !features.find(function (f) {
                    return f.get('deviceid') === vm.clippedFeatures[index];
                  })
                ) {
                  vm.clippedFeatures.splice(index, 1);
                }
              }
            }
            vm.trackingStatus.phaseEnd('load_resources');
          }

          if (
            (vm.whoami.editVehicle === null ||
              vm.whoami.editVehicle === undefined) &&
            features.length > 0
          ) {
            var f = features.find(function (f) {
              return f.get('source_device_type') != 'tracplus';
            });
            if (f) {
              checkPermission(
                env.resourceTrackingService +
                  '/devices/' +
                  f.get('id') +
                  '/update/',
                'GET',
                function (allowed) {
                  vm.whoami.editVehicle = allowed;

                  processResources();
                },
              );
            } else {
              processResources();
            }
          } else {
            processResources();
          }
        },
      },
      {
        type: 'WFSLayer',
        // name: 'Resource Tracking History',
        name: 'DBCA Resource Tracking History (Live)',
        id: env.resourceTrackingHistoryLayer,
        onadd: (function (addResource) {
          return function (f) {
            if (f.getGeometry() instanceof Point) {
              addResource(f);
            }
          };
        })(
          addResourceFunc(
            resourceTrackingStyleFunc(env.resourceTrackingHistoryLayer),
          ),
        ),
        cql_filter: false,
        getFeatureInfo: function (f) {
          if (f.getGeometry() instanceof Point) {
            var name = deviceLabel(f);
            var extraDeviceLabel = deviceExtraHoverLabel(f);
            return {
              name: name,
              img: vm.map.getBlob(f, ['icon', 'tint']),
              comments:
                '(' +
                f.get('label') +
                ', Heading:' +
                f.get('heading') +
                '&deg;)<br>' +
                extraDeviceLabel,
            };
          } else {
            return {
              name: f.get('name'),
              img: vm.map.getBlob(f, ['icon', 'tint']),
              comments:
                '(' + f.get('startTime') + ' - ' + f.get('endTime') + ')',
            };
          }
        },
        onload: function (loadType, vectorSource, features, defaultOnload) {
          defaultOnload(loadType, vectorSource, features);
          // callback to draw the line trail after the points information is loaded
          var devices = {};
          // group by device
          features.forEach(function (feature) {
            var deviceid = feature.get('deviceid');
            if (!(deviceid in devices)) {
              devices[deviceid] = [];
            }
            devices[deviceid].push(feature);
          });
          Object.keys(devices).forEach(function (device) {
            // sort by timestamp
            devices[device].sort(vm.featureOrder);
            // pull the coordinates
            var coords = devices[device].map(function (point) {
              point.set(
                'label',
                moment(point.get('seen')).format('MMM DD HH:mm'),
              );
              return point.getGeometry().getCoordinates();
            });
            // create a new linestring
            var f = devices[device][0];
            var name = deviceLabel(f);
            var feature = new Feature({
              name: name + ' path',
              icon: f.get('icon'),
              tint: f.get('tint'),
              endTime: moment(f.get('seen')).format('MMM DD HH:mm'),
              startTime: moment(
                devices[device][devices[device].length - 1].get('seen'),
              ).format('MMM DD HH:mm'),
              geometry: new LineString(coords),
            });
            vectorSource.addFeature(feature);
          });
        },
      },
    );

    vm.trackingStatus.phaseEnd('initialize');

    vm.trackingStatus.phaseBegin('gk-init', 30, "Listen 'gk-init' event");
  },
  methods: {
    editResource,
    getDateRange,
    nextDate,
    checkPermission,
    initialiseTracking() {
      const vm = this;

      vm.map.olMap.getView().on('propertychange', function () {
        vm.updateViewport();
      });

      /*var layersAdded = global.debounce(function () {
          var mapLayer = vm.trackingMapLayer
          if (!mapLayer) { return }
          if (!mapLayer.get('tracking')) {
            mapLayer.set('tracking', mapLayer.getSource().on('loadsource', viewChanged))
          }
        }, 100)
        vm.map.olMap.getLayerGroup().on('change', layersAdded)
        layersAdded()*/

      vm.selectedFeatures.on('add', function () {
        vm.selectRevision += 1;
      });
      vm.selectedFeatures.on('remove', function () {
        vm.selectRevision += 1;
      });

      vm.map.olMap.on('removeLayer', function (ev) {
        if (ev.mapLayer.get('id') === env.resourceTrackingLiveLayer) {
          vm.features.clear();
          vm.featureCollection.clear();
        }
      });

      vm._resolutionChanged = debounce(function () {
        vm.featureLabelDisabled =
          vm.map.olMap.getView().getResolution() >= 0.003;
        vm.featureDirDisabled = vm.map.olMap.getView().getResolution() >= 0.003;
      }, 200);

      vm._resolutionChanged();
      vm.map.olMap.getView().on('change:resolution', function () {
        vm._resolutionChanged();
      });

      $.each([vm.annotations.ui.defaultPan], function (index, t) {
        t.scope = t.scope || [];
        t.scope.push('tracking');
      });

      vm.tools = vm.annotations.tools.filter(function (t) {
        return t.scope && t.scope.indexOf('tracking') >= 0;
      });

      var tools = [
        {
          name: 'Resourcetracking Select',
          label: 'Select',
          icon: 'fa-mouse-pointer',
          scope: ['tracking'],
          selectedFeatures: vm.selectedFeatures,
          keepSelection: true,
          interactions: [
            vm.annotations.dragSelectInterFactory({
              listeners: {
                selected: function () {
                  vm.scrollToSelected();
                },
              },
            }),
            vm.annotations.polygonSelectInterFactory({
              listeners: {
                selected: function () {
                  vm.scrollToSelected();
                },
              },
            }),
            vm.annotations.selectInterFactory({
              listeners: {
                selected: function () {
                  vm.scrollToSelected();
                },
              },
            }),
          ],
          onSet: function () {
            vm.annotations.ui.dragSelectInter.setMulti(true);
            vm.annotations.ui.selectInter.setMulti(true);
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
        },
      ];

      tools.forEach(function (tool) {
        vm.annotations.tools.push(tool);
      });
    },
    adjustHeight: function () {
      if (this.activeMenu === 'tracking') {
        $('#tracking-list').height(
          this.screenHeight -
            this.leftPanelHeadHeight -
            41 -
            $('#tracking-list-controller-container').height() -
            this.hintsHeight,
        );
      }
    },
    changeHistoryRange: function () {
      if (this.historyRange === '-1') {
        //customized
        if (!this.historyFromDate) {
          //fromDate is null, set to default value "Last hour"
          var range = getDateRange(21001, 'YYYY-MM-DD HH:mm');
          this.historyFromDate = range[0] || '';
          if ((range[1] || '') !== this.historyToDate) {
            this.historyToDate = range[1] || '';
          } else {
            this.changeHistoryToDate();
          }
        } else {
          this.changeHistoryFromDate();
          this.changeHistoryToDate();
        }
      } else {
        let range = getDateRange(this.historyRange, 'YYYY-MM-DD HH:mm');
        this.historyFromDate = range[0] || '';
        this.historyToDate = range[1] || '';
      }
    },
    changeHistoryFromDate: function () {
      if (this.historyRange !== '-1') {
        return;
      }

      if (!this._historyToDatePicker) {
        return;
      }

      if (this.historyFromDate === '') {
        this._historyToDatePicker.setStartDate(
          moment().subtract(10, 'years').format('YYYY-MM-DD') + ' 00:00',
        );
      } else {
        this._historyToDatePicker.setStartDate(
          moment(this.historyFromDate, 'YYYY-MM-DD HH:mm').format(
            'YYYY-MM-DD',
          ) + ' 00:00',
        );
      }
    },
    changeHistoryToDate: function () {
      if (this.historyRange !== '-1') {
        return;
      }

      if (!this._historyFromDatePicker) {
        return;
      }

      if (this.historyToDate === '') {
        this._historyFromDatePicker.setEndDate(
          moment().format('YYYY-MM-DD') + ' 23:59',
        );
      } else {
        this._historyFromDatePicker.setEndDate(this.historyToDate);
      }
    },
    historyDateFilter: function () {
      if (this.historyRange !== '-1') {
        //in predefined range, reset the historyFromDate and historyToDate
        this.changeHistoryRange();
      }
      var startDate = this.historyFromDate
        ? moment(this.historyFromDate, 'YYYY-MM-DD HH:mm', true)
        : null;
      if (startDate && !startDate.isValid()) {
        throw 'From date is under changing.';
      }

      var endDate =
        this.historyToDate &&
        this.historyToDate < moment().format('YYYY-MM-DD HH:mm')
          ? moment(this.historyToDate, 'YYYY-MM-DD HH:mm', true)
          : null;
      if (endDate && !endDate.isValid()) {
        throw 'To date is under changing.';
      }

      if (startDate) {
        if (endDate) {
          if (startDate >= endDate) {
            throw 'Start date must be earlier than end date.';
          }
          return (
            "seen BETWEEN '" +
            startDate.utc().format('YYYY-MM-DDTHH:mm:ssZ') +
            "' AND '" +
            nextDate(endDate, 'YYYY-MM-DD HH:mm')
              .utc()
              .format('YYYY-MM-DDTHH:mm:ssZ') +
            "'"
          );
        } else {
          return (
            "seen >= '" + startDate.utc().format('YYYY-MM-DDTHH:mm:ssZ') + "'"
          );
        }
      } else if (endDate) {
        return (
          "seen < '" +
          nextDate(endDate, 'YYYY-MM-DD HH:mm')
            .utc()
            .format('YYYY-MM-DDTHH:mm:ssZ') +
          "'"
        );
      } else {
        throw 'Please speicify history range.';
      }
    },
    setSourceFlag: function (flag, show) {
      if (show === null || show === undefined) {
        //toggle
        this.sourceflag = this.sourceflag ^ flag;
      } else if (show && (this.sourceflag & flag) === 0) {
        //flag is off
        this.sourceflag += flag;
      } else if (!show && (this.sourceflag & flag) === flag) {
        //flag is on
        this.sourceflag -= flag;
      }
    },
    getSourceFilter: function () {
      if (
        this.showDBCAResource &&
        this.showDFESResource &&
        this.showOtherExternalResource
      ) {
        //if (this.showDBCAResource && this.showOtherExternalResource) {
        return null;
      } else if (
        !this.showDBCAResource &&
        !this.showDFESResource &&
        !this.showOtherExternalResource
      ) {
        throw 'Please choose at least one resource source.';
      }
      var filter = '';
      if (this.showDBCAResource) {
        filter +=
          "'fleetcare','iriditrak','dplus','spot','other','netstar','mp70'";
      }
      if (this.showDFESResource) {
        if (filter !== '') filter += ',';
        filter += "'dfes'";
      }
      if (this.showOtherExternalResource) {
        if (filter !== '') filter += ',';
        filter += "'tracplus'";
      }
      return 'source_device_type in (' + filter + ')';
    },
    ago: function (time) {
      var now = moment();
      if (now.diff(moment(time), 'days') == 1) {
        return now.diff(moment(time), 'days') + ' day';
      } else if (now.diff(moment(time), 'days') > 1) {
        return now.diff(moment(time), 'days') + ' days';
      } else if (now.diff(moment(time), 'hours') == 1) {
        return now.diff(moment(time), 'hours') + ' hr';
      } else if (now.diff(moment(time), 'hours') > 1) {
        return now.diff(moment(time), 'hours') + ' hrs';
      } else if (now.diff(moment(time), 'minutes') == 1) {
        return now.diff(moment(time), 'minutes') + ' min';
      } else if (now.diff(moment(time), 'minutes') < 1) {
        return '<1 min';
      } else {
        return now.diff(moment(time), 'minutes') + ' mins';
      }
    },
    scrollToSelected: function () {
      if (this.selectedFeatures.getLength() === 0) return;
      var index = -1;

      for (var i = 0; i < this.featureCollection.getLength(); i++) {
        if (this.showFeature(this.featureCollection.item(i))) {
          index += 1;
          if (
            this.featureCollection.item(i) === this.selectedFeatures.item(0)
          ) {
            break;
          }
        }
      }
      if (index >= 0) {
        var listElement = document.getElementById('tracking-list');
        if (index < listElement.children.length) {
          listElement.scrollTop +=
            listElement.children[index].getBoundingClientRect().top -
            listElement.getBoundingClientRect().top;
        }
      }
    },
    toggleSelect: function (f) {
      if (this.isFeatureSelected(f)) {
        this.selectedFeatures.remove(f);
      } else {
        this.selectedFeatures.push(f);
      }
    },
    toggleViewportOnly: function () {
      this.viewportOnly = !this.viewportOnly;
      this.export.saveState();
    },
    toggleResourceLabels: function () {
      this.resourceLabels = !this.resourceLabels;
      this.export.saveState();
    },
    showResourceLabelsOrDirections: function () {
      var vm = this;
      $.each(
        [this.trackingMapLayer, this.historyMapLayer],
        function (index, mapLayer) {
          if (mapLayer && !vm.active?.isHidden(mapLayer)) {
            mapLayer.changed();
          }
        },
      );
    },
    toggleResourceDirections: function () {
      this.resourceDirections = !this.resourceDirections;
      this.export.saveState();
    },
    showFeature: function (feat) {
      return this.revision && (!this.viewportOnly || feat.inViewport);
    },
    featureIconSrc: function (f) {
      var vm = this;
      return (
        vm.selectRevision &&
        this.map.getBlob(f, ['icon', 'originalTint'], this.tints, function () {
          $('#device-icon-' + f.get('id')).attr('src', vm.featureIconSrc(f));
        })
      );
    },
    isFeatureSelected: function (f) {
      return (
        this.selectedFeatures.getArray().findIndex(function (o) {
          return f === o;
        }) >= 0
      );
    },
    downloadList: function () {
      let list;
      if (this.viewportOnly) {
        list = this.featureCollection.getArray().filter(function (f) {
          return f.inViewport;
        });
      } else {
        list = this.featureCollection.getArray();
      }
      this.export.exportVector(list, 'trackingdata');
    },
    clearHistory: function () {
      var historyLayer = this.historyLayer;
      if (!this.toggleHistory) {
        historyLayer.cql_filter = 'clearhistorylayer';
        this.catalogue.onLayerChange(historyLayer, false);
      }
    },
    updateCQLFilter: function (wait) {
      var vm = this;

      if (!vm._updateCQLFilter) {
        vm._updateCQLFilter = debounce(function () {
          try {
            var groupFilter = vm.groupFilter;
            var deviceFilter = '';
            var sourceFilter = vm.getSourceFilter();
            // filter by specific devices if "Show selected only" is enabled
            if (vm.clippedOnly) {
              if (vm.clippedFeatures.length > 0) {
                deviceFilter =
                  "deviceid in ('" + vm.clippedFeatures.join("','") + "')";
              } else {
                vm.clippedOnly = false;
              }
            }
            // CQL statement assembling logic
            var cqlFilter = '';
            if (deviceFilter) {
              cqlFilter = deviceFilter;
            } else if (groupFilter && sourceFilter) {
              cqlFilter = '(' + groupFilter + ') and (' + sourceFilter + ')';
            } else if (groupFilter) {
              cqlFilter = groupFilter;
            } else if (sourceFilter) {
              cqlFilter = sourceFilter;
            } else {
              cqlFilter = '';
            }
            if (cqlFilter === vm.trackingLayer.cql_filter) {
              //filter not changed
              return;
            }
            vm.trackingLayer.cql_filter = this.rinSymbols;
            //clear device filter or change other filter
            vm.trackingMapLayer.set('updated', moment().toLocaleString());
            vm.trackingMapLayer
              .getSource()
              .loadSource(deviceFilter ? 'querySavedSelection' : 'query');
          } catch (ex) {
            alert(ex);
          }
        }, 500);
      }
      if (wait === 0) {
        vm._updateCQLFilter.call({ wait: 1 });
      } else if (wait === undefined || wait === null) {
        vm._updateCQLFilter();
      } else {
        vm._updateCQLFilter.call({ wait: wait });
      }
    },
    historyCQLFilter: function () {
      try {
        var historyLayer = this.historyLayer;
        var deviceFilter =
          "deviceid in ('" +
          this.selectedFeatures
            .getArray()
            .map(function (o) {
              return o.get('deviceid');
            })
            .join("','") +
          "')";
        historyLayer.cql_filter =
          deviceFilter + 'and ' + this.historyDateFilter();
        if (this.catalogue.onLayerChange(historyLayer, true)) {
          //Add history layer into the map. need to add to the hoverable
          this.info.hoverable.push(this.historyMapLayer);
        } else {
          //history layer is already turned on, manually load the history source
          var source = this.map.getMapLayer(historyLayer).getSource();
          source.loadSource('query');
        }
      } catch (ex) {
        alert(ex);
      }
    },
    featureFilter: function (f) {
      var search = this.search ? this.search.toLowerCase().trim() : '';
      var found =
        !search ||
        this.fields.some(function (key) {
          return ('' + f.get(key)).toLowerCase().indexOf(search) > -1;
        });
      return found;
    },
    featureOrder: function (a, b) {
      var as = a.get('seen');
      var bs = b.get('seen');
      if (as < bs) {
        return 1;
      } else if (as > bs) {
        return -1;
      }
      return 0;
    },
    //filter the loaded features
    updateFeatureFilter: function (wait) {
      var vm = this;
      if (!vm._updateFeatureFilter) {
        vm._updateFeatureFilter = debounce(function () {
          var list = vm.features.getArray();
          if (vm.hasFeatureFilter) {
            list = list.filter(vm.featureFilter);
          }
          vm.featureCollection.clear();
          vm.featureCollection.extend(list);
          vm.setExtentFeatureSize();
          if (vm.selectedFeatures.getLength() > 0) {
            if (list.length === 0) {
              vm.selectedFeatures.clear();
              vm.clippedFeatures.splice(0, vm.clippedFeatures.length);
            } else {
              for (
                var index = vm.selectedFeatures.getLength() - 1;
                index >= 0;
                index--
              ) {
                if (
                  !list.find(function (f) {
                    return f === vm.selectedFeatures.item(index);
                  })
                ) {
                  vm.selectedFeatures.removeAt(index);
                }
              }
            }
          }
          vm.revision += 1;
        }, 500);
      }
      if (wait === 0) {
        vm._updateFeatureFilter.call({ wait: 1 });
      } else if (wait === undefined || wait === null) {
        vm._updateFeatureFilter();
      } else {
        vm._updateFeatureFilter.call({ wait: wait });
      }
    },
    setExtentFeatureSize: function () {
      var size = 0;
      this.featureCollection.forEach(function (feat) {
        if (feat.inViewport) {
          ++size;
        }
      });
      this.extentFeaturesSize = size;
    },
    updateViewport: function (wait) {
      var vm = this;
      if (!vm._updateViewport) {
        vm._updateViewport = debounce(function () {
          var viewportExtent = vm.map.extent;
          vm.features.forEach(function (feat) {
            feat.inViewport =
              feat.getGeometry() &&
              containsCoordinate(
                viewportExtent,
                feat.getGeometry().getCoordinates(),
              );
          });
          vm.setExtentFeatureSize();
          if (vm.viewportOnly) {
            vm.revision += 1;
          }
        }, 500);
      }
      if (wait === 0) {
        vm._updateViewport.call({ wait: 1 });
      } else if (wait === undefined || wait === null) {
        vm._updateViewport();
      } else {
        vm._updateViewport.call({ wait: wait });
      }
    },
    clipToSelection: function () {
      if (this.selectedFeatures.getLength() === 0) {
        return;
      }
      this.clippedFeatures.splice(0, this.clippedFeatures.length);
      for (var index = 0; index < this.selectedFeatures.getLength(); index++) {
        this.clippedFeatures.push(
          this.selectedFeatures.item(index).get('deviceid'),
        );
      }
      if (this.clippedOnly) {
        this.updateCQLFilter();
      }
    },
    //filter the loaded features based on report name and fire number
    setup: function () {
      //restore the selected features
      this.annotations.restoreSelectedFeatures();

      // enable resource tracking layer, if disabled
      if (!this.trackingMapLayer) {
        this.catalogue.onLayerChange(this.trackingLayer, true);
      } else if (this.active?.isHidden(this.trackingMapLayer)) {
        this.active.toggleHidden(this.trackingMapLayer);
      }

      this.annotations.selectable.push(this.trackingMapLayer);
      this.info.hoverable.push(this.trackingMapLayer);
      if (this.historyMapLayer) {
        this.info.hoverable.push(this.historyMapLayer);
      }
      this.annotations.setTool();

      this.$nextTick(this.adjustHeight);
    },
    teardown: function () {
      this.annotations.selectable.splice(0, this.annotations.selectable.length);
    },
  },
};
</script>
<style>
#historyFromDate,
#historyToDate {
  cursor: pointer;
}
</style>
