<template>
  <div id="menu-tab-thermal" class="tabs-panel">
    <div class="row collapse">
      <div class="columns">
        <ul id="thermal-tabs" class="tabs">
          <li class="tabs-title is-active">
            <a class="label" aria-selected="true">Thermal Imaging</a>
          </li>
        </ul>
      </div>
    </div>
    <div id="thermal-tab-panels" class="row collapse">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="thermal-tabs">
          <div v-cloak id="thermal-list-tab" class="tabs-panel is-active">
            <div id="thermal-list-controller-container">
              <div class="tool-slice row collapse">
                <a
                  v-for="(t, index) in tools"
                  :key="index"
                  class="button button-tool"
                  :class="{ selected: t.name == annotations.tool.name }"
                  :title="t.label"
                  style="font-size: 0.9rem"
                  @click="annotations.setTool(t)"
                  >{{ annotations.icon(t) }} {{ t.showName ? t.label : '' }}</a
                >
              </div>
            </div>
          </div>
          <div class="row">
            <div class="small-9 columns">
              <div class="row">
                <div class="switch tiny">
                  <input
                    id="thermalInViewport"
                    class="switch-input"
                    type="checkbox"
                    :checked="viewportOnly"
                    @change="toggleViewportOnly"
                  />
                  <label class="switch-paddle" for="thermalInViewport">
                    <span class="show-for-sr"
                      >Viewport thermal imagery only</span
                    >
                  </label>
                </div>
                <label for="thermalInViewport" class="side-label"
                  >Restrict to viewport ({{ extentFeaturesSize }}/{{
                    featurelistSize
                  }})</label
                >
              </div>
            </div>
          </div>
          <div class="row">
            <div class="small-9 columns">
              <div class="row">
                <div class="switch tiny">
                  <input
                    id="showFlightFootprint"
                    class="switch-input"
                    type="checkbox"
                    :checked="showFlightFootprint"
                    @change="toggleFlightFootprint"
                  />
                  <label class="switch-paddle" for="showFlightFootprint">
                    <span class="show-for-sr">Show Flight Footprint</span>
                  </label>
                </div>
                <label for="showFlightFootprint" class="side-label"
                  >Show flight footprint</label
                >
              </div>
            </div>
          </div>
          <div class="row">
            <div class="small-9 columns">
              <div class="row">
                <div class="switch tiny">
                  <input
                    id="mosaicRawImage"
                    class="switch-input"
                    type="checkbox"
                    :checked="showRawImageMosaic"
                    @change="toggleRawImageMosaic"
                  />
                  <label class="switch-paddle" for="mosaicRawImage">
                    <span class="show-for-sr">Mosaic raw image</span>
                  </label>
                </div>
                <label for="mosaicRawImage" class="side-label"
                  >Show mosaic image</label
                >
              </div>
            </div>
          </div>
          <div class="row">
            <div class="small-9 columns">
              <div class="row">
                <div class="switch tiny">
                  <input
                    id="dateRange"
                    v-model="showDateRange"
                    class="switch-input"
                    type="checkbox"
                    @change="toggleDateRange"
                  />
                  <label class="switch-paddle" for="dateRange">
                    <span class="show-for-sr">Date range</span>
                  </label>
                </div>
                <label v-if="showDateRange" for="dateRange" class="side-label"
                  >Date range (up to 72 hr)</label
                >
                <label v-else for="dateRange" class="side-label"
                  >Date range (off)</label
                >
              </div>
            </div>
          </div>
          <div v-if="!showDateRange" class="row">
            <div class="small-9 columns">
              <div class="row">
                <label
                  >Date:
                  <input
                    id="singleDate"
                    v-model="thermalSingleDate"
                    type="date"
                    class="date"
                  />
                </label>
              </div>
            </div>
          </div>
          <div v-show="showDateRange" id="date-range-panel">
            <div class="row collapse tool-slice">
              <div class="small-2">
                <label for="dateRangeFrom">From:</label>
              </div>
              <div class="small-5">
                <DateTimeInput
                  id="thermalFromDate"
                  v-model="thermalFromDate"
                  class="span2"
                  :max="thermalMaxDate"
                  placeholder="YYYY-MM-DD HH:mm"
                  :disabled="thermalDateRange !== '-1'"
                  readonly
                />
                <input
                  id="thermalToDate"
                  v-model="thermalToDate"
                  type="text"
                  class="span2"
                  :min="thermalMinDate"
                  placeholder="YYYY-MM-DD HH:mm"
                  :disabled="thermalDateRange !== '-1'"
                  readonly
                />
                <!--input type="text" id="thermalFromDate" class="span2" v-model="thermalFromDate" placeholder="YYYY-MM-DD HH:mm"  v-bind:disabled="thermalDateRange !== '-1'"  readonly></input-->
              </div>
              <div class="small-5">
                <select v-model="thermalDateRange" name="select">
                  <!--option value="21001">Last hour</option-->
                  <option value="21004">Last 4 hours</option>
                  <option value="21008">Last 8 hours</option>
                  <option value="21024">Last 24 hours</option>
                  <option value="31002">Last 48 hours</option>
                  <option value="31003">Last 3 days</option>
                  <!--option value="31005">Last 5 days</option> 
                      <option value="31007">Last 7 days</option> 
                      <option value="31030">Last 30 days</option-->
                  <option value="-1">User Defined</option>
                </select>
              </div>
            </div>
            <div class="row collapse tool-slice">
              <div class="small-2">
                <label for="dateRangeTo">To:</label>
              </div>
              <div class="small-5">
                <input
                  id="thermalToDate"
                  v-model="thermalToDate"
                  type="text"
                  class="span2"
                  placeholder="YYYY-MM-DD HH:mm"
                  :disabled="thermalDateRange !== '-1'"
                  readonly
                />
              </div>
            </div>
          </div>
          <div class="row">
            <div class="small-9 columns">
              <div class="row"></div>
            </div>
          </div>
          <div class="row"></div>
          <div class="row">
            <div class="small-9 columns">
              <div class="row">
                <a
                  class="button"
                  :disabled="invalidDateFilter"
                  title="Show Hotspots"
                  button
                  style="margin: 5px"
                  @click="loadHotspotLayers"
                  >Show Hotspots
                </a>
                <a
                  class="button"
                  :disabled="invalidDateFilter"
                  title="Clear Hotspots"
                  button
                  style="margin: 5px"
                  @click="clearHotspotLayers"
                  >Clear Hotspots
                </a>
                <!--a class="button" :disabled="invalidDateFilter"@click="removeHotspotMosaic" title="Clear Mosaic" button style="margin:5px;">Clear Mosaic </a-->
              </div>
            </div>
          </div>
          <!--div class="row">
              <div class="small-9 columns" >
                <div class="row">
                    <a class="button" @click="showEmailComposerPanel" title="Show Email Composer"><i class="fa fa-envelope" aria-hidden="true" v-model="mdlShowEmailComposer"></i> Email </a>
                </div>
              </div>
		    </div>
			<div v-show="showEmailComposer" id="emailPanel" >
				<form id="emailForm">
				<p>Email to
				<select id="emailRecipient">
				</select>
				
   				</p>
				<div>
				<textarea id="emailText" placeholder="Type message here" style="width:360px; height:190px; color:#000; opacity:1"></textarea>
				<p></p>
				</div>
				<div v-show="showEmailComposer">
				<input v-on:click="sendEmail" type="button" id="sendEmail" style="background-color:#39e" value="Send">
				<input v-on:click="showEmailComposer = !showEmailComposer" type="reset" id="cancelEmail" style="background-color:#39e" value="Cancel">
				</div>
				</form>
			</div-->
        </div>

        <div
          id="hotspot-list"
          class="layers-flexibleframe scroller"
          style="margin-left: -15px; margin-right: -15px"
        >
          <template v-for="(f, index) in featurelist" :key="index">
            <div
              v-show="revision && (!viewportOnly || f.inViewport)"
              class="row feature-row"
              :class="{ 'feature-selected': isFeatureSelected(f) }"
              @click="toggleSelect(f)"
            >
              <button class="collapsible" @click="toggleImageList($event, f)">
                {{ f.get('flight_datetime') }} {{ f.get('hotspotNo') }}
              </button>

              <div class="showImages">
                <template
                  v-for="(imageFile, innerIndex) in f.shortImages"
                  :key="innerIndex"
                >
                  <!-- TODO: Resolve duplicate @click attribute 
				  <button :id="'img_' + imageFile" :class=["button"] @click="changeButtons" @click="showImage(f.get('flight_datetime'), f.get('hotspotNo'), imageFile, $index, $parent.$index)">
					<i class="fa fa-camera"></i>        image {{imageFile}}</button>
				 -->
                </template>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { debounce } from 'lodash-es';

import Collection from 'ol/Collection';

import Text from 'ol/style/Text';
import Style from 'ol/style/Style';
import Fill from 'ol/style/Fill';
import Stroke from 'ol/style/Stroke';
import Circle from 'ol/style/Circle';

import { extend } from 'ol/extent';

import { containsCoordinate } from 'ol/extent';

import { getDateRange } from '@/utils';

import DateTimeInput from '@/components/forms/DateTimeInput.vue';

import { useActiveStore } from '@/stores/active';
import { useAnnotationsStore } from '@/stores/annotations';
import { useLoadingStore } from '@/stores/loading';
import { useStateStore } from '@/stores/state';
import { useMapStore } from '@/stores/map';
import { useSettingsStore } from '@/stores/settings';
import { useInfoStore } from '@/stores/info';
import { useSystemSettingStore } from '@/stores/systemSetting';
import { useCatalogueStore } from '@/stores/catalogue';
import { useExportStore } from '@/stores/export';

import env from '@/config/env';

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
  data () {
    return {
      thermalComponentInitialised: false,
      clicked: false,
      showFlightFootprint: false,
      showRawImageMosaic: false,
      showDateRange: false,
      showEmailComposer: false,
      flights: [],
      footprintList: null,
      //clippedOnly: false,
      search: '',
      groupFilter: '',
      tools: [],
      thermalDateRange: '21024',
      features: new Collection(),
      extentFeaturesSize: 0,
      footprints: new Collection(),
      imagesShow: {},
      emailList: [],
      featureLabelDisabled: false,
      clippedFeatures: [],
      thermalFromDate: '',
      thermalToDate: '',
      //dateRange: '',
      revision: 1,
      selectRevision: 1,
      extent: null,
      isHotspotImageON: false,
      showHotspotImages: false,
      thermalSingleDate: null,
      featureList: null,
    };
  },

  computed: {
    mapReady() {
      return useMapStore().ready;
    },
    map() {
      return useMapStore()?.component;
    },
    activeReady() {
      return useActiveStore().ready;
    },
    active () {
      return useActiveStore()?.component;
    },
    annotationsReady() {
      return useAnnotationsStore().ready;
    },
    annotations () {
      return this.annotationsReady ? useAnnotationsStore().component : null;
    },
    mapAndAnnotationsReady() {
      return this.mapReady && this.annotationsReady;
    },
    info () {
      return useInfoStore().component;
    },
    systemsetting () {
      return useSystemSettingStore();
    },
    settings() {
      return useSettingsStore();
    },
    viewportOnly() {
      return this.settings?.settings.viewportOnly;
    },
    catalogue () {
      return useCatalogueStore().component;
    },
    export () {
      return useExportStore().component;
    },
    loading () {
      return useLoadingStore();
    },
    selectedFeatures () {
      return this.annotations?.getSelectedFeatures('thermal');
    },
    selectedFeaturesSize () {
      return this.selectRevision && this.selectedFeatures.getLength();
    },
    /*queryThermalDateRangeDisabled: function() {
        return !(this.selectRevision && this.selectedFeatures && this.selectedFeatures.getLength() && this.thermalFromDate !== "")
      },*/
    hotspotLayer () {
      return this.catalogue.getLayer('hotspots:hotspot_centroids');
    },
    hotspotMapLayer () {
      return this.map ? this.map.getMapLayer(this.hotspotLayer) : undefined;
    },
    //based on the much more complex bfrsStyleFunc, may be overcomplex
    hotspotStyleFunc () {
      // TODO: Legacy code cached the generated style function on
      // this._hotspotStyleFunc. Computed properties should not mutate
      // component state. Verify whether caching is still required once
      // the application is runnable.

      return function () {
        const labelStyleFunc = function () {
          return new Style({
            text: new Text({
              text: 'o',
              font: '24px Calibri,sans-serif',
              fill: new Fill({ color: '#fff' }),
              stroke: new Stroke({
                color: '#fff',
                width: 2,
              }),
            }),
            image: new Circle({
              fill: new Fill({
                color: [0, 0, 255],
              }),
              radius: 12,
            }),
          });
        };

        return function (res) {
          const feat = this;
          return labelStyleFunc.call(feat, res);
        };
      }.call(this);
    },

    flightFootprintLayer () {
      return this.catalogue.getLayer('hotspots:hotspot_flight_footprints');
    },

    flightFootprintMapLayer () {
      return this.map
        ? this.map.getMapLayer(this.flightFootprintLayer)
        : undefined;
    },

    footprintStyle () {
      return new Style({
        stroke: new Stroke({
          width: 5,
          color: [0, 0, 255],
        }),
      });
    },

    // TODO: Make sure not needed any more
    // postmark_client: function () {
    //   var postmark = require("postmark");

    //   var client = new postmark.Client("c5abeaf7-cf27-4539-8f8a-790786320f30");
    //   //var client = new postmark.ServerClient("c5abeaf7-cf27-4539-8f8a-790786320f30")
    //   return client;
    // },

    featurelist () {
      try {
        //return this.revision && this.featureList.getArray().sort(function(a, b){return a.get('hotspotNo') - b.get('hotspotNo')})
        if (this.showHotspotImages) {
          return this.revision && this.featureList.getArray();
        }
        return this.revision && this.featureList.getArray().slice().reverse();
      } catch {
        return [];
      }
    },

    featurelistSize () {
      try {
        return this.revision && this.featureList.getLength();
      } catch {
        return 0;
      }
    },
    hasFeatureFilter () {
      //prob replace with a hasDateFilter function based on whether a date or date range is specified
      return this.search && this.search.trim() ? true : false;
    },
    thermalMinDate() {
      if (!this.thermalFromDate) {
        return moment().subtract(10, 'years').format('YYYY-MM-DDTHH:mm');
      }

      return moment(this.thermalFromDate).format('YYYY-MM-DDTHH:mm');
    },
    thermalMaxDate() {
      if (!this.thermalToDate) {
        return moment().format('YYYY-MM-DDT23:59');
      }

      return moment(this.thermalToDate).format('YYYY-MM-DDTHH:mm');
    },
    invalidDateFilter () {
      let invalid = true;
      if (!this.showDateRange) {
        if (
          this.thermalSingleDate != undefined &&
          this.thermalSingleDate != ''
        ) {
          invalid = false;
        }
      }
      if (this.showDateRange) {
        if (
          this.thermalDateRange != undefined &&
          this.thermalDateRange != '-1'
        ) {
          invalid = false;
        }
        if (this.thermalDateRange == '-1') {
          const startDatetime = this.thermalFromDate
            .replace(/-/g, '')
            .replace(' ', '_')
            .replace(':', '');
          let endDatetime = this.thermalToDate
            .replace(/-/g, '')
            .replace(' ', '_')
            .replace(':', '');
          if (endDatetime == '') {
            endDatetime = moment().format('YYYYMMDD_HHmm');
          }
          const startYear = parseInt(startDatetime.substring(0, 4));
          const startMonth = parseInt(startDatetime.substring(4, 6)) - 1;
          const startDay = startDatetime.substring(6, 8);
          const startHr = startDatetime.substring(9, 11);
          const startMin = startDatetime.substring(11, 13);
          const endYear = parseInt(endDatetime.substring(0, 4));
          const endMonth = parseInt(endDatetime.substring(4, 6)) - 1;
          const endDay = endDatetime.substring(6, 8);
          const endHr = endDatetime.substring(9, 11);
          const endMin = endDatetime.substring(11, 13);
          const start = new Date(
            startYear,
            startMonth,
            startDay,
            startHr,
            startMin,
            0,
          );
          const end = new Date(endYear, endMonth, endDay, endHr, endMin, 0);
          const timeDiff = end - start;
          if (timeDiff <= 259200000) {
            invalid = false;
          } //25... is number of millisec in 72 hr
        }
      }
      return invalid;
    },
  },
  watch: {
    mapAndAnnotationsReady: {
      immediate: true,
      handler(ready) {
        if (ready && !this.thermalComponentInitialised) {
          this.initialiseThermal();
        }
      },
    },
    thermalDateRange () {
      this.changeThermalDateRange();
    },
  },
  mounted() {
    const vm = this;
    vm.featureList = new Collection();
    vm.footprintList = new Collection();

    this.changeThermalDateRange();

    useStateStore().fixedLayers.push({
      //   type: 'WFSLayer',
      type: 'ImageLayer',
      name: 'Thermal Imaging Hotspots',
      id: 'hotspots:hotspot_centroids',
      features: vm.featureList,
      getFeatureInfo (f) {
        return {
          flight_datetime: f.get('flight_datetime'),
          hotspot_no: f.get('hotspotNo'),
          images: f.get('images'),
        };
      },
      onerror (status, message) {
        this.thermalStatus.failedMessage(
          'load_hotspots',
          `${status  } : ${  message}`,
        );
      },
      onload (loadType, vectorSource, features) {
        vm.features.clear();
        vm.updateFeatureFilter(0);
        vm.features.extend(features.sort(vm.featureOrder));
        /*var s = function(hotspotNo) {
				  return new Style({
						  text: new Text({
							text: hotspotNo,
							font: '16px Calibri,sans-serif',
							fill: new Fill({ color: '#fff' }),
							stroke: new Stroke({color: '#fff', width: 0.8})
						  }),
						  image : new Circle({
							  fill: new Fill({color: [0, 0, 255]}),
							  radius: 15
						  })
					  })
			  }*/

        $.each(features, (index, feature) => {
          //var hotspotNo = feature.get('hotspot_no').toString()
          //feature.setStyle(s(hotspot_no))
          const imagesString = feature.get('images');
          const imagesArray = imagesString.split(',');
          feature.shortImages = imagesArray;
        });
      },
    });

    useStateStore().fixedLayers.push({
      type: 'WFSLayer',
      name: 'Thermal Imaging Flight Footprints',
      id: 'hotspots:hotspot_flight_footprints',
      features: vm.footprintList,
      getFeatureInfo (f) {
        return { flight_datetime: f.get('flight_datetime') };
      },
      onerror (status, message) {
        this.thermalStatus.failedMessage(
          'load_hotspots',
          `${status  } : ${  message}`,
        );
      },
      onload (loadType, vectorSource, features) {
        vm.footprints.clear();
        vm.footprints.extend(features);
        vm.updateFootprintFilter(0);

        $.each(features, (index, feature) => {
          feature.setStyle(
            new Style({
              stroke: new Stroke({
                width: 5,
                color: [0, 0, 255],
              }),
            }),
          );
        });
      },
    });
  },
  methods: {
    initialiseThermal() {
      const vm = this;
      this.thermalComponentInitialised = true;
      vm.map.olMap.getView().on('propertychange', () => {
        vm.updateViewport();
      });

      vm.selectedFeatures.on('add', () => {
        vm.selectRevision += 1;
      });

      vm.selectedFeatures.on('remove', () => {
        vm.selectRevision += 1;
      });

      vm.map.olMap.on('removeLayer', (ev) => {
        if (ev.mapLayer.get('id') === 'hotspots:hotspot_centroids') {
          vm.features.clear();
          vm.featureList.clear();
        } else if (
          ev.mapLayer.get('id') === 'hotspots:hotspot_flight_footprints'
        ) {
          vm.footprints.clear();
          vm.footprintList.clear();
        }
      });

      vm._resolutionChanged = debounce(() => {
        vm.featureLabelDisabled =
          vm.map.olMap.getView().getResolution() >= 0.003;

        vm.featureDirDisabled = vm.map.olMap.getView().getResolution() >= 0.003;
      }, 200);

      vm._resolutionChanged();

      vm.map.olMap.getView().on('change:resolution', () => {
        vm._resolutionChanged();
      });

      $.each([vm.annotations.ui.defaultPan], (index, t) => {
        t.scope = t.scope || [];
        t.scope.push('thermal');
      });

      vm.tools = vm.annotations.tools.filter((t) => {
        return t.scope && t.scope.includes('thermal');
      });

      const tools = [
        {
          name: 'Thermal Imaging Select',
          label: 'Select',
          // icon: 'fa-mouse-pointer',
          scope: ['thermal'],
          selectedFeatures: vm.selectedFeatures,
          keepSelection: true,
          interactions: [
            vm.annotations.dragSelectInterFactory({
              listeners: {
                selected () {
                  vm.scrollToSelected();
                },
              },
            }),
            vm.annotations.polygonSelectInterFactory({
              listeners: {
                selected () {
                  vm.scrollToSelected();
                },
              },
            }),
            vm.annotations.selectInterFactory({
              listeners: {
                selected () {
                  vm.scrollToSelected();
                },
              },
            }),
          ],
          onSet () {
            vm.annotations.ui.dragSelectInter.setMulti(true);
            vm.annotations.ui.selectInter.setMulti(true);
          },
          // comments:[
          //   {
          //       name:"Tips",
          //       description:[
          //           "Select all features using shortcut key 'Ctrl + A'",
          //           "Select features using mouse.",
          //           "Hold 'Ctrl' to enable polygon selection",
          //           "Delete selected features using key 'Del'"
          //       ]
          //   }
          // ]
        },
      ];

      tools.forEach((tool) => {
        vm.annotations.tools.push(tool);
      });
    },
    adjustHeight () {
      if (this.activeMenu === 'thermal') {
        $('#hotspot-list').height(
          (this.screenHeight -
            this.leftPanelHeadHeight -
            $('#thermal-list-controller-container').height() -
            this.hintsHeight) *
            0.83,
        );
      }
    },
    changeThermalDateRange () {
      if (this.thermalDateRange === '-1') {
        //customized
        if (!this.thermalFromDate) {
          //fromDate is null, set to default value "Last 24 hours"
          const range = getDateRange(21024, 'YYYY-MM-DD HH:mm');
          this.thermalFromDate = range[0] || '';
          if ((range[1] || '') !== this.thermalToDate) {
            this.thermalToDate = range[1] || '';
          } else {
            this.changeThermalToDate();
          }
        } else {
          this.changeThermalFromDate();
          this.changeThermalToDate();
        }
      } else {
        const range = getDateRange(this.thermalDateRange, 'YYYY-MM-DD HH:mm');
        this.thermalFromDate = range[0] || '';
        this.thermalToDate = range[1] || '';
      }
    },

    hasDateFilter () {
      let dateFilterSpecified = false;
      if (this.showDateRange || this.thermalSingleDate != undefined) {
        dateFilterSpecified = true;
      }
      return dateFilterSpecified;
    },

    showFeature (feat) {
      return this.revision && (!this.viewportOnly || feat.inViewport);
    },

    scrollToSelected () {
      if (this.selectedFeatures.getLength() === 0) {return;}
      let index = -1;

      for (let i = 0; i < this.featureList.getLength(); i++) {
        if (this.showFeature(this.featureList.item(i))) {
          index += 1;
          if (this.featureList.item(i) === this.selectedFeatures.item(0)) {
            break;
          }
        }
      }
      if (index >= 0) {
        const listElement = document.getElementById('hotspot-list');
        if (index < listElement.children.length) {
          listElement.scrollTop +=
            listElement.children[index].getBoundingClientRect().top -
            listElement.getBoundingClientRect().top;
        }
      }
    },

    toggleSelect (f) {
      if (this.isFeatureSelected(f)) {
        this.selectedFeatures.remove(f);
      } else {
        this.selectedFeatures.push(f);
      }
    },

    toggleViewportOnly () {
      this.viewportOnly = !this.viewportOnly;
      this.export.saveState();
    },
    toggleFlightFootprint () {
      this.showFlightFootprint = !this.showFlightFootprint;
      this.export.saveState();
      const {map} = this;
      // Check if footprints layer already loaded
      let hotspotsLoaded = false;
      map.olMap.getLayers().forEach((layer) => {
        if (layer.get('name') === 'Thermal Imaging Flight Footprints') {
          // TODO: Resolve unused variable
          // toggleFlightFootprint = true
        }
        if (layer.get('name') === 'Thermal Imaging Hotspots') {
          hotspotsLoaded = true;
        }
      });
      if (hotspotsLoaded && this.showFlightFootprint) {
        this.flightFootprintLayer.style = this.footprintStyle;
        const footprintOLLayer = map['createWFSLayer'](this.flightFootprintLayer);
        let ThermalImagingFlightFootprintsExists = false;
        map.olMap.getLayers().forEach((layer) => {
          if (layer.get('name') === 'Thermal Imaging Flight Footprints') {
            ThermalImagingFlightFootprintsExists = true;
          }
        });
        if (ThermalImagingFlightFootprintsExists == false) {
          map.olMap.addLayer(footprintOLLayer);
        } else {
          footprintOLLayer.refresh();
        }
      } else if (hotspotsLoaded && !this.showFlightFootprint) {
        map.olMap.getLayers().forEach((layer) => {
          if (layer.get('name') === 'Thermal Imaging Flight Footprints') {
            map.olMap.removeLayer(layer);
          }
        });
      }
    },
    toggleRawImageMosaic () {
      this.showRawImageMosaic = !this.showRawImageMosaic;
      this.export.saveState();

      const vm = this;
      const {map} = this;
      // Check if mosaic layer already loaded
      // TODO fix unused variable
      // var mosaicLoaded;
      let hotspotsLoaded = this.isFeatureSelected;
      let mosaicPosition = null;

      map.olMap.getLayers().forEach((layer) => {
        if (layer.get('name') === 'Flight mosaics') {
          // TODO: Resolve unused variable
          // mosaicLoaded = true
        }
        if (layer.get('name') === 'Thermal Imaging Hotspots') {
          mosaicPosition = map.olMap
            .getLayers()
            .getArray()
            .findIndex((l) => {
              return l === layer;
            });
          hotspotsLoaded = true;
        }
      });
      if (hotspotsLoaded && this.showRawImageMosaic) {
        vm.removeImages();
        /*var mosaicLayers = []
			if (!this.hasDateFilter()) {
				mosaicLayers.push('vrt-test')
				console.log('mosaicLayers');
				console.log(mosaicL	ayers);
			}
			var mosaicLayersOLLayer = map['createWMSLayer'](mosaicLayers, position)*/
        // map.olMap.addLayer(mosaicLayersOLLayer)
        // mosaicLayersOLLayer.refresh()
        const dateInfo = this.getDateInfoForMosaics(vm);
        if (mosaicPosition && dateInfo.length > 0) {
          map['createWMSLayer'](mosaicPosition, dateInfo);
        }
        // map.olMap.addLayer(mosaicPositionOLLayer)
        // mosaicPositionOLLayer.refresh()
      } else if (hotspotsLoaded && !this.showRawImageMosaic) {
        map.olMap.getLayers().forEach((layer) => {
          if (layer) {
            if (layer.get('name') === 'Flight mosaics') {
              map.olMap.removeLayer(layer);
            }
          }
        });
      }
    },

    toggleDateRange () {
      this.thermalSingleDate = undefined;
      if (this.showDateRange) {
        ((this.thermalFromDate = undefined), (this.thermalToDate = undefined));
        this.ThermalDateRange = 21024;
        this.changeThermalDateRange();
      }
      if (!this.showDateRange) {
        ((this.thermalFromDate = undefined), (this.thermalToDate = undefined));
      }
    },

    isFeatureSelected (f) {
      return (
        this.selectedFeatures.getArray().findIndex((o) => {
          return f === o;
        }) >= 0
      );
    },

    updateCQLFilter (wait) {
      const vm = this;
      if (!vm._updateCQLFilter) {
        vm._updateCQLFilter = debounce(() => {
          try {
            const cqlFilter = '';
            if (cqlFilter === vm.hotspotLayer.cql_filter) {
              //filter not changed
              return;
            }
            vm.hotspotLayer.cql_filter = cqlFilter;
            //clear device filter or change other filter
            vm.hotspotMapLayer.set('updated', moment().toLocaleString());
            vm.hotspotMapLayer.getSource().loadSource('query');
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
        vm._updateCQLFilter.call({ wait });
      }
    },

    getDateInfoForMosaics (vm) {
      const dateInfo = [];
      if (vm.showDateRange) {
        const start = vm.thermalFromDate
          .replace(/-/g, '')
          .replace(' ', '_')
          .replace(':', '');
        const end = vm.thermalToDate
          .replace(/-/g, '')
          .replace(' ', '_')
          .replace(':', '');
        dateInfo.push(start);
        if (end === '') {
          dateInfo.push('now');
        } else {
          dateInfo.push(end);
        }
      } else if (vm.thermalSingleDate != undefined) {
        const singleDate = vm.thermalSingleDate.replace(/-/g, '');
        dateInfo.push(singleDate);
      }
      return dateInfo;
    },

    removeHotspotList () {
      const hotspotButtons = document
        .getElementById('hotspot-list')
        .querySelectorAll('.collapsible');
      hotspotButtons.forEach((button) => {
        // button.parentNode.remove()
        button.parentNode.style.display = 'none';
      });
    },

    removeImages () {
      this.isHotspotImageON = false;
      const hotspotButtons =
        (this.map,
        document
          .getElementById('hotspot-list')
          .querySelectorAll('.collapsible'));
      let i = 0;
      return (
        hotspotButtons.forEach((button) => {
          'block' === button.nextElementSibling.style.display &&
            (setTimeout(() => {
              button.click();
            }, 10),
            (i += 1));
        }),
        i
      );
    },

    loadHotspotLayers () {
      if (this.invalidDateFilter) {
        return;
      }
      this.showHotspotImages = false;
      const _this = this;
      const vm = this;

      vm.featureList.clear();
      vm.setExtentFeatureSize();
      let cqlFilter = '';
      let fromDate;
      let toDate;
      if (vm.hasDateFilter()) {
        if (vm.thermalSingleDate != undefined) {
          const singleDate = vm.thermalSingleDate.replace(/-/g, '');
          cqlFilter =
            `strStartsWith(flight_datetime,'${  singleDate  }')=true`;
        } else if (vm.thermalToDate == '') {
          fromDate = vm.thermalFromDate.replace(/-/g, '');
          cqlFilter = `flight_datetime>'${  fromDate  }'`;
        } else {
          toDate = vm.thermalToDate.replace(/-/g, '');
          fromDate = vm.thermalFromDate.replace(/-/g, '');
          cqlFilter =
            `flight_datetime between '${  fromDate  }' and '${  toDate  }'`;
        }
      }
      const {map} = vm;
      const imagesRemoved = vm.removeImages();
      const timeout = 10 * imagesRemoved;
      setTimeout(() => {
        map.olMap
          .getLayers()
          .getArray()
          .slice()
          .forEach((layer) => {
            const layerName = layer.get('name');

            //"Thermal Imaging Flight Footprints"===layer.get("name")&&map.olMap.removeLayer(layer),"Flight mosaics"===layer.get("name")&&map.olMap.removeLayer(layer)
            // if (layer.get("name") == "Thermal Imaging Hotspots"){
            // 	map.olMap.removeLayer(layer)
            // }
            if (
              layerName.startsWith('Hotspot image') ||
              layerName.startsWith('Thermal Imaging Hotspots') ||
              layerName.startsWith('Thermal Imaging Flight Footprints') ||
              layerName.startsWith('Flight mosaics')
            ) {
              map.olMap.removeLayer(layer);
            }
          });
        vm.hotspotLayer.hotspotFilter = cqlFilter;
        //Use footprint to set extent,then remove
        vm.flightFootprintLayer.hotspotFilter = cqlFilter;
        vm.flightFootprintLayer.style = vm.footprintStyle;
        const footprintOLLayer = map.createWFSLayer(vm.flightFootprintLayer);
        map.olMap.addLayer(footprintOLLayer);
        footprintOLLayer.refresh();

        map.olMap
          .getLayers()
          .getArray()
          .slice()
          .forEach((layer) => {
            if (layer.get('name') == 'Thermal Imaging Flight Footprints') {
              map.olMap.removeLayer(layer);
            }
          });
        const insertPosition = map.olMap.getLayers().getArray().length;
        map.createWMSLayerHotspots(cqlFilter, insertPosition);
        const mosaicPosition = insertPosition;

        if (vm.showFlightFootprint) {
          //vm.flightFootprintLayer.style = vm.footprintStyle
          map.olMap.addLayer(footprintOLLayer);
          footprintOLLayer.refresh();
        }

        if (vm.showRawImageMosaic) {
          const dateInfo = _this.getDateInfoForMosaics(vm);
          map.createWMSLayer(mosaicPosition, dateInfo);
        }
        const hotspotOLLayer = map.createWFSLayer(vm.hotspotLayer);
        hotspotOLLayer
          .getSource()
          .retrieveFeatures(cqlFilter, (features) => {
            vm.features.clear();
            vm.updateFeatureFilter(0);
            vm.features.extend(features.sort(vm.featureOrder));
            // $.each(features, function (index, feature){
            // 	var imagesString = feature.get('images')
            // 	var imagesArray = imagesString.split(',')
            // 	feature.shortImages = imagesArray
            // })
          });
      }, timeout);
    },

    clearHotspotLayers () {
      this.showHotspotImages = false;
      this.removeImages();
      this.removeHotspotLayers();
      this.removeHotspotList();
      setTimeout(() => {
        this.removeHotspotMosaic();
      }, 100);
    },

    featureFilter (f) {
      const search = this.search ? this.search.toLowerCase().trim() : '';
      const found =
        !search ||
        this.fields.some((key) => {
          return (`${  f.get(key)}`).toLowerCase().includes(search);
        });
      return found;
    },

    featureOrder (a, b) {
      const as = [a.get('flight_datetime'), a.get('hotspot_no')];
      const bs = [b.get('flight_datetime'), b.get('hotspot_no')];
      if (as[0] < bs[0]) {
        return 1;
      } else if (as[0] > bs[0]) {
        return -1;
      } else if (as[1] < bs[1]) {
        return 1;
      } else if (as[1] > bs[1]) {
        return -1;
      }
      return 0;
    },

    //filter the loaded hotspot features
    updateFeatureFilter (wait) {
      const vm = this;
      vm.flights = [];
      if (!vm._updateFeatureFilter) {
        vm._updateFeatureFilter = debounce(() => {
          let list = vm.features.getArray();
          //var list = vm.features.getArray().sort(vm.featureOrder)
          if (vm.hasFeatureFilter) {
            list = list.filter(vm.featureFilter);
          }
          if (vm.hasDateFilter()) {
            if (vm.thermalSingleDate != undefined) {
              const singleDate = vm.thermalSingleDate.replace(/-/g, '');
              list = list.filter((feature) => {
                return feature.get('flight_datetime').startsWith(singleDate);
              });
            } else if (vm.showDateRange) {
              const start = vm.thermalFromDate
                .replace(/-/g, '')
                .replace(' ', '_')
                .replace(':', '');
              const end = vm.thermalToDate
                .replace(/-/g, '')
                .replace(' ', '_')
                .replace(':', '');
              if (end === '') {
                list = list.filter((feature) => {
                  return feature.get('flight_datetime') > start;
                });
              } else {
                list = list.filter((feature) => {
                  return (
                    feature.get('flight_datetime') > start &&
                    feature.get('flight_datetime') < end
                  );
                });
              }
            }
            if (list.length == 0) {
              alert('No hotspots recorded in that period');
              return;
            }

            list.forEach((feature) => {
              const flight = feature.get('flight_datetime');
              if (!vm.flights.includes(flight)) {
                vm.flights.push(flight);
              }
            });
          }

          vm.featureList.clear();
          vm.featureList.extend(list);

          //get extent of filtered features and set extent of map to this
          if (!vm.showFlightFootprint) {
            const extent = list[0].getGeometry().getExtent(); //.slice(0)
            list.forEach((feature) => {
              extend(extent, feature.getGeometry().getExtent());
            });
            vm.map.olMap.getView().fit(extent, vm.map.olMap.getSize());
          }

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
                  !list.find((f) => {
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
        vm._updateFeatureFilter.call({ wait });
      }
    },

    //filter the loaded footprints
    updateFootprintFilter (wait) {
      const vm = this;
      if (!vm._updateFootprintFilter) {
        vm._updateFootprintFilter = debounce(() => {
          let list = vm.footprints.getArray();
          if (vm.hasFeatureFilter) {
            list = list.filter(vm.featureFilter);
          }
          if (vm.hasDateFilter()) {
            if (vm.thermalSingleDate != undefined) {
              const singleDate = vm.thermalSingleDate.replace(/-/g, '');
              list = list.filter((feature) => {
                return feature.get('flight_datetime').startsWith(singleDate);
              });
            } else if (vm.showDateRange) {
              const start = vm.thermalFromDate
                .replace(/-/g, '')
                .replace(' ', '_')
                .replace(':', '');
              const end = vm.thermalToDate
                .replace(/-/g, '')
                .replace(' ', '_')
                .replace(':', '');
              if (end === '') {
                list = list.filter((feature) => {
                  return feature.get('flight_datetime') > start;
                });
              } else {
                list = list.filter((feature) => {
                  return (
                    feature.get('flight_datetime') > start &&
                    feature.get('flight_datetime') < end
                  );
                });
              }
            }
          }
          vm.footprintList.clear();
          vm.footprintList.extend(list);

          //get extent of filtered features and set extent of map to this
          const extent = list[0].getGeometry().getExtent(); //.slice(0)
          list.forEach((feature) => {
            extend(extent, feature.getGeometry().getExtent());
          });
          vm.map.olMap.getView().fit(extent, vm.map.olMap.getSize());
        }, 500);
      }
      if (wait === 0) {
        vm._updateFootprintFilter.call({ wait: 1 });
      } else if (wait === undefined || wait === null) {
        vm._updateFootprintFilter();
      } else {
        vm._updateFootprintFilter.call({ wait });
      }
    },

    toggleImageList (event, feature) {
      //event.target is the button wh was clicked; its nextElementSibling is the associated content (list of images for that hotspot)
      const imagesString = feature.get('images');
      const imagesArray = imagesString.split(',');
      this.showHotspotImages = true;
      const selectedFeature = this.featurelist.find((f) => {
        return f.id_ === feature.id_;
      });
      selectedFeature.shortImages = imagesArray;
      const hotspotID = event.target.innerHTML;
      const imageListContent = event.target.nextElementSibling;
      if (imageListContent.style.display === 'block') {
        const {children} = imageListContent; //HTML Collection object
        for (const item of children) {
          item.innerHTML = item.innerHTML
            .replace('<b>', '')
            .replace(' ON</b>', '');
        }
        imageListContent.style.display = 'none';
        const {map} = this;
        // Close any single images for this hotspot
        map.olMap.getLayers().forEach((layer) => {
          if (layer) {
            if (layer.get('name') === `Hotspot image ${  hotspotID}`) {
              map.olMap.removeLayer(layer);
            }
          }
        });
        this.isHotspotImageON = false;
      } else {
        imageListContent.style.display = 'block';
      }
    },

    listImageFiles (f) {
      //Not used at present
      const imagesString = f.get('images');
      const imagesArrayPrelim = imagesString.split(',');
      const imagesArray = [];
      imagesArrayPrelim.forEach((item) => {
        const pos1 = item.indexOf('/PNGs/') + 6;
        const pos2 = item.indexOf('.png');
        const imageName = item.slice(pos1, pos2);
        imagesArray.push(imageName);
      });
      return imagesArray;
    },

    showImage (flightDateTime, hotspotNo, file) {
      file = file.replace(' ', ''); // Get rid of whitespace
      const {map} = this;
      let hotspotsPosition = 0;
      this.isHotspotImageON = true;
      if (this.showRawImageMosaic) {
        this.toggleRawImageMosaic();
      }
      // Close any other single images for the same hotspot
      map.olMap.getLayers().forEach((layer) => {
        if (layer) {
          if (
            layer.get('name') ===
            `Hotspot image ${  flightDateTime  } ${  hotspotNo}`
          ) {
            map.olMap.removeLayer(layer);
          }
        }
      });
      // Add new single image
      // TODO: This variable was not referenced
      // var position = map.olMap.getLayers().getArray().length - 1
      map.olMap.getLayers().forEach((layer) => {
        if (layer.get('name') === 'Flight mosaics') {
          // TODO: Resolve unused variable
          // mosaicLoaded = true
        }
        if (layer.get('name') === 'Thermal Imaging Hotspots') {
          hotspotsPosition = map.olMap
            .getLayers()
            .getArray()
            .findIndex((l) => {
              return l === layer;
            });
          // TODO: Resolve unused variable
          // hotspotsLoaded = true
        }
      });
      const position = hotspotsPosition;
      map.createWMSLayerSingleImage(position, flightDateTime, hotspotNo, file);
    },

    changeButtons (event) {
      const siblingButtons = this.getSiblingButtons(event.target);
      if (
        !event.target.innerHTML.endsWith(' ON') &&
        !event.target.innerHTML.endsWith(' ON</b>')
      ) {
        event.target.innerHTML =
          `${event.target.innerHTML.replace('image ', '<b>image ')  } ON</b>`;
      }
      siblingButtons.forEach((item) => {
        item.innerHTML = item.innerHTML
          .replace('<b>', '')
          .replace(' ON</b>', '');
      });
    },

    getSiblingButtons (buttonElement) {
      const siblings = [];
      let sibling = buttonElement.parentNode.firstChild;
      while (sibling) {
        if (sibling.nodeType === 1 && sibling !== buttonElement) {
          siblings.push(sibling);
        }
        sibling = sibling.nextSibling;
      }
      return siblings;
    },

    removeHotspotLayers () {
      //not used at present (the removal is done in map.vue L1811)
      try {
        const {map} = this;
        // Remove layers if exist
        map.active.olLayers.forEach((layer) => {
          if (layer.get('name') === 'Thermal Imaging Hotspots') {
            map.olMap.removeLayer(layer);
          }
          if (layer.get('name') === 'Thermal Imaging Flight Footprints') {
            map.olMap.removeLayer(layer);
          }
        });
      } catch (ex) {
        alert(ex);
      }
    },

    removeHotspotMosaic () {
      //not used at present (the removal is done in map.vue L1811)
      try {
        const {map} = this;
        // Remove layers if exist
        map.olMap.getLayers().forEach((layer) => {
          if (layer.get('name') === 'Flight mosaics') {
            map.olMap.removeLayer(layer);
          }
        });
      } catch (ex) {
        alert(ex);
      }
    },

    showEmailComposerPanel_OLD () {
      this.showEmailComposer = !this.showEmailComposer;
      const vm = this;
      if (vm.emailList.length == 0) {
        if (env.gokartService == '') {
          env.gokartServicewindow.location.href.slice(0, -4);
        }
        $.get(`${env.gokartService  }/hotspot_email_list`).then(
          (response) => {
            const jsonObject = JSON.parse(response);
            vm.emailList = jsonObject['objects'];
            const select = document.getElementById('emailRecipient');
            for (const email in vm.emailList) {
              select.add(new Option(vm.emailList[email]));
            }
          },
        );
      }
    },

    showEmailComposerPanel () {
      if (this.flights.length == 0 && this.showEmailComposer == 0)
        {return void alert(
          'The email function is designed to work only if one or more hotspot flights are loaded in the map.',
        );}
      this.showEmailComposer = !this.showEmailComposer;
      const vm = this;
      if (vm.emailList.length == 0) {
        if (env.gokartService == '') {
          env.gokartServicewindow.location.href.slice(0, -4);
        }
        $.get(`${env.gokartService  }/hotspot_email_list`).then(
          (response) => {
            vm.emailList = JSON.parse(response);
            const select = document.getElementById('emailRecipient');
            for (const item in vm.emailList) {
              select.add(new Option(vm.emailList[item]['email']));
            }
          },
        );
      }
    },

    sendEmail_OLD () {
      const recipient = document.getElementById('emailRecipient').value;
      const messageText = document.getElementById('emailText').value;
      const vm = this;
      let cqlFilter = '';
      if (vm.hasDateFilter()) {
        if (vm.thermalSingleDate != undefined) {
          const singleDate = vm.thermalSingleDate.replace(/-/g, '');
          cqlFilter =
            `strStartsWith(flight_datetime, '${  singleDate  }') = true`;
        }
      }

      // TODO: Fix unused variable
      // var dateInfo = this.getDateInfoForMosaics(vm)
      if (messageText.length == 0) {
        alert('You need to type in a message.');
        return;
      }
      $.get(
        `${env.gokartService 
          }/send_hotspot_email/${ 
          recipient 
          }/${ 
          messageText 
          }/${ 
          vm.flights 
          }/${ 
          cqlFilter}`,
      ).then((response) => {
        alert(response);
      });
    },

    sendEmail () {
      let recipient = document.getElementById('emailRecipient').value,
        messageText = document.getElementById('emailText').value,
        vm = this,
        cqlFilter = '';
      if (vm.hasDateFilter() && void 0 != vm.thermalSingleDate) {
        cqlFilter =
          `strStartsWith(flight_datetime, '${ 
          vm.thermalSingleDate.replace(/-/g, '') 
          }') = true`;
      }
      this.getDateInfoForMosaics(vm);
      if (0 == messageText.length)
        {return void alert('You need to type in a message.');}
      try {
        $.get(
          `${env.gokartService 
            }/send_hotspot_email/${ 
            recipient 
            }/${ 
            messageText 
            }/${ 
            vm.flights 
            }/${ 
            cqlFilter}`,
        ).then((response) => {
          alert(response);
        });
      } catch (err) {
        alert(`${err.name  }: ${  err.message}`);
      }
    },

    setExtentFeatureSize () {
      // var size = 0
      // this.featureList.forEach(function(feat){
      //     if (feat.inViewport) {
      // 		console.log("setting feature size.......")
      //         ++size
      //     }
      // })
      // this.extentFeaturesSize = size
      const size = this.featureList
        .getArray()
        .reduce(
          (accumulator, feat) =>
            feat.inViewport ? accumulator + 1 : accumulator,
          0,
        );
      this.extentFeaturesSize = size;
    },

    updateViewport (wait) {
      const vm = this;
      if (!vm._updateViewport) {
        vm._updateViewport = debounce(() => {
          const viewportExtent = vm.map.extent;
          vm.features.forEach((feat) => {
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
        //vm._updateViewport()
        vm._updateViewport.call({ wait: 1 });
      } else {
        vm._updateViewport.call({ wait });
      }
    },

    updateViewport_NEW (wait) {
      const vm = this;
      (vm._updateViewport ||
        (vm._updateViewport = debounce(() => {
          const viewportExtent = vm.map.extent;
          vm.features.forEach((feat) => {
            feat.inViewport =
              feat.getGeometry() &&
              containsCoordinate(
                viewportExtent,
                feat.getGeometry().getCoordinates(),
              );
          });
          vm.setExtentFeatureSize();
          vm.viewportOnly && (vm.revision += 1);
        }, 500)),
        0 === wait
          ? vm._updateViewport.call({ wait: 1 })
          : void 0 === wait || null === wait
            ? vm._updateViewport()
            : vm._updateViewport.call({ wait }));
    },

    clipToSelection () {
      if (this.selectedFeatures.getLength() === 0) {
        return;
      }
      this.clippedFeatures.splice(0, this.clippedFeatures.length);
      for (let index = 0; index < this.selectedFeatures.getLength(); index++) {
        this.clippedFeatures.push(
          this.selectedFeatures.item(index).get('deviceid'),
        );
      }
      if (this.clippedOnly) {
        this.updateCQLFilter();
      }
    },

    //filter the loaded features based on report name and fire number
    setup () {
      this.$nextTick(this.adjustHeight);
    },

    teardown () {
      this.annotations.selectable.splice(0, this.annotations.selectable.length);
    },
  },
};
</script>

<style>
#thermalFromDate,
#thermalToDate,
#singleDate {
  cursor: pointer;
}

/* Style the button that is used to open and close the collapsible content */
.collapsible {
  background-color: #eee;
  color: #444;
  cursor: pointer;
  padding: 10px;
  width: 100%;
  border: 1px solid #009;
  text-align: left;
  outline: none;
  font-size: 15px;
}

/* Add a background color to the button if it is clicked on (add the .active class with JS), and when you move the mouse over it (hover) */
.active,
.collapsible:hover {
  background-color: #ccc;
}

/* Style the collapsible content. Note: hidden by default */
.showImages {
  padding: 0 1px;
  display: none;
  overflow: hidden;
  background-color: #f1f1f1;
}

/*Button colours*/
.red {
  background-color: red;
}
.blue {
  background-color: blue;
}
</style>
