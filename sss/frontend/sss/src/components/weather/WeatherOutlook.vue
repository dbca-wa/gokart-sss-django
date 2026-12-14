<template>
  <div v-cloak id="weatheroutlook" class="tabs-panel">
    <div class="row">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="setting-tabs">
          <div id="weatheroutlook-settings">
            <div class="tool-slice row collapse">
              <div class="small-12">
                <label style="font-weight: bold">{{ outlookTitle }}</label>
              </div>
              <div class="small-12">
                <hr class="small-12" />
              </div>
            </div>

            <div class="tool-slice row collapse">
              <div class="small-4">
                <label class="tool-label">Outlook Days:</label>
              </div>
              <div class="small-8">
                <select
                  v-model="outlookDays"
                  name="weatheroutlookOutlookDays"
                  :disabled="isDayReadonly"
                  @change="systemsetting.saveState(10000)"
                >
                  <option value="1">Today</option>
                  <option value="2">2 Days</option>
                  <option value="3">3 Days</option>
                  <option value="4">4 Days</option>
                  <option value="6">6 Days</option>
                  <option value="7">7 Days</option>
                </select>
              </div>
            </div>

            <div class="tool-slice row collapse">
              <div class="small-4">
                <label class="tool-label">Outlook Times:</label>
              </div>
              <div class="small-8">
                <select
                  v-model="reportType"
                  name="weatheroutlookReportType"
                  :disabled="isTimeReadonly"
                  @change="systemsetting.saveState(10000)"
                >
                  <option value="1">Hourly</option>
                  <option value="2">2 Hourly</option>
                  <option value="3">3 Hourly</option>
                  <option value="4">4 Hourly</option>
                  <option value="6">6 Hourly</option>
                  <option value="0">Others</option>
                </select>
                <div v-show="reportType == 0">
                  <input
                    v-model="editingReportHours"
                    type="text"
                    placeholder="hours(0-23) separated by ','"
                    :disabled="isTimeReadonly"
                    @blur="formatReportHours"
                    @keyup="formatReportHours"
                  />
                </div>
              </div>
              <div
                v-show="outlookTool.toolid != 'weather-outlook-amicus'"
                class="small-12"
              >
                <hr class="small-12" />
              </div>
            </div>
          </div>

          <div
            v-show="outlookTool.toolid != 'weather-outlook-amicus'"
            id="weatheroutlook-data-config"
            class="tool-slice row collapse"
          >
            <div class="columns">
              <ul class="accordion" data-accordion>
                <li class="accordion-item" data-accordion-item>
                  <!-- Accordion tab title -->
                  <a href="#" class="accordion-title">Daily Title</a>
                  <!-- Accordion tab content: it would start in the open state due to using the `is-active` state class. -->
                  <div
                    id="weatheroutlook-header"
                    class="accordion-content scroller"
                    data-tab-content
                  >
                    <textarea
                      id="daily-title"
                      v-model="dailyTitle"
                      type="text"
                      rows="4"
                      style="width: 100%; resize: vertical"
                      placeholder="{date}"
                      :readonly="isDailyTitleReadonly"
                      @blur="checkDailyTitle"
                      @keyup="checkDailyTitle"
                    >
                    </textarea>
                    <div class="row feature-row status-row">
                      <div class="small-4">
                        <div class="outlook-datasources">date</div>
                      </div>
                      <div class="small-8">
                        <div class="outlook-datasources">outlook date</div>
                      </div>
                    </div>
                    <div
                      v-for="(ds, index) in dailyDatasources"
                      :key="index"
                      class="row feature-row status-row"
                    >
                      <div class="small-4">
                        <div class="outlook-datasources">{{ ds.var }}</div>
                      </div>
                      <div class="small-8">
                        <div class="outlook-datasources">{{ ds.name }}</div>
                      </div>
                    </div>
                  </div>
                </li>
                <li class="accordion-item is-active" data-accordion-item>
                  <!-- Accordion tab title -->
                  <a href="#" class="accordion-title">Chosen Columns</a>
                  <!-- Accordion tab content: it would start in the open state due to using the `is-active` state class. -->
                  <div class="accordion-content" data-tab-content>
                    <div
                      id="weatheroutlook-columns"
                      class="scroller"
                      style="margin-left: -16px; margin-right: -16px"
                    >
                      <div style="margin-left: 16px; margin-right: 16px">
                        <template
                          v-for="(index, column) in columnRevision &&
                          outlookColumns"
                          :key="index"
                        >
                          <template v-if="column.group">
                            <div
                              id="active-column-{{index}}"
                              class='row feature-row {{column===selectedColumn?"feature-selected":""}}'
                              @click="selectColumn(index, -1, column)"
                            >
                              <div class="small-12">
                                {{ column.group }}
                                <div
                                  v-show="!isColumnsReadonly"
                                  class="text-right float-right"
                                >
                                  <a
                                    v-show="!column.required"
                                    class="button tiny secondary alert"
                                    title="Remove"
                                    @click.stop.prevent="
                                      removeColumn(index, -1, column)
                                    "
                                    ><i class="fa fa-close"></i
                                  ></a>
                                  <a
                                    :disabled="index <= 0"
                                    title="Move Up"
                                    class="button tiny secondary"
                                    @click.stop.prevent="
                                      moveUp(index, -1, column)
                                    "
                                  >
                                    <i class="fa fa-arrow-up"></i>
                                  </a>
                                  <a
                                    :disabled="
                                      index >= outlookColumns.length - 1
                                    "
                                    title="Move Down"
                                    class="button tiny secondary"
                                    @click.stop.prevent="
                                      moveDown(index, -1, column)
                                    "
                                  >
                                    <i class="fa fa-arrow-down"></i>
                                  </a>
                                </div>
                              </div>
                            </div>
                            <div
                              v-for="(subcolumn, subindex) in columnRevision &&
                              column.datasources"
                              id="active-column-{{index}}-{{subindex}}"
                              :key="subindex"
                              class='row feature-row {{subcolumn===selectedColumn?"feature-selected":""}}'
                              style="margin-left: 0px"
                              @click.stop.prevent="
                                selectColumn(index, subindex, subcolumn)
                              "
                            >
                              <div class="small-12">
                                {{ subcolumn.name }}
                                <div
                                  v-show="!isColumnsReadonly"
                                  class="text-right float-right"
                                >
                                  <a
                                    v-show="!subcolumn.required"
                                    class="button tiny secondary alert"
                                    title="Remove"
                                    @click.stop.prevent="
                                      removeColumn(index, subindex, subcolumn)
                                    "
                                    ><i class="fa fa-close"></i
                                  ></a>
                                  <a
                                    :disabled="subindex <= 0"
                                    title="Move Up"
                                    class="button tiny secondary"
                                    @click.stop.prevent="
                                      moveUp(index, subindex, subcolumn)
                                    "
                                  >
                                    <i class="fa fa-arrow-up"></i>
                                  </a>
                                  <a
                                    :disabled="
                                      subindex >= column.datasources.length - 1
                                    "
                                    title="Move Down"
                                    class="button tiny secondary"
                                    @click.stop.prevent="
                                      moveDown(index, subindex, subcolumn)
                                    "
                                  >
                                    <i class="fa fa-arrow-down"></i>
                                  </a>
                                </div>
                              </div>
                            </div>
                          </template>
                          <template v-if="column.id">
                            <div
                              id="active-column-{{index}}"
                              class='row feature-row {{column===selectedColumn?"feature-selected":""}}'
                              @click="selectColumn(index, -1, column)"
                            >
                              <div class="small-12">
                                {{ column.name }}
                                <div
                                  v-show="!isColumnsReadonly"
                                  class="text-right float-right"
                                >
                                  <a
                                    v-show="!column.required"
                                    class="button tiny secondary alert"
                                    title="Remove"
                                    @click.stop.prevent="
                                      removeColumn(index, -1, column)
                                    "
                                    ><i class="fa fa-close"></i
                                  ></a>
                                  <a
                                    :disabled="index <= 0"
                                    title="Move Up"
                                    class="button tiny secondary"
                                    @click.stop.prevent="
                                      moveUp(index, -1, column)
                                    "
                                  >
                                    <i class="fa fa-arrow-up"></i>
                                  </a>
                                  <a
                                    :disabled="
                                      index >= outlookColumns.length - 1
                                    "
                                    title="Move Down"
                                    class="button tiny secondary"
                                    @click.stop.prevent="
                                      moveDown(index, -1, column)
                                    "
                                  >
                                    <i class="fa fa-arrow-down"></i>
                                  </a>
                                </div>
                              </div>
                            </div>
                          </template>
                        </template>
                      </div>
                    </div>

                    <div
                      id="weatheroutlook-column-editor"
                      class="row"
                      style="margin-left: -10px; margin-right: -10px"
                    >
                      <div class="small-4">
                        <label class="tool-label">Title:</label>
                      </div>
                      <div class="small-8">
                        <input
                          v-model="editingColumnTitle"
                          type="text"
                          :disabled="
                            isColumnsReadonly ||
                            !selectedColumn ||
                            selectedColumn.group
                          "
                          @blur="changeColumnTitle()"
                          @keyup="changeColumnTitle"
                        />
                      </div>
                      <div class="small-4">
                        <label class="tool-label">Group:</label>
                      </div>
                      <div class="small-8">
                        <input
                          v-model="editingColumnGroup"
                          type="text"
                          list="column-groups"
                          :disabled="isColumnsReadonly || !selectedColumn"
                          @blur="changeColumnGroup()"
                          @keyup="changeColumnGroup"
                        />
                        <datalist id="column-groups">
                          <option
                            v-for="(group, index) in columnGroups"
                            :key="index"
                            :value="group"
                          ></option>
                        </datalist>
                      </div>
                    </div>
                  </div>
                </li>
                <li class="accordion-item" data-accordion-item>
                  <!-- Accordion tab title -->
                  <a href="#" class="accordion-title">Available Columns</a>
                  <!-- Accordion tab content: it would start in the open state due to using the `is-active` state class. -->
                  <div
                    id="weatheroutlook-datasources"
                    class="accordion-content scroller"
                    data-tab-content
                  >
                    <div class="row">
                      <div class="switch tiny">
                        <input
                          id="toggleDailyDatasources"
                          class="switch-input"
                          type="checkbox"
                          :checked="showDailyDatasources"
                          @change="showDailyDatasources = !showDailyDatasources"
                        />
                        <label
                          class="switch-paddle"
                          for="toggleDailyDatasources"
                        >
                          <span class="show-for-sr"
                            >Show daily datasources</span
                          >
                        </label>
                      </div>
                      <label for="toggleDailyDatasources" class="side-label"
                        >Show daily datasources</label
                      >
                      <a
                        title="Refresh"
                        style="margin-left: 120px"
                        @click.stop.prevent="refreshDatasources(true)"
                        ><i class="fa fa-refresh"></i
                      ></a>
                    </div>

                    <template v-for="(ds, index) in datasources" :key="index">
                      <div v-if="isShow(ds)" class="row feature-row status-row">
                        <div class="small-12">
                          {{ ds.name }}
                          <div class="text-right float-right">
                            <div class="switch tiny" @click.stop>
                              <input
                                id="outlook_ds_{{ $index }}"
                                class="switch-input ctlgsw"
                                :disabled="isColumnsReadonly || ds.required"
                                type="checkbox"
                                :checked="isDatasourceSelected(ds)"
                                @change="toggleDatasource(ds)"
                              />
                              <label
                                class="switch-paddle"
                                for="outlook_ds_{{ $index }}"
                              >
                                <span class="show-for-sr">Toggle</span>
                              </label>
                            </div>
                          </div>
                        </div>
                        <div class="small-6 datasource-desc">
                          <div class="outlook-datasources">
                            Type: {{ ds.metadata.type }}
                          </div>
                        </div>
                        <div class="small-6 datasource-desc">
                          <div
                            v-if="isDegreeUnit(ds)"
                            class="outlook-datasources"
                          >
                            Unit: &deg;
                          </div>
                          <div
                            v-if="ds.metadata.unit && !isDegreeUnit(ds)"
                            class="outlook-datasources"
                          >
                            Unit: {{ ds.metadata.unit }}
                          </div>
                        </div>
                        <div class="small-12 datasource-desc">
                          <div class="outlook-datasources">
                            Title: {{ ds.options.title }}
                          </div>
                        </div>
                        <div class="small-12 datasource-desc">
                          <div class="outlook-datasources">
                            Updated:
                            {{
                              ds.metadata.refresh_time
                                ? ds.metadata.refresh_time.toLocaleString()
                                : ''
                            }}
                          </div>
                        </div>
                      </div>
                    </template>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <form
      id="get_weatheroutlook"
      name="weatheroutlook"
      action="/weatheroutlook/html"
      method="post"
      target="weatheroutlook"
    >
      <input id="weatheroutlook_data" type="hidden" name="data" />
    </form>
  </div>
</template>

<script>
import { mapState } from 'pinia';

import { saveAs } from 'file-saver';

import Draw from 'ol/interaction/Draw';

import Collection from 'ol/Collection';
import Feature from 'ol/Feature';

import Style from 'ol/style/Style';
import Icon from 'ol/style/Icon';

import Point from 'ol/geom/Point';

import VectorSource from 'ol/source/Vector';

import VectorLayer from 'ol/layer/Vector';

import { getDatetimes, submitForm } from '@/utils';

import { getDefaultOutlookColumns } from '@/config/weatherOutlookDefaults';

import pinSvg from '@/assets/images/pin.svg';
import weatherOutlookDefaultSvg from '@/assets/images/weather-outlook-default.svg';
import weatherOutlookCustomizedSvg from '@/assets/images/weather-outlook-customized.svg';
import weatherOutlookAmicusSvg from '@/assets/images/weather-outlook-amicus.svg';

import { useAnnotationsStore } from '@/stores/annotations';
import { useSettingsStore } from '@/stores/settings';
import { useLoadingStore } from '@/stores/loading';
import { useSystemSettingStore } from '@/stores/systemSetting';
import { useMapStore } from '@/stores/map';
import { useStateStore } from '@/stores/state';
import { useWeatherOutlookStore } from '@/stores/weatherOutlook';
import { useLayoutStore } from '@/stores/layout';

const OUTLOOK_TOOLS = [
  {
    toolid: 'weather-outlook-default',
    title: 'Default 4 Day Weather Outlook',
    icon: weatherOutlookDefaultSvg,
    fixed_columns: true,
  },
  {
    toolid: 'weather-outlook-customized',
    title: 'Customized Weather Outlook',
    icon: weatherOutlookCustomizedSvg,
    fixed_columns: false,
  },
  {
    toolid: 'weather-outlook-amicus',
    title: 'Weather Outlook Amicus Export',
    icon: weatherOutlookAmicusSvg,
    fixed_columns: true,
  },
];

export default {
  setup() {
    return {
      pinSvg,
      weatherOutlookDefaultSvg,
      weatherOutlookCustomizedSvg,
      weatherOutlookAmicusSvg,
    };
  },
  data() {
    return {
      format: 'html',
      initialized: false,
      showDailyDatasources: false,
      editingReportHours: '',
      editingColumnTitle: '',
      editingColumnGroup: '',
      selectedRow: null,
      selectedDatasource: {},
      selectedIndex: -1,
      selectedSubindex: -1,
      selectedColumn: null,
      outlookTool: {},
      weatherOutlookTool: null,
      outlookTools: OUTLOOK_TOOLS,
      showSettings: false,
      revision: 1,
      columnRevision: 1,
      datasourceLists: null,
      defaultOutlookSetting: {},
      overlay: null,
      dailyData: {},
      features: null,
      style: null,
      source: null,
      weatheroutlookStatus: null,
      filenameRegularExpression: new RegExp('filename=[\'"](.+)[\'"]'),
      columnEditorHeight: null,
      columnGroupsByTool: {},
    };
  },
  // parts of the template to be computed live
  computed: {
    ...mapState(useLayoutStore, ['screenHeight', 'leftPanelHeadHeight']),
    ...mapState(useStateStore, ['activeMenu', 'activeSubmenu']),
    loading() {
      return useLoadingStore();
    },
    map() {
      return useMapStore().component;
    },
    systemsetting() {
      return useSystemSettingStore().component;
    },
    annotationsReady() {
      return useAnnotationsStore().ready;
    },
    annotations() {
      return useAnnotationsStore().component;
    },
    dailyDatasources() {
      return (
        this.columnRevision &&
        (this.datasourceLists ? this.datasourceLists['dailyDatasources'] : [])
      );
    },
    datasources() {
      return (
        this.columnRevision &&
        (this.datasourceLists ? this.datasourceLists['datasources'] : [])
      );
    },
    isDayReadonly() {
      return this.outlookTool.toolid === 'weather-outlook-default';
    },
    isDailyTitleReadonly() {
      return this.outlookTool.toolid !== 'weather-outlook-customized';
    },
    isTimeReadonly() {
      return this.outlookTool.toolid === 'weather-outlook-default';
    },
    isColumnsReadonly() {
      return (
        !this.initialized ||
        this.outlookTool.toolid !== 'weather-outlook-customized'
      );
    },
    outlookTitle() {
      return this.outlookTool.title;
    },
    outlookSettings() {
      return useSettingsStore().settings.weatheroutlook;
    },
    outlookSetting() {
      // return this.columnRevision && this.getOutlookSetting();
      return this.getOutlookSetting();
    },
    reportType: {
      get() {
        return this.revision && this.getReportType();
      },
      set(value) {
        this.setReportType(value);
        this.revision += 1;
      },
    },
    reportHours: {
      get() {
        return this.revision && this.getReportHours();
      },
      set(value) {
        this.setReportHours(value);
        this.revision += 1;
      },
    },
    dailyTitle: {
      get() {
        return this.revision && this.getDailyTitle();
      },
      set(value) {
        this.setDailyTitle(value);
        this.revision += 1;
      },
    },
    outlookDays: {
      get() {
        return this.revision && this.getOutlookDays();
      },
      set(value) {
        this.setOutlookDays(value);
        this.revision += 1;
      },
    },
    outlookColumns: {
      get() {
        return (
          this.columnRevision &&
          (this.initialized ? this.getOutlookColumns() : [])
        );
      },
      set(value) {
        this.setOutlookColumns(value);
      },
    },
    columnGroups: {
      get() {
        // return this.columnRevision && this.getColumnGroups();
        return this.getColumnGroups();
      },
      set(value) {
        this.setColumnGroups(value);
      },
    },
    reportTimes: {
      get() {
        // return this.revision && this.getReportTimes();
        return this.getReportTimes();
      },
      set(value) {
        this.setReportTimes(value);
      },
    },
    isControlSelected() {
      if (this.annotations) {
        return this.annotations.tool === this.weatherOutlookTool;
      } else {
        return false;
      }
    },
    selectedColumnTitle: {
      get() {
        if (this.selectedColumn === null || this.selectedColumn.group) {
          return '';
        }
        return (
          (this.selectedColumn.options && this.selectedColumn.options.title) ||
          this.selectedDatasource.options.title
        );
      },
      set(value) {
        if (this.selectedColumn === null || this.selectedColumn.group) {
          return;
        }
        const trimmedValue = value.trim();
        if (
          !trimmedValue ||
          this.selectedDatasource.options.title === trimmedValue
        ) {
          if (
            this.selectedColumn.options &&
            'title' in this.selectedColumn.options
          ) {
            delete this.selectedColumn.options['title'];
          }
        } else {
          this.selectedColumn.options = this.selectedColumn.options || {};
          this.selectedColumn.options['title'] = trimmedValue;
        }
      },
    },
  },
  watch: {
    annotationsReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseWeatherOutlookTool();
        }
      },
    },
    isControlSelected(newValue) {
      if (newValue) {
        this.overlay.setMap(this.map.olMap);
      } else {
        this.overlay.setMap(null);
      }
    },
    outlookDays() {
      this.changeOutlookToolTitle();
    },
    outlookTool() {
      this.adjustHeight();
    },
    outlookSetting(newValue) {
      this.editingReportHours = newValue ? newValue.reportHours : '';
    },
    reportType(newValue, oldValue) {
      if (newValue === 0 || oldValue === 0) {
        this.adjustHeight();
      }
    },
  },
  created() {
    this.dailyData = {};
    [this.outlookTool] = this.outlookTools;
  },
  mounted() {
    const vm = this;
    this.weatheroutlookStatus = vm.loading.register(
      'weatheroutlook',
      'BOM Spot Outlook Component',
    );

    this.weatheroutlookStatus.phaseBegin('initialize', 20, 'Initialize');

    this.editingReportHours = this.reportHours;

    this.loadDatasources();

    this.features = new Collection();
    this.features.on('add', (event) => {
      vm.getWeatherOutlook(event.element.getGeometry().getCoordinates());
    });
    this.style = new Style({
      image: new Icon({
        src: pinSvg,
        anchorOrigin: 'bottom-left',
        anchorXUnits: 'pixels',
        anchorYUnits: 'pixels',
        anchor: [8, 0],
      }),
    });
    this.source = new VectorSource({
      features: this.features,
    });
    this.overlay = new VectorLayer({
      source: this.source,
      style: this.style,
    });

    useWeatherOutlookStore().setComponent(this);
  },
  // methods callable from inside the template
  methods: {
    getDatetimes,
    initialiseWeatherOutlookTool() {
      const vm = this;
      //initialize the overlay and interactions
      const weatheroutlookInter = new Draw({
        source: this.source,
        type: 'Point',
        style: this.style,
      });

      weatheroutlookInter.on('drawend', () => {
        vm.features.clear();
      });
      vm.weatherOutlookTool = {
        name: 'WeatherOutlook',
        keepSelection: true,
        interactions: [weatheroutlookInter],
      };

      vm.annotations.tools.push(vm.weatherOutlookTool);

      vm.adjustHeight();

      $.each(vm.outlookTools, (index, tool) => {
        vm.changeOutlookToolTitle(tool.toolid);
      });
    },
    adjustHeight() {
      if (
        this.activeMenu === 'settings' &&
        this.activeSubmenu === 'weatheroutlook'
      ) {
        //the 'chosen columns' is selected by default, so the first time when the user entries into the sportoutlook setting panel, the 'column editor' should have valid height value.
        this.columnEditorHeight =
          this.columnEditorHeight ||
          $('#weatheroutlook-column-editor').height();
        const height =
          this.screenHeight -
          this.leftPanelHeadHeight -
          $('#weatheroutlook-settings').height() -
          200;
        $('#weatheroutlook-header').height(height);
        $('#weatheroutlook-columns').height(height - this.columnEditorHeight);
        $('#weatheroutlook-datasources').height(height);
      }
    },
    open() {
      //active this module
      if (this.activeMenu !== 'settings') {
        $('#menu-tab-settings-label').trigger('click');
      }
      if (this.activeSubmenu !== 'weatheroutlook') {
        $('#weatheroutlook-label').trigger('click');
      }
      if (!$('#offCanvasLeft').hasClass('reveal-responsive')) {
        $('#offCanvasLeft').toggleClass('reveal-responsive');
        this.map.olMap.updateSize();
      }
    },
    getOutlookTool(toolid) {
      return toolid
        ? this.outlookTools.find((o) => {
            return o.toolid === toolid;
          })
        : this.outlookTool;
    },
    getOutlookSetting(toolid = this.outlookTool.toolid) {
      if (toolid === 'weather-outlook-default') {
        return this.revision && this.defaultOutlookSetting;
      }

      if (!this.outlookSettings[toolid]) {
        this.outlookSettings[toolid] = {};
      }

      return this.revision && this.outlookSettings[toolid];
    },
    getReportType(toolid = this.outlookTool.toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;
      if (
        outlookSetting.reportType === null ||
        outlookSetting.reportType === undefined
      ) {
        if (toolid === 'weather-outlook-default') {
          this.setReportType(0, toolid); //others
          this.setReportHours('9,12,15,18', toolid);
        } else if (toolid === 'weather-outlook-customized') {
          this.setReportType(3, toolid); //3 hourly
        } else {
          this.setReportType(1, toolid); //hourly
        }
      }
      return outlookSetting.reportType;
    },
    setReportType(value, toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;
      // TODO: Following line defined unused variable 'toolid', consider removing it
      // toolid = toolid || this.outlookTool.toolid;
      outlookSetting.reportType = parseInt(value);
      outlookSetting.reportTimes = null;
    },
    getReportHours(toolid) {
      if (this.getReportType(toolid) === 0) {
        return this.getOutlookSetting(toolid).reportHours;
      } else {
        return '';
      }
    },
    setReportHours(value, toolid = this.outlookTool.toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;
      outlookSetting.reportHours = value;
      if (this.getReportType(toolid) === 0) {
        outlookSetting.reportTimes = null;
      }
    },
    getDailyTitle(toolid = this.outlookTool.toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;
      if (!outlookSetting.dailyTitle) {
        if (toolid === 'weather-outlook-default') {
          this.setDailyTitle('{date} {weather}', toolid);
        } else if (toolid === 'weather-outlook-customized') {
          this.setDailyTitle('{date} {weather}', toolid);
        } else {
          this.setDailyTitle('{date}', toolid);
        }
      }
      return outlookSetting.dailyTitle;
    },
    setDailyTitle(value, toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;
      outlookSetting.dailyTitle = value;
    },
    getOutlookDays(toolid = this.outlookTool.toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;

      if (!outlookSetting.outlookDays) {
        if (toolid === 'weather-outlook-default') {
          this.setOutlookDays(4, toolid); // 4 days
        } else if (toolid === 'weather-outlook-customized') {
          this.setOutlookDays(4, toolid); // 4 days
        } else {
          this.setOutlookDays(2, toolid); // 2 days
        }
      }
      return outlookSetting.outlookDays;
    },
    setOutlookDays(value, toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;
      outlookSetting.outlookDays = parseInt(value);
    },
    initialiseOutlookColumns(toolid) {
      const outlookSetting = this.getOutlookSetting(toolid);

      if (
        !outlookSetting.outlookColumns ||
        outlookSetting.outlookColumns.length === 0
      ) {
        this.setOutlookColumns(null, toolid);
      }
    },
    getOutlookColumns(toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;

      return outlookSetting?.outlookColumns ?? [];
    },
    setOutlookColumns(columns, toolid = this.outlookTool.toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;

      const selectedColumns =
        !columns || columns.length === 0
          ? getDefaultOutlookColumns(toolid)
          : columns;

      const outlookTool = this.getOutlookTool(toolid);
      outlookSetting.outlookColumns = selectedColumns;

      const columnGroups = this.getColumnGroups(toolid);
      columnGroups.length = 0;

      for (const datasource of this.datasourceLists.datasources) {
        if (!('selected' in datasource)) {
          datasource.selected = {};
        }

        datasource.selected[toolid] = false;
      }

      let required;

      for (
        let index = outlookSetting.outlookColumns.length - 1;
        index >= 0;
        index--
      ) {
        const column = outlookSetting.outlookColumns[index];

        if (column.group) {
          required = false;

          for (
            let subindex = column.datasources.length - 1;
            subindex >= 0;
            subindex--
          ) {
            const subcolumn = column.datasources[subindex];

            const ds = this.datasourceLists.datasources.find(
              (o) =>
                o.workspace === subcolumn.workspace && o.id === subcolumn.id,
            );

            if (ds) {
              ds.selected[toolid] = true;
              subcolumn.name = ds.name;
              subcolumn.required = Boolean(ds.required);
              required = required || subcolumn.required;
            } else {
              // Datasource is unavailable.
              column.datasources.splice(subindex, 1);
            }
          }

          column.required = required;

          const groupIndex = columnGroups.findIndex((o) => o === column.group);

          if (column.datasources.length === 0) {
            outlookSetting.outlookColumns.splice(index, 1);

            if (groupIndex >= 0) {
              columnGroups.splice(groupIndex, 1);
            }
          } else if (groupIndex < 0) {
            columnGroups.push(column.group);
          }
        } else {
          const ds = this.datasourceLists.datasources.find(
            (o) => o.workspace === column.workspace && o.id === column.id,
          );

          if (ds) {
            ds.selected[toolid] = true;
            column.name = ds.name;
            column.required = Boolean(ds.required);
          } else {
            // Datasource is unavailable.
            outlookSetting.outlookColumns.splice(index, 1);
          }
        }
      }

      // Add required columns if the outlook tool's columns are not fixed.
      if (!outlookTool.fixed_columns) {
        for (const ds of this.datasourceLists.datasources) {
          if (ds.required && !ds.selected[toolid]) {
            this.toggleDatasource(ds, true, null, null, toolid);
          }
        }
      }

      columnGroups.sort();

      if (toolid === this.outlookTool.toolid) {
        this.editingColumnTitle = '';
        this.editingColumnGroup = '';
        this.selectedRow = null;
        this.selectedDatasource = null;
        this.selectedIndex = -1;
        this.selectedSubindex = -1;
        this.selectedColumn = null;
        this.columnRevision += 1;
      }
    },
    getColumnGroups(toolid = this.outlookTool.toolid) {
      if (!(toolid in this.columnGroupsByTool)) {
        this.columnGroupsByTool[toolid] = [];
      }

      return this.columnGroupsByTool[toolid];
    },
    setColumnGroups(value, toolid = this.outlookTool.toolid) {
      this.columnGroupsByTool[toolid] = value;
    },

    getReportTimes(toolid = this.outlookTool.toolid) {
      const outlookSetting = this.getOutlookSetting(toolid);

      if (!outlookSetting.reportTimes) {
        const reportTimes = [];
        const reportType = this.getReportType(toolid);

        if (reportType > 0) {
          for (let hour = 0; hour < 24; hour++) {
            if (hour % reportType === 0) {
              reportTimes.push(`${String(hour).padStart(2, '0')}:00:00`);
            }
          }
        } else {
          const reportHours = this.getReportHours(toolid);

          if (reportHours !== null && reportHours !== undefined) {
            const hours = `${this.reportHours}`;

            if (hours.length > 0) {
              for (const hour of hours.split(',')) {
                reportTimes.push(`${String(hour).padStart(2, '0')}:00:00`);
              }
            }
          }
        }

        this.setReportTimes(reportTimes, toolid);
      }

      return outlookSetting.reportTimes;
    },
    setReportTimes(value, toolid) {
      const outlookSetting = toolid
        ? this.getOutlookSetting(toolid)
        : this.outlookSetting;
      outlookSetting.reportTimes = value;
    },
    changeOutlookToolTitle(toolid) {
      const outlookTool = this.getOutlookTool(toolid);
      if (outlookTool.toolid === 'weather-outlook-customized') {
        outlookTool.title = `Customised ${this.getOutlookDays(toolid)} Day Weather Outlook`;
      } else if (outlookTool.toolid === 'weather-outlook-amicus') {
        outlookTool.title = `${this.getOutlookDays(toolid)} Day Weather Outlook Amicus Export`;
      }
    },
    selectSetting(s) {
      this.showSettings = false;
      if (this.outlookTool === s) {
        return;
      }
      this.outlookTool = s;
    },
    selectTool(tool) {
      if (tool.toolid !== 'weather-outlook-default') {
        this.open();
      }
      if (this.outlookTool === tool) {
        return;
      }
      this.outlookTool = tool;
      this.revision += 1;
      this.columnRevision += 1;
    },
    toggleTool(enable) {
      if (!this.weatherOutlookTool) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else if (
        enable === true &&
        this.annotations.tool === this.weatherOutlookTool
      ) {
        //already enabled
      } else if (
        enable === false &&
        this.annotations.tool !== this.weatherOutlookTool
      ) {
        //already disabled
      } else if (this.annotations.tool === this.weatherOutlookTool) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else {
        this.annotations.setTool(this.weatherOutlookTool);
      }
    },
    isToolActivated() {
      return this.isControlSelected;
    },
    isDegreeUnit(ds) {
      return ds.metadata.unit === 'C';
    },
    selectColumn(index, subindex, column) {
      if (this.selectedRow) {
        this.selectedRow.removeClass('feature-selected');
      }
      this.selectedIndex = index;
      this.selectedSubindex =
        subindex < 0 || subindex === null || subindex === undefined
          ? -1
          : subindex;
      this.selectedRow =
        this.selectedSubindex === -1
          ? $(`#active-column-${this.selectedIndex}`)
          : $(`#active-column-${this.selectedIndex}-${this.selectedSubindex}`);
      this.selectedColumn = column;
      if (column.group) {
        //the selected column is a group
        this.selectedDatasource = null;
        this.editingColumnTitle = '';
        this.editingColumnGroup = column.group;
      } else {
        //the selected column is a column
        this.selectedDatasource = this.datasourceLists['datasources'].find(
          (o) => {
            return o.id === column.id;
          },
        );
        this.editingColumnTitle = this.selectedColumnTitle;
        this.editingColumnGroup =
          subindex >= 0 ? this.outlookColumns[index]['group'] : '';
      }

      this.selectedRow.addClass('feature-selected');
    },
    changeColumnTitle(event) {
      if (event && event.type === 'keyup' && event.keyCode !== 13) {
        return;
      }
      if (this.selectedColumnTitle === this.editingColumnTitle) {
        //not changed
        return;
      }
      this.selectedColumnTitle = this.editingColumnTitle;
      this.systemsetting.saveState(10000);
    },
    changeColumnGroup(event) {
      // TODO: During functional testing, verify group merging when the
      // destination group appears after the source group in outlookColumns.
      // Confirm selectedIndex and selectedColumn reference the correct group
      // after the source group is removed.
      if (event?.type === 'keyup' && event.keyCode !== 13) {
        return;
      }

      this.editingColumnGroup = this.editingColumnGroup.trim();

      if (this.selectedColumn.group) {
        // Changing an existing group.
        if (this.editingColumnGroup === this.selectedColumn.group) {
          return;
        }

        const oldGroupIndex = this.columnGroups.findIndex(
          (group) => group === this.selectedColumn.group,
        );

        if (oldGroupIndex >= 0) {
          this.columnGroups.splice(oldGroupIndex, 1);
        }

        if (this.editingColumnGroup) {
          const groupIndex = this.outlookColumns.findIndex(
            (column) => column.group === this.editingColumnGroup,
          );

          if (groupIndex >= 0) {
            // Move columns into an existing group.
            this.outlookColumns[groupIndex].datasources.push(
              ...this.selectedColumn.datasources,
            );

            this.outlookColumns.splice(this.selectedIndex, 1);

            // Adjust the index after removing the original group.
            const newIndex =
              this.selectedIndex < groupIndex ? groupIndex - 1 : groupIndex;

            this.selectedIndex = newIndex;
            this.selectedSubindex = -1;
            this.selectedColumn = this.outlookColumns[newIndex];
            this.selectedRow = null;
            this.selectedDatasource = null;
            this.editingColumnTitle = '';
          } else {
            // Rename the existing group.
            this.outlookColumns[this.selectedIndex].group =
              this.editingColumnGroup;

            this.columnGroups.push(this.editingColumnGroup);
            this.columnGroups.sort();
          }
        } else {
          // Remove the group and restore its individual columns.
          this.outlookColumns.splice(this.selectedIndex, 1);

          this.outlookColumns.splice(
            this.selectedIndex,
            0,
            ...this.selectedColumn.datasources,
          );

          this.selectedIndex = -1;
          this.selectedSubindex = -1;
          this.selectedColumn = null;
          this.selectedRow = null;
          this.selectedDatasource = null;
          this.editingColumnTitle = '';
          this.editingColumnGroup = '';
        }
      } else {
        // Moving an individual column.
        if (this.editingColumnGroup) {
          if (
            this.selectedSubindex >= 0 &&
            this.outlookColumns[this.selectedIndex].group ===
              this.editingColumnGroup
          ) {
            return;
          }
        } else if (this.selectedSubindex < 0) {
          return;
        }

        if (this.selectedSubindex >= 0) {
          // Remove the column from its existing group.
          this.outlookColumns[this.selectedIndex].datasources.splice(
            this.selectedSubindex,
            1,
          );

          if (
            this.outlookColumns[this.selectedIndex].datasources.length === 0
          ) {
            const groupIndex = this.columnGroups.findIndex(
              (group) =>
                group === this.outlookColumns[this.selectedIndex].group,
            );

            if (groupIndex >= 0) {
              this.columnGroups.splice(groupIndex, 1);
            }

            this.outlookColumns.splice(this.selectedIndex, 1);
          } else {
            this.selectedIndex += 1;
          }
        } else {
          // Remove the ungrouped column.
          this.outlookColumns.splice(this.selectedIndex, 1);
        }

        if (this.editingColumnGroup) {
          const groupIndex = this.outlookColumns.findIndex(
            (column) => column.group === this.editingColumnGroup,
          );

          if (groupIndex >= 0) {
            // Add to an existing group.
            this.outlookColumns[groupIndex].datasources.push(
              this.selectedColumn,
            );

            this.selectedIndex = groupIndex;
            this.selectedSubindex =
              this.outlookColumns[groupIndex].datasources.length - 1;
          } else {
            // Create a new group.
            this.outlookColumns.splice(this.selectedIndex, 0, {
              group: this.editingColumnGroup,
              datasources: [this.selectedColumn],
            });

            this.selectedSubindex = 0;
            this.columnGroups.push(this.editingColumnGroup);
            this.columnGroups.sort();
          }
        } else {
          // Move the column out of its group.
          this.outlookColumns.splice(
            this.selectedIndex,
            0,
            this.selectedColumn,
          );

          this.selectedSubindex = -1;
        }
      }

      this.columnRevision += 1;
    },
    //toggle datasource
    //ds: the datasource
    //add: add if true else remove
    //index, subindex: used to improve performance during removing
    //toolid: which tool's setting will be changed, if missing, the current tool's setting will be changed
    toggleDatasource(
      ds,
      add,
      index,
      subindex,
      toolid = this.outlookTool.toolid,
    ) {
      if (!ds) {
        return;
      }

      const outlookSetting = this.getOutlookSetting(toolid);
      const columns = outlookSetting.outlookColumns;

      const shouldAdd = add ?? !ds.selected[toolid];
      ds.selected[toolid] = shouldAdd;

      let columnIndex = index;
      let datasourceIndex = subindex;

      if (shouldAdd) {
        const group = ds.options?.group;

        if (group) {
          let groupIndex = columns.findIndex(
            (column) => column.group === group,
          );

          if (groupIndex >= 0) {
            const column = columns[groupIndex];

            column.required = column.required || ds.required || false;

            column.datasources.push({
              workspace: ds.workspace,
              id: ds.id,
              name: ds.name,
              required: ds.required || false,
            });
          } else {
            columns.push({
              group,
              datasources: [
                {
                  workspace: ds.workspace,
                  id: ds.id,
                  name: ds.name,
                  required: ds.required || false,
                },
              ],
            });
          }

          const columnGroups = this.getColumnGroups(toolid);

          groupIndex = columnGroups.findIndex((item) => item === group);

          if (groupIndex < 0) {
            columnGroups.push(group);
            columnGroups.sort();
          }
        } else {
          columns.push({
            workspace: ds.workspace,
            id: ds.id,
            name: ds.name,
            required: ds.required || false,
          });
        }
      } else {
        if (ds.required) {
          return;
        }

        if (columnIndex === null || columnIndex === undefined) {
          for (let i = 0; i < columns.length; i++) {
            const column = columns[i];

            if (column.group) {
              const j = column.datasources.findIndex(
                (item) => item.workspace === ds.workspace && item.id === ds.id,
              );

              if (j >= 0) {
                columnIndex = i;
                datasourceIndex = j;
                break;
              }
            } else if (
              column.workspace === ds.workspace &&
              column.id === ds.id
            ) {
              columnIndex = i;
              datasourceIndex = -1;
              break;
            }
          }
        }

        if (datasourceIndex >= 0) {
          columns[columnIndex].datasources.splice(datasourceIndex, 1);

          if (toolid === this.outlookTool.toolid) {
            if (
              this.selectedIndex === columnIndex &&
              this.selectedSubindex === datasourceIndex
            ) {
              this.selectedIndex = -1;
              this.selectedSubindex = -1;
              this.selectedColumn = null;
              this.selectedRow = null;
              this.selectedDatasource = null;
              this.editingColumnTitle = '';
              this.editingColumnGroup = '';
            } else if (
              this.selectedIndex === columnIndex &&
              this.selectedSubindex > datasourceIndex
            ) {
              this.selectedSubindex -= 1;
            }
          }

          if (columns[columnIndex].datasources.length === 0) {
            const columnGroups = this.getColumnGroups(toolid);
            const groupIndex = columnGroups.findIndex(
              (item) => item === columns[columnIndex].group,
            );

            if (groupIndex >= 0) {
              columnGroups.splice(groupIndex, 1);
            }

            columns.splice(columnIndex, 1);

            if (
              toolid === this.outlookTool.toolid &&
              this.selectedIndex > columnIndex
            ) {
              this.selectedIndex -= 1;
            }
          }
        } else if (columnIndex >= 0) {
          columns.splice(columnIndex, 1);

          if (toolid === this.outlookTool.toolid) {
            if (this.selectedIndex === columnIndex) {
              this.selectedIndex = -1;
              this.selectedSubindex = -1;
              this.selectedColumn = null;
              this.selectedRow = null;
              this.selectedDatasource = null;
              this.editingColumnTitle = '';
              this.editingColumnGroup = '';
            } else if (this.selectedIndex > columnIndex) {
              this.selectedIndex -= 1;
            }
          }
        }
      }

      this.systemsetting.saveState(10000);

      if (toolid === this.outlookTool.toolid) {
        this.columnRevision += 1;
      }
    },
    moveDown(index, subindex, column) {
      if (subindex >= 0) {
        if (index >= this.outlookColumns.length || index < 0) {
          return;
        }
        if (
          subindex >= this.outlookColumns[index]['datasources'].length - 1 ||
          subindex < 0
        ) {
          return;
        }
      } else {
        if (index >= this.outlookColumns.length - 1 || index < 0) {
          return;
        }
      }
      if (subindex >= 0) {
        this.outlookColumns[index]['datasources'][subindex] =
          this.outlookColumns[index]['datasources'][subindex + 1];
        this.outlookColumns[index]['datasources'][subindex + 1] = column;
        if (this.selectedSubindex === subindex) {
          this.selectedSubindex += 1;
        } else if (this.selectedSubindex === subindex - 1) {
          this.selectedSubindex -= 1;
        }
      } else {
        this.outlookColumns[index] = this.outlookColumns[index + 1];
        this.outlookColumns[index + 1] = column;
        if (this.selectedIndex === index) {
          this.selectedIndex += 1;
        } else if (this.selectedIndex === index - 1) {
          this.selectedIndex -= 1;
        }
      }

      this.systemsetting.saveState(10000);
      this.columnRevision += 1;
    },
    moveUp(index, subindex, column) {
      if (subindex >= 0) {
        if (index >= this.outlookColumns.length || index < 0) {
          return;
        }
        if (
          subindex >= this.outlookColumns[index]['datasources'].length ||
          subindex <= 0
        ) {
          return;
        }
      } else {
        if (index >= this.outlookColumns.length || index <= 0) {
          return;
        }
      }
      if (subindex >= 0) {
        this.outlookColumns[index]['datasources'][subindex] =
          this.outlookColumns[index]['datasources'][subindex - 1];
        this.outlookColumns[index]['datasources'][subindex - 1] = column;
        if (this.selectedSubindex === subindex) {
          this.selectedSubindex -= 1;
        } else if (this.selectedSubindex === subindex - 1) {
          this.selectedSubindex += 1;
        }
      } else {
        this.outlookColumns[index] = this.outlookColumns[index - 1];
        this.outlookColumns[index - 1] = column;
        if (this.selectedIndex === index) {
          this.selectedIndex -= 1;
        } else if (this.selectedIndex === index - 1) {
          this.selectedIndex += 1;
        }
      }
      this.systemsetting.saveState(10000);
      this.columnRevision += 1;
    },
    removeColumn(index, subindex, column) {
      if (column.required) {
        return;
      }

      if (column.group) {
        // Remove each datasource from the group, working backwards.
        for (let i = column.datasources.length - 1; i >= 0; i--) {
          const subcolumn = column.datasources[i];

          const datasource = this.datasourceLists.datasources.find(
            (ds) =>
              ds.workspace === subcolumn.workspace && ds.id === subcolumn.id,
          );

          this.toggleDatasource(datasource, false, index, i);
        }
      } else {
        const datasource = this.datasourceLists.datasources.find(
          (ds) => ds.workspace === column.workspace && ds.id === column.id,
        );

        this.toggleDatasource(datasource, false, index, subindex);
      }
    },
    isDatasourceSelected(ds) {
      try {
        return this.columnRevision && ds['selected'][this.outlookTool.toolid];
      } catch {
        return false;
      }
    },
    isShow(ds) {
      return ds['metadata']['type'] !== 'Daily' || this.showDailyDatasources;
    },
    formatReportHours(event) {
      if (event?.type === 'keyup' && event.keyCode !== 13) {
        return;
      }

      const hours = this.editingReportHours
        .split(',')
        .map((hour) => Number.parseInt(hour.trim(), 10))
        .filter((hour) => !Number.isNaN(hour) && hour >= 0 && hour < 24)
        .join(',');

      this.editingReportHours = hours;

      if (this.reportHours === hours) {
        return;
      }

      this.reportHours = hours;
      this.systemsetting.saveState(10000);
    },
    getDailyData(toolid = this.outlookTool.toolid) {
      if (!this.dailyData[toolid]) {
        let result;
        const dailyVars = {};
        let varPattern;
        const outlookSetting = this.getOutlookSetting(toolid);
        let title = outlookSetting.dailyTitle;
        let rerun = true;
        let unavailableVars = null;

        while (rerun) {
          varPattern = /\{([^}]+)\}/g;
          rerun = false;

          while ((result = varPattern.exec(title || ''))) {
            if (result[1] === 'date') {
              continue;
            }

            const datasource = this.datasourceLists.dailyDatasources.find(
              (item) => item.var === result[1],
            );

            if (!datasource) {
              if (unavailableVars === null) {
                [, unavailableVars] = result;
              } else {
                unavailableVars += ` , ${result[1]}`;
              }

              title = title.replace(result[0], 'N/A');
              rerun = true;
              break;
            }

            dailyVars[result[1]] = {
              workspace: datasource.workspace,
              id: datasource.id,
            };
          }
        }

        this.dailyData[toolid] = [title, dailyVars, unavailableVars];
      }

      return this.dailyData[toolid];
    },
    checkDailyTitle(event) {
      if (event.type === 'keyup' && event.keyCode !== 13) {
        this.dailyData[this.outlookTool.toolid] = null;
        return;
      }
      $('#daily-title').removeClass('alert');
      const dailyData = this.getDailyData(true);
      // TODO: During the front end upgrade, the alert line below was referring to a variable that was not defined. I have corrected it to refer to the correct variable.
      // Double check this is functioning as expected.
      const [, , unavailableVars] = dailyData;

      if (unavailableVars !== null) {
        $('#daily-title').addClass('alert');
        alert(`The variables (${unavailableVars}) are unavailable`);
      } else {
        this.systemsetting.saveState(10000);
      }
    },
    loadDatasources() {
      const vm = this;
      this.weatheroutlookStatus.phaseBegin(
        'loaddatasourceLists',
        80,
        'Load datasources',
      );
      this.refreshDatasources(
        true,
        () => {
          vm.weatheroutlookStatus.phaseEnd('loaddatasourceLists');
          vm.initialiseOutlookColumns();
          vm.initialized = true;
          vm.columnRevision += 1;
        },
        (msg) => {
          vm.weatheroutlookStatus.phaseFailed(
            'loaddatasourceLists',
            `Failed to loading datasources. status = ${msg}`,
          );
        },
      );
    },
    refreshDatasources(refresh, callback, failedCallback) {
      const vm = this;
      this.datasourceLists = [];
      $.ajax({
        url: `/api/outlookmetadata${refresh ? '?refresh=true' : ''}`,
        method: 'GET',
        dataType: 'json',
        success(response) {
          $.each(response['datasources'], (index, datasource) => {
            if (
              datasource['metadata'] &&
              datasource['metadata']['refresh_time']
            ) {
              datasource['metadata']['refresh_time'] = moment(
                datasource.metadata.refresh_time,
              );
            }
          });
          vm.datasourceLists = {
            datasources: response['datasources'],
            dailyDatasources: [],
          };
          $.each(vm.datasourceLists['datasources'], (index, ds) => {
            if (ds['var'] && ds['metadata']['type'] === 'Daily') {
              vm.datasourceLists['dailyDatasources'].push(ds);
            }
          });
          vm.columnRevision += 1;
          vm.$nextTick(() => {
            let outlookSetting = null;
            let outlookTool = null;
            $.each(vm.outlookTools, (index, tool) => {
              outlookSetting = vm.getOutlookSetting(tool.toolid);
              outlookTool = vm.getOutlookTool(tool.toolid);
              if (outlookTool.fixed_columns) {
                vm.setOutlookColumns(null, tool.toolid);
              } else {
                outlookSetting = vm.getOutlookSetting(tool.toolid);
                vm.setOutlookColumns(
                  outlookSetting.outlookColumns,
                  tool.toolid,
                );
              }
            });
          });
          if (callback) {
            callback();
          }
        },
        error(xhr, status, message) {
          const msg = `${xhr.status} : ${xhr.responseText || message}`;

          console.error(msg);

          if (failedCallback) {
            failedCallback(msg);
          }
        },
        xhrFields: {
          withCredentials: true,
        },
      });
    },
    setPosition(coordinate) {
      this.features.clear();
      this.features.push(new Feature({ geometry: new Point(coordinate) }));
    },
    getWeatherOutlook(coordinate) {
      if (this.reportTimes.length === 0) {
        alert('No weather outlook times are configured in settings module');
        return;
      }
      const vm = this;
      const _getWeatherOutlook = function (position) {
        let requestData;
        let { format } = vm;
        const dailyData = vm.getDailyData();
        if (
          dailyData[2] !== null &&
          dailyData[2] !== '' &&
          !confirm(
            `The variables (${
              dailyData[2]
            }) are unavailable.\r\nDo you want to continue?`,
          )
        ) {
          return;
        }
        if (vm.outlookTool.toolid === 'weather-outlook-amicus') {
          requestData = {
            point: coordinate,
            options: {
              title: `${vm.outlookDays} Day Weather Outlook for ${position}(${
                Math.round(coordinate[0] * 10000) / 10000
              },${Math.round(coordinate[1] * 10000) / 10000})`,
              position,
              latitude: Math.round(coordinate[1] * 10000) / 10000,
              longitude: Math.round(coordinate[0] * 10000) / 10000,
              no_data: '',
            },
            outlooks: [
              {
                days: getDatetimes(['00:00:00'], vm.outlookDays, 1).map(
                  (dt) => {
                    return dt.format('YYYY-MM-DD');
                  },
                ),
                times: vm.reportTimes,
                min_time: moment().format('YYYY-MM-DD HH:00:00'),
                options: {
                  expired: 1, //unit:hour, the exipre time of each outlook in times
                },
                times_data: vm.outlookColumns,
              },
            ],
          };
          format = 'amicus';
        } else {
          requestData = {
            point: coordinate,
            options: {
              title: `${vm.outlookDays} Day Weather Outlook for ${position}(${
                Math.round(coordinate[0] * 10000) / 10000
              },${Math.round(coordinate[1] * 10000) / 10000})`,
            },
            outlooks: [
              {
                days: getDatetimes(['00:00:00'], vm.outlookDays, 1).map(
                  (dt) => {
                    return dt.format('YYYY-MM-DD');
                  },
                ),
                times: vm.reportTimes,
                options: {
                  daily_title_pattern: dailyData[0] || '{date}',
                },
                daily_data: dailyData[1] || {},
                times_data: vm.outlookColumns,
              },
            ],
          };
        }
        if (format === 'html') {
          $('#weatheroutlook_data').val(JSON.stringify(requestData));
          submitForm(
            'get_weatheroutlook',
            {
              width: screen.width > 1890 ? 1890 : screen.width,
              height: screen.height > 1060 ? 1060 : screen.height,
            },
            true,
          );
        } else {
          try {
            const req = new window.XMLHttpRequest();
            req.open('POST', `/weatheroutlook/${format}`);
            req.responseType = 'blob';
            req.withCredentials = true;
            req.onload = function () {
              try {
                if (req.status >= 400) {
                  const reader = new FileReader();
                  reader.addEventListener('loadend', (e) => {
                    alert(e.target.result);
                  });
                  reader.readAsText(req.response);
                } else {
                  let filename = null;
                  if (req.getResponseHeader('Content-Disposition')) {
                    const matches = vm.filenameRegularExpression.exec(
                      req.getResponseHeader('Content-Disposition'),
                    );
                    filename = matches && matches[1] ? matches[1] : null;
                  }
                  if (!filename) {
                    filename = `weather_outlook_${moment().format(
                      'YYYYMMDD_HHmm',
                    )}.${format}`;
                  }
                  saveAs(req.response, filename);
                }
              } catch (ex) {
                alert(ex.message || ex);
              }
            };
            const formData = new window.FormData();
            formData.append('data', JSON.stringify(requestData));
            req.send(formData);
          } catch (ex) {
            // TODO: Changed from callback(false, ex.message || ex) to alert(false, ex.message || ex) to fix the error handling
            alert(ex.message || String(ex));
          }
        }
      };

      this.map.getPosition(coordinate, _getWeatherOutlook);
    },
  },
};
</script>

<style>
#weatheroutlook_control button {
  width: 48px;
  height: 48px;
  margin: 0;
}

.datasource-desc {
  font-style: italic;
  padding-left: 24px;
  color: #6dd8ef;
  font-size: 14px;
}

#weatheroutlook-data-config .accordion {
  background-color: transparent;
}
#weatheroutlook-data-config .accordion-content {
  background-color: transparent;
}
#daily-title.alert {
  background-color: rgba(171, 116, 107, 0.7);
}
.outlook-datasources {
  font-size: 100%;
}
#weatheroutlook_control .selected {
  background-color: #2199e8;
}
#weatheroutlook_control {
  position: absolute;
  left: auto;
  right: 16px;
  bottom: auto;
  padding: 0;
}
</style>
