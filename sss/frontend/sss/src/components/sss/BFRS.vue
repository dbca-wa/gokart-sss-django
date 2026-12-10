<template>
  <div id="menu-tab-bfrs" class="tabs-panel">
    <div class="row collapse">
      <div class="columns">
        <ul id="bfrs-tabs" class="tabs">
          <li class="tabs-title is-active">
            <a
              class="label"
              aria-selected="true"
              style="cursor: pointer; background-color: #ec5840; color: #fefefe"
              @click.stop.prevent="
                editResource($event, null, env.bfrsService, env.bfrsService)
              "
            >
              <span>Bushfire Reporting System</span>
              <small
                v-if="active && active.layerRefreshStatus(bushfireMapLayer)"
                style="white-space: pre-wrap"
                ><br />Updated:
                {{ active.layerRefreshStatus(bushfireMapLayer) }}</small
              >
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div id="bfrs-tab-panels" class="row collapse">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="bfrs-tabs">
          <div v-cloak id="bfrs-list-tab" class="tabs-panel is-active">
            <div id="bfrs-list-controller-container">
              <div class="tool-slice row collapse">
                <div class="small-12">
                  <div class="expanded button-group">
                    <a
                      v-for="(t, index) in tools"
                      :key="index"
                      class="button button-tool"
                      :class="{ selected: t.name == annotations.toname }"
                      :title="t.label"
                      style="font-size: 0.9rem"
                      @click="annotations.setTool(t)"
                      >{{ annotations.icon(t) }}
                      {{ t.showName ? t.label : '' }}</a
                    >
                  </div>
                </div>
              </div>
              <div class="row">
                <div class="small-9 columns">
                  <div class="row">
                    <div class="switch tiny">
                      <input
                        id="bushfiresInViewport"
                        class="switch-input"
                        type="checkbox"
                        :checked="viewportOnly"
                        @change="toggleViewportOnly"
                      />
                      <label class="switch-paddle" for="bushfiresInViewport">
                        <span class="show-for-sr">Viewport bushfires only</span>
                      </label>
                    </div>
                    <label for="bushfiresInViewport" class="side-label"
                      >Restrict to viewport ({{ extentFeaturesSize }}/{{
                        featureSize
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
                      id="toggleBushfireLabels"
                      class="switch-input"
                      type="checkbox"
                      :checked="bushfireLabels"
                      :disabled="featureLabelDisabled"
                      @change="toggleBushfireLabels"
                    />
                    <label class="switch-paddle" for="toggleBushfireLabels">
                      <span class="show-for-sr">Display bushfire labels</span>
                    </label>
                  </div>
                  <label for="toggleBushfireLabels" class="side-label"
                    >Display bushfire labels</label
                  >
                </div>
                <div class="row">
                  <div class="switch tiny">
                    <input
                      id="toggleReportInfo"
                      class="switch-input"
                      type="checkbox"
                      :disabled="!systemsetting.hoverInfoSwitchable"
                      :checked="systemsetting.hoverInfo"
                      @change="systemsetting.toggleHoverInfo"
                    />
                    <label class="switch-paddle" for="toggleReportInfo">
                      <span class="show-for-sr"
                        >Display hovering bushfire info</span
                      >
                    </label>
                  </div>
                  <label for="toggleReportInfo" class="side-label"
                    >Display hovering bushfire info</label
                  >
                </div>
                <div class="row">
                  <div class="small-12">
                    <div class="columns">
                      <div class="row">
                        <div class="switch tiny">
                          <input
                            id="showFireboundary"
                            v-model="showFireboundary"
                            class="switch-input"
                            type="checkbox"
                          />
                          <label class="switch-paddle" for="showFireboundary">
                            <span class="show-for-sr">Show fire boundary</span>
                          </label>
                        </div>
                        <label for="showFireboundary" class="side-label"
                          >Show fire boundary</label
                        >
                      </div>
                    </div>
                  </div>
                </div>

                <div class="row">
                  <div class="small-12">
                    <div class="columns">
                      <div class="row">
                        <div class="switch tiny">
                          <input
                            id="clippedBushfireReportOnly"
                            v-model="clippedOnly"
                            class="switch-input"
                            :disabled="clippedFeatures.length === 0"
                            type="checkbox"
                            @change="updateFeatureFilter(3, 0)"
                          />
                          <label
                            class="switch-paddle"
                            for="clippedBushfireReportOnly"
                          >
                            <span class="show-for-sr"
                              >Show saved selection</span
                            >
                          </label>
                        </div>
                        <label
                          for="clippedBushfireReportOnly"
                          class="side-label"
                          >Show saved selection
                        </label>
                        <a
                          class="button tiny secondary"
                          title="Save selection"
                          style="
                            margin-top: 0;
                            margin-bottom: 5px;
                            padding-top: 6px;
                            padding-left: 1px;
                            padding-right: 1px;
                            padding-bottom: 0px;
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
                        ({{ clippedFeatures.length }}/{{
                          features.getLength()
                        }})
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="row collapse">
                <div class="small-8 columns">
                  <input
                    v-model="search"
                    type="search"
                    placeholder="Find a bushfire"
                    @keyup="updateFeatureFilter(3)"
                  />
                </div>
                <div class="small-4 columns" style="text-align: right">
                  <span
                    style="cursor: pointer"
                    @click="showFilters = !showFilters"
                    ><i
                      class="fa {{showFilters?'fa-angle-double-up':'fa-angle-double-down'}}"
                      aria-hidden="true"
                    ></i>
                    Filters</span
                  >
                </div>
              </div>
              <div v-show="showFilters">
                <div class="row collapse">
                  <div class="small-6 columns">
                    <select v-model="region" name="select">
                      <option value="" selected>All regions</option>
                      <option
                        v-for="(r, index) in regions"
                        :key="index"
                        :value="r.region_id"
                      >
                        {{ r.region }}
                      </option>
                    </select>
                  </div>
                  <div class="small-6 columns">
                    <select v-model="district" name="select">
                      <option value="" selected>All districts</option>
                      <option
                        v-for="(d, index) in districts"
                        :key="index"
                        :value="d.id"
                      >
                        {{ d.district }}
                      </option>
                    </select>
                  </div>
                </div>

                <div class="row collapse">
                  <div class="small-12 columns">
                    <p>Filtering uses created or fire detected date</p>
                  </div>
                </div>
                <div class="row collapse">
                  <div class="small-4">
                    <select
                      v-model="dateRange"
                      name="select"
                      style="font-size: 15px"
                    >
                      <option value="">Date range</option>
                      <option value="21024">Last 24 hours</option>
                      <option value="31007">Last 7 days</option>
                      <option value="70001" selected>
                        Current Financial Year
                      </option>
                      <option value="-1">User Defined</option>
                    </select>
                  </div>
                  <div class="small-8">
                    <DateTimeInput
                      id="bfrsStartDate"
                      v-model="startDate"
                      class="span2"
                      placeholder="YYYY-MM-DD HH:mm"
                      :disabled="dateRange !== '-1'"
                      readonly
                    />
                    <i class="fa fa-minus" style="margin-top: 10px"></i>
                    <DateTimeInput
                      id="bfrsEndDate"
                      v-model="endDate"
                      class="span2"
                      placeholder="YYYY-MM-DD HH:mm"
                      :disabled="dateRange !== '-1'"
                      readonly
                    />
                  </div>
                </div>

                <div class="row collapse">
                  <div class="small-6 columns">
                    <select v-model="statusFilter" name="select">
                      <option value="all_reports" selected>All Reports</option>
                      <option value="initial_fire_report">
                        Initial Fire Report
                      </option>
                      <option value="notification_submitted">
                        Notifications Submitted
                      </option>
                      <option value="report_authorised">
                        Report Authorised
                      </option>
                      <option value="fire_not_found">Fire Not Found</option>
                    </select>
                  </div>
                  <div class="small-6 expanded button-group">
                    <a
                      title="Search"
                      class="button"
                      style="height: 38px; margin-left: 10px"
                      @click="updateCQLFilter(0)"
                      >Search</a
                    >
                    <a
                      title="Reset filters"
                      class="button"
                      style="height: 38px; margin-left: 10px"
                      @click="resetFilters()"
                      >Reset</a
                    >
                  </div>
                </div>
              </div>

              <div class="tool-slice row collapse">
                <div class="small-12 expanded button-group">
                  <a
                    title="Zoom to selected"
                    class="button bfrsbutton"
                    @click="zoomToSelected()"
                    ><img
                      style="width: 13px; height: 13px"
                      :src="zoomToSelectedSvg"
                    /><br />Zoom To<br />Selected</a
                  >
                  <a
                    title="Refresh bushfire list"
                    class="button bfrsbutton"
                    @click="refreshBushfires()"
                    ><i class="fa fa-refresh" aria-hidden="true"></i
                    ><br />Refresh<br />Bushfires
                  </a>
                  <div v-show="canBatchUpload()" class="button bfrsbutton">
                    <label
                      for="uploadBushfires"
                      :title="importSpatialFileTypeDesc"
                    >
                      <i class="fa fa-upload"></i><br />Batch<br />Upload
                    </label>
                    <input
                      id="uploadBushfires"
                      ref="bushfiresfile"
                      type="file"
                      class="show-for-sr"
                      name="bushfiresfile"
                      :accept="importSpatialFileTypes"
                      @change="importList()"
                    />
                  </div>
                  <a
                    v-show="canDownloadAll()"
                    class="button bfrsbutton"
                    title="Export Bushfire as GeoPackage"
                    @click="downloadList('gpkg', 'all')"
                    ><i class="fa fa-download" aria-hidden="true"></i
                    ><br /><span style="white-space: nowrap">Download All</span
                    ><br />(gpkg)
                  </a>
                  <a
                    class="button bfrsbutton"
                    title="Export Bushfire as GeoPackage"
                    @click="downloadList('gpkg', 'listed')"
                    ><i class="fa fa-download" aria-hidden="true"></i
                    ><br />Download<br />(gpkg)</a
                  >
                  <a
                    class="button bfrsbutton"
                    title="Export Bushfire as GeoPackage"
                    @click="downloadList('geojson', 'history')"
                    ><i class="fa fa-download" aria-hidden="true"></i
                    ><br />Export<br />(geojson)</a
                  >
                </div>
              </div>
            </div>

            <div
              id="bfrs-list"
              class="layers-flexibleframe scroller"
              style="margin-left: -15px; margin-right: -15px"
            >
              <div v-if="isFeatureListLoading" class="row">
                <div class="small-12 columns" style="padding: 12px 18px">
                  <div class="callout secondary" style="margin-bottom: 8px">
                    <i
                      class="fa fa-circle-o-notch fa-spin"
                      aria-hidden="true"
                    ></i>
                    Loading bushfires...
                  </div>
                </div>
              </div>
              <template v-for="(f, index) in featurelist" :key="index">
                <div
                  v-if="!isFeatureListLoading && showFeature(f)"
                  class="row feature-row"
                  :class="{ 'feature-selected': isFeatureSelected(f) }"
                  @click="toggleSelect(f)"
                >
                  <div class="small-12 columns">
                    <a
                      v-if="canReset(f)"
                      title="Reset"
                      class="button tiny secondary float-right acion"
                      style="margin-left: 2px"
                      @click.stop.prevent="resetFeature(f)"
                      ><i class="fa fa-undo actionicon"></i
                    ></a>
                    <a
                      v-if="canDelete(f)"
                      title="Delete"
                      class="button tiny secondary float-right action"
                      style="margin-left: 2px"
                      @click.stop.prevent="deleteFeature(f)"
                      ><i class="fa fa-trash actionicon"></i
                    ></a>
                    <a
                      v-if="canUpload(f)"
                      title="Upload"
                      class="button tiny secondary float-right acion"
                      style="margin-left: 2px"
                      @click.stop.prevent="uploadBushfire(f)"
                      ><i class="fa fa-upload actionicon"></i
                    ></a>
                    <a
                      v-if="f.get('status') === 'in_queue'"
                      title="Check Status"
                      class="button tiny secondary float-right acion"
                      style="margin-left: 2px"
                      @click.stop.prevent="showProgress(f)"
                      ><i class="fa fa-tasks"></i
                    ></a>
                    <a
                      v-if="canModify(f)"
                      title="Edit Bushfire"
                      class="button tiny secondary float-right action"
                      @click.stop.prevent="startEditFeature(f)"
                    >
                      <svg class="editicon">
                        <use :href="`${iDSpriteSvg}#icon-area`" />
                      </svg>
                    </a>
                    <a
                      v-if="canCreate(f)"
                      title="Create"
                      class="button tiny secondary float-right action"
                      style="margin-left: 2px; background-color: red"
                      @click.stop.prevent="createFeature(f)"
                      ><i class="fa fa-save actionicon"></i
                    ></a>
                    <a
                      v-if="canEdit(f)"
                      title="Open bushfire form"
                      :href="editUrl(f)"
                      :target="env.bfrsService"
                      class="button tiny secondary float-right action"
                      style="margin-left: 2px"
                      @click.stop.prevent="editResource($event)"
                      ><i class="fa fa-pencil-square-o actionicon"></i
                    ></a>
                    <a
                      v-if="canSave(f)"
                      title="Save"
                      class="button tiny secondary float-right action"
                      style="margin-left: 2px; background-color: red"
                      @click.stop.prevent="saveFeature(f)"
                    >
                      <i class="fa fa-save actionicon"></i>
                    </a>
                    <div class="feature-title">
                      <img
                        id="bushfire-icon-{{f.get('id')}}"
                        class="feature-icon"
                        :src="featureIconSrc(f)"
                      />
                      {{ f.get('fire_number') }} <i><small></small></i>
                    </div>
                  </div>
                  <div class="small-12 columns">
                    <div class="feature-title">
                      <span class="reportname">{{ f.get('name') }}</span>
                    </div>
                    <div
                      v-if="f.get('status') === 'merged'"
                      style="float: right"
                    >
                      <img :src="mergeSvg" />
                      {{ f.get('linked_bushfire_number') }}
                    </div>
                  </div>
                </div>
              </template>
              <div
                v-if="target_feature"
                id="progressInfo"
                class="small reveal"
                data-reveal
                data-close-on-click="false"
              >
                <h3>Status</h3>
                <div
                  v-if="
                    target_feature.get('status') === 'in_queue' &&
                    calculation_status === 'calculation_completed'
                  "
                  class="alert-container green-alert"
                >
                  <p style="font-size: 13px; margin: 0">
                    <i class="fa fa-info-circle"></i> Upload has been processed,
                    please click ‘Complete’ Below to finalise the process
                  </p>
                </div>
                <div
                  v-if="
                    target_feature.get('status') === 'in_queue' &&
                    target_feature.get('original_status') !== 'new' &&
                    calculation_status !== 'calculation_completed'
                  "
                  class="alert-container blue-alert"
                >
                  <p style="font-size: 13px; margin: 0">
                    <i class="fa fa-info-circle"></i> This window can be closed
                    – you will receive an email when the upload is ready to
                    proceed
                  </p>
                </div>
                <table
                  v-if="target_feature.get('status') === 'in_queue'"
                  style="
                    width: 100%;
                    font-size: 12px;
                    margin-top: -5px;
                    margin-bottom: 5px;
                    border: none;
                  "
                >
                  <tbody>
                    <tr>
                      <td style="text-align: left; background-color: #ededed">
                        <b>Last Uploaded: </b>{{ last_uploaded_date }}
                      </td>
                      <td style="text-align: left; background-color: #ededed">
                        <b>Submitted By: </b>{{ submitter }}
                      </td>
                      <td style="text-align: left; background-color: #ededed">
                        <b>Status: </b>
                        <span
                          v-if="calculation_status === 'waiting'"
                          class="badge bg-primary"
                          >Waiting</span
                        >
                        <span
                          v-if="calculation_status === 'calculating'"
                          class="badge bg-warning"
                          >Calculating</span
                        >
                        <span
                          v-if="calculation_status === 'calculation_error'"
                          class="badge bg-danger"
                          >Failed</span
                        >
                        <span
                          v-if="calculation_status === 'calculation_completed'"
                          class="badge bg-success"
                          >Completed</span
                        >
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div v-for="(index, task) in feature_tasks" :key="index">
                  <div class="small-12 columns">
                    <a
                      class="task_status float-right"
                      :title="revision && task.statusText"
                    >
                      <i :class="'fa ' + (revision && task.icon)"></i>
                    </a>
                    <a class="task_name">{{ task.description }}</a>
                  </div>
                  <div v-if="revision && task.message" class="small-12 columns">
                    <p class="task_message">{{ task.message }}</p>
                  </div>
                </div>
                <button
                  class="close-button"
                  data-close
                  aria-label="Close modal"
                  type="button"
                >
                  <span aria-hidden="true">&times;</span>
                </button>
                <div
                  class="small-12 expanded button-group"
                  style="justify-content: center"
                >
                  <a
                    title="Clear"
                    class="button"
                    style="
                      flex: 0 0 auto;
                      width: auto;
                      margin: 0 4.165%;
                      margin-top: 10px;
                    "
                    :disabled="clearButtonDisabled"
                    @click="clearQueue(true)"
                    >Return to Edit Mode</a
                  >
                  <a
                    title="Complete"
                    class="button"
                    style="
                      flex: 0 0 auto;
                      width: auto;
                      margin: 0 4.165%;
                      margin-top: 10px;
                    "
                    :disabled="completeButtonDisabled || !hasSpatialData"
                    @click="captureMethods()"
                    >Complete</a
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <form
      id="bushfire_create"
      name="bushfire_create"
      :action="createUrl()"
      method="post"
      :target="getWindowTarget(env.bfrsService)"
    >
      <input id="sss_create" type="hidden" name="sss_create" />
    </form>
  </div>
</template>

<script>
import { debounce } from 'lodash-es';

import Foundation from 'foundation-sites';

import {
  importSpatialFileTypes,
  importSpatialFileTypeDesc,
} from '@/config/appData';

import { checkPermission } from '@/utils';

import Collection from 'ol/Collection';
import Feature from 'ol/Feature';

import Point from 'ol/geom/Point';
import MultiPoint from 'ol/geom/MultiPoint';
import Polygon from 'ol/geom/Polygon';
import LineString from 'ol/geom/LineString';
import MultiLineString from 'ol/geom/MultiLineString';
import MultiPolygon from 'ol/geom/MultiPolygon';
import GeometryCollection from 'ol/geom/GeometryCollection';

import { extend } from 'ol/extent';

import Style from 'ol/style/Style';
import Fill from 'ol/style/Fill';
import Circle from 'ol/style/Circle';

import { singleClick, shiftKeyOnly, noModifierKeys } from 'ol/events/condition';

import { containsCoordinate } from 'ol/extent';

import GeoJSON from 'ol/format/GeoJSON';

const geojson = new GeoJSON();

import { intersect, point, booleanPointInPolygon, buffer } from '@turf/turf';
import {
  FeatureTask,
  getDateRange,
  nextDate,
  submitForm,
  getFeatureTaskManager,
  getLayerId,
  getLayerUrl,
  editResource,
  getWindowTarget,
} from '@/utils';

import hash from 'object-hash';

import env from '@/config/env';

import { assetUrl } from '@/utils/assets';

const zoomToSelectedSvg = assetUrl(
  '../../assets/images/zoom-to-selected.svg',
  import.meta.url,
);
const iDSpriteSvg = assetUrl(
  '../../assets/images/iD-sprite.svg',
  import.meta.url,
);
const mergeSvg = assetUrl('../../assets/images/merge.svg', import.meta.url);
const dashedOriginSvg = assetUrl(
  '../../assets/images/dashed-origin.svg',
  import.meta.url,
);
const originSvg = assetUrl('../../symbols/fire/origin.svg', import.meta.url);

import DateTimeInput from '@/components/forms/DateTimeInput.vue';

import { useActiveStore } from '@/stores/active';
import { useSystemSettingStore } from '@/stores/systemSetting';
import { useAnnotationsStore } from '@/stores/annotations';
import { useLoadingStore } from '@/stores/loading';
import { useStateStore } from '@/stores/state';
import { useMapStore } from '@/stores/map';
import { useUserStore } from '@/stores/user';
import { useSettingsStore } from '@/stores/settings';
import { useMeasureStore } from '@/stores/measure';
import { useInfoStore } from '@/stores/info';
import { useCatalogueStore } from '@/stores/catalogue';
import { useDialogueStore } from '@/stores/dialogue';
import { useExportStore } from '@/stores/export';

export default {
  store: {
    screenHeight: 'layout.screenHeight',
    hintsHeight: 'layout.hintsHeight',
    leftPanelHeadHeight: 'layout.leftPanelHeadHeight',
    activeMenu: 'activeMenu',
    hints: 'hints',
  },
  components: {
    DateTimeInput,
  },
  setup() {
    return {
      zoomToSelectedSvg,
      iDSpriteSvg,
      mergeSvg,
      dashedOriginSvg,
      origin,
    };
  },
  data () {
    return {
      env,
      importSpatialFileTypes,
      importSpatialFileTypeDesc,
      clippedOnly: false,
      search: '',
      statusFilter: 'all_reports',
      target_feature: null,
      calculation_status: '',
      feature_tasks: [],
      region: '',
      district: '',
      last_uploaded_date: '',
      submitter: '',
      featureLabelDisabled: false,
      completeButtonDisabled: true,
      clearButtonDisabled: false,
      showFireboundary: false,
      tools: [],
      fields: ['fire_number', 'name'],
      calculation_result: null,
      progressRequestCount: 0,
      progressRequestPending: false,
      isFeatureListLoading: true,
      //sorted fields list (column,true?ascend:descend)
      sortedFields: [['fire_detected_or_created', false]],
      drawings: new Collection(),
      features: new Collection(),
      clippedFeatures: [],
      showFilters: false,
      taskDialog: null,
      showToggles: false,
      startDate: '',
      endDate: '',
      dateRange: '',
      revision: 1,
      selectRevision: 1,
      profileRevision: 1,
      extentFeaturesSize: 0,
      tints: {
        new: [['#b43232', '#c8c032']],
        'new.textStroke': '#c8c032',
        'new.textFill': '#333',
        'new.fillColour': [0, 0, 0, 0.25],
        'new.colour': '#c8c032',
        unknown: [['#b43232', '#f90c25']],
        'unknown.textStroke': '#f90c25',
        'unknown.textFill': '#333',
        'unknown.fillColour': [0, 0, 0, 0.25],
        'unknown.colour': '#f90c25',
        initial: [['#b43232', '#999999']],
        'initial.textStroke': '#CCCCCC',
        'initial.textFill': '#333',
        'initial.fillColour': [0, 0, 0, 0.25],
        'initial.colour': '#D3D3D3',
        draft_final: [['#b43232', '#FF0000']],
        'draft_final.textStroke': '#FF0000',
        'draft_final.textFill': '#FFFFFF',
        'draft_final.fillColour': [0, 0, 0, 0.25],
        'draft_final.colour': '#FF0000',
        final_authorised: [['#b43232', '#00FF00']],
        'final_authorised.textStroke': '#00FF00',
        'final_authorised.textFill': '#333',
        'final_authorised.fillColour': [0, 0, 0, 0.25],
        'final_authorised.colour': '#00FF00',
        reviewed: [['#b43232', '#00FF00']],
        'reviewed.textStroke': '#00FF00',
        'reviewed.textFill': '#333',
        'reviewed.fillColour': [0, 0, 0, 0.25],
        'reviewed.colour': '#00FF00',
        modified: [['#b43232', '#f57900']],
        'modified.textStroke': '#f57900',
        'modified.textFill': '#333',
        'modified_authorised.fillColour': [0, 0, 0, 0.25],
        'modified.colour': '#f57900',
        selected: [['#b43232', '#2199e8']],
        'selected.textStroke': '#2199e8',
        'selected.textFill': '#333',
      },
      featureCollection: null,
    };
  },
  computed: {
    mapReady() {
      return useMapStore().ready;
    },
    annotationsReady() {
      return useAnnotationsStore().ready;
    },
    userStoreReady() {
      return useUserStore().ready;
    },
    map () {
      return useMapStore()?.component;
    },
    annotations () {
      return useAnnotationsStore()?.component;
    },
    systemsetting() {
      return useSystemSettingStore();
    },
    setting() {
      return useSettingsStore();
    },
    bushfireLabels() {
      return this.setting?.settings.bfrs.bushfireLabels;
    },
    viewportOnly() {
      return this.setting?.settings.bfrs.viewportOnly;
    },
    dialog () {
      return useDialogueStore().component;
    },
    activeReady() {
      return useActiveStore().ready;
    },
    active () {
      return useActiveStore()?.component;
    },
    measure () {
      return useMeasureStore().component;
    },
    info () {
      return useInfoStore().component;
    },
    catalogueReady() {
      return useCatalogueStore().ready;
    },
    catalogue () {
      return useCatalogueStore().component;
    },
    bushfireLayer() {
      return this.catalogue?.getLayer(env.bushfireListLayer);
    },
    bushfireMapLayer() {
      return this.map ? this.map.getMapLayer(this.bushfireLayer) : undefined;
    },
    isReady() {
      return (
        this.mapReady &&
        this.annotationsReady &&
        this.catalogueReady &&
        this.bushfireLayer
      );
    },
    export () {
      return useExportStore().component;
    },
    loading () {
      return useLoadingStore();
    },
    whoami() {
      return useUserStore()?.whoami;
    },
    moduleStatus () {
      return this._bfrsStatus || {};
    },
    isReportMapLayerHidden () {
      return this.active?.isHidden(this.bushfireMapLayer);
    },
    selectedFeatures () {
      return this.annotations?.getSelectedFeatures('bfrs');
    },
    selectedFeaturesSize () {
      return this.selectRevision && this.selectedFeatures?.getLength();
    },
    finalFireboundaryMapLayer () {
      return this.bushfireMapLayer
        ? this.bushfireLayer.dependentLayers[0].mapLayer
        : null;
    },
    selectedFinalFireboundaryMapLayer () {
      return this.bushfireMapLayer
        ? this.bushfireLayer.dependentLayers[1].mapLayer
        : null;
    },
    regions () {
      try {
        const regions =
          this.profileRevision && this.whoami['bushfire']['regions'];
        return Array.isArray(regions) ? regions : [];
      } catch {
        return [];
      }
    },
    districts () {
      const vm = this;
      let r = null;
      if (this.region) {
        r = this.regions.find((o) => {
          return o.region_id === parseInt(vm.region);
        });
      }
      return r && Array.isArray(r.districts) ? r.districts : [];
    },
    bushfireStyleFunc() {
      // TODO: Legacy code cached the generated style function in
      // _bushfireStyleFunc. Computed properties should not mutate state.
      // Revisit caching strategy once application is running.

      const vm = this;

      const pointStyleFunc = vm.annotations.getIconStyleFunction(vm.tints);
      const boundaryStyleFunc = vm.annotations.getVectorStyleFunc(vm.tints);
      const labelStyleFunc = vm.annotations.getLabelStyleFunc(
        vm.tints,
        'fire_number',
      );

      return function (res) {
        const feat = res;

        if (typeof feat.getGeometry === 'undefined') {
          return;
        }

        const geometries = feat.getGeometry().getGeometriesArray();

        const pointStyle =
          geometries.length > 0 || geometries[0] instanceof Point
            ? pointStyleFunc.call(feat, res)
            : null;

        const boundaryStyle =
          (vm.showFireboundary || feat.tint) &&
          (geometries.length > 1 || geometries[0] instanceof MultiPolygon)
            ? boundaryStyleFunc.call(feat, res)
            : null;

        let selfIntersectionStyle = null;

        if (boundaryStyle && feat.intersectionPoints) {
          selfIntersectionStyle = new Style({
            geometry: feat.intersectionPoints,
            image: new Circle({
              fill: new Fill({
                color: [255, 0, 0],
              }),
              radius: 4,
            }),
          });
        }

        let labelStyle = null;

        if (
          vm.map.olMap.getView().getResolution() < 0.003 &&
          geometries.length > 0 &&
          feat.get('fire_number') &&
          vm.bushfireLabels &&
          !vm.active.isHidden(vm.map.getMapLayer(env.bushfireListLayer))
        ) {
          labelStyle = labelStyleFunc.call(feat, res);
          labelStyle.setGeometry(geometries[0]);
        }

        if (
          (pointStyle && 1) +
            (boundaryStyle && 1) +
            (labelStyle && 1) +
            (selfIntersectionStyle && 1) ===
          1
        ) {
          return (
            pointStyle || boundaryStyle || labelStyle || selfIntersectionStyle
          );
        }

        const styles = [];

        if (pointStyle) {
          styles.push(...pointStyle);
        }

        if (boundaryStyle) {
          styles.push(...boundaryStyle);
        }

        if (labelStyle) {
          styles.push(labelStyle);
        }

        if (selfIntersectionStyle) {
          styles.push(selfIntersectionStyle);
        }

        return styles;
      };
    },
    featurelist () {
      try {
        return this.revision && this.featureCollection.getArray();
      } catch {
        return [];
      }
    },
    featureSize () {
      try {
        return this.revision && this.featureCollection.getLength();
      } catch {
        return 0;
      }
    },
    hasFeatureFilter () {
      return this.search && this.search.trim() ? true : false;
    },
    hasSpatialData () {
      return Boolean(this.target_feature && this.target_feature.spatial_data);
    },
  },
  watch: {
    isReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseMap();
          this.initialiseCatalogue();
          this.initialiseAnnotations();
        }
      },
    },
    hasSpatialData (hasSpatialData) {
      if (
        !hasSpatialData &&
        this.calculation_status === 'calculation_completed' &&
        this.target_feature &&
        this.target_feature.get('status') === 'in_queue' &&
        this.taskDialog &&
        this.taskDialog.isActive
      ) {
        this.completeButtonDisabled = true;
        this.updateBfrsUploadProgress();
      }
    },
    isReportMapLayerHidden (newValue, oldValue) {
      if (newValue === undefined || oldValue === undefined) {
        //layer is turned on or turned off
        
      } else if (this.map.resolution >= 0.003) {
        //label is turned on, but resolution is not less than 0.003
        
      } else {
        //label is enabled, hiding/showing bfrs layer requires resetting the style text.
        this.bushfireMapLayer.changed();
      }
    },
    bushfireLabels () {
      this.showBushfireLabels();
    },
    tools () {
      this.adjustHeight();
    },
    showFilters () {
      this.adjustHeight();
    },
    showToggles () {
      this.adjustHeight();
    },
    showFireboundary (newValue) {
      const vm = this;
      this.map.enableDependentLayer(
        this.bushfireMapLayer,
        env.bushfireFinalFireBoundaryLatestLayer,
        newValue,
      );
      $.each(this.featureCollection.getArray(), (index, feature) => {
        if (vm.isFireboundaryDrawable(feature)) {
          feature.getGeometry().changed();
        }
      });
    },
    clippedFeatures (newValue) {
      if (!this.clippedOnly) {return;}
      if (newValue.length === 0) {
        this.clippedOnly = false;
        this.updateFeatureFilter(3, 0);
      }
    },
    dateRange () {
      this.changeDateRange();
    },
    startDate () {
      this.changeStartDate();
    },
    endDate () {
      this.changeEndDate();
    },
    region () {
      this.district = '';
    },
  },
  mounted() {
    const vm = this;

    this._download_cql_filter = '';
    this._changingDate = false;
    this._statusFilters = {
      all_reports: ['fire_not_found=0', "fire_not_found='No'"],
      initial_fire_report: [
        '(report_status=1) and (fire_not_found=0)',
        "(report_status='Initial Fire Report') and (fire_not_found='No')",
      ],
      notification_submitted: [
        '(report_status=2) and (fire_not_found=0)',
        "(report_status='Notifications Submitted') and (fire_not_found='No')",
      ],
      report_authorised: [
        '(report_status in (3,4)) and (fire_not_found=0)',
        "(report_status in ('Report Authorised','Reviewed')) and (fire_not_found='No')",
      ],
      fire_not_found: ['fire_not_found=1', "fire_not_found='Yes'"],
    };

    this.featureCollection = new Collection();
    this._taskManager = getFeatureTaskManager(() => {
      vm.revision++;
    });
    vm.taskDialog = new Foundation.Reveal($('#progressInfo'));

    // TODO: Native DateTimeInput replacement currently used.
    // Review whether we want to restore:
    // - custom << and >> navigation arrows
    // - minuteStep behaviour
    // - any other Foundation Datepicker UX features
    //
    // Original code:
    //
    //init datepicker
    // $("#bfrsStartDate").fdatepicker({
    //   format: "yyyy-mm-dd hh:ii",
    //   disableDblClickSelection: true,
    //   leftArrow: "<<",
    //   rightArrow: ">>",
    //   startDate: null,
    //   endDate: null,
    //   pickTime: true,
    //   minuteStep: 1,
    // });
    // try {
    //   this._startDatePicker = $("#bfrsStartDate").data().datepicker;
    // } catch {
    //   this._startDatePicker = null;
    // }

    // $("#bfrsEndDate").fdatepicker({
    //   format: "yyyy-mm-dd hh:ii",
    //   disableDblClickSelection: true,
    //   leftArrow: "<<",
    //   rightArrow: ">>",
    //   startDate: null,
    //   endDate: null,
    //   pickTime: true,
    //   minuteStep: 1,
    // });

    // try {
    //   this._endDatePicker = $("#bfrsEndDate").data().datepicker;
    // } catch {
    //   this._endDatePicker = null;
    // }

    vm._bfrsStatus = this.loading.register('bfrs', 'Bushfire Report Component');
    vm._bfrsStatus.phaseBegin('initialize', 10, 'Initialize');

    vm._reportStatus = {
      99999: 'unknown',
      99998: 'new',
      1: 'initial',
      2: 'draft_final',
      3: 'final_authorised',
      4: 'reviewed',
      100: 'merged',
    };
    vm._reportStatusName = {
      99999: 'Unknown',
      99998: 'New Draft Incident',
      1: 'Draft Incident',
      2: 'Incident Submitted',
      3: 'Report Authorised',
      4: 'Report Reviewed',
      100: 'Report Merged',
    };

    vm.whoami['bushfire'] = vm.whoami['bushfire'] || {};
    vm.whoami['bushfire']['permission'] = vm.whoami['bushfire'][
      'permission'
    ] || {
      create: null,
      'new.edit': false,
      'new.modify': true,
      'new.delete': true,
      'unknown.edit': false,
      'unknown.modify': false,
      'unknown.delete': false,
      'initial.edit': true,
      'initial.modify': null,
      'initial.delete': false,
      'merged.edit': true,
      'merged.modify': false,
      'merged.delete': false,
      'draft_final.edit': true,
      'draft_final.modify': null,
      'draft_final.delete': false,
      'final_authorised.edit': true,
      'final_authorised.modify': null,
      'final_authorised.delete': false,
      'reviewed.edit': true,
      'reviewed.modify': null,
      'reviewed.delete': false,
      _checked_: 0,
    };

    const permissionConfig = [
      [
        'create',
        vm.createUrl(),
        'GET',
        null,
        function (hasPermission) {
          if (hasPermission) {
            if (
              vm.tools &&
              !vm.tools.find((t) => {
                return t === vm.ui.originPointTool;
              })
            ) {
              vm.tools.push(vm.ui.originPointTool);
            }
          }
        },
      ],
      [
        'initial.edit',
        vm.editUrl,
        'GET',
        function (f) {
          return f.get('status') === 'initial';
        },
        null,
      ],
      [
        'initial.modify',
        vm.saveUrl,
        'PATCH',
        function (f) {
          return f.get('status') === 'initial';
        },
        null,
      ],
      [
        'draft_final.edit',
        vm.editUrl,
        'GET',
        function (f) {
          return f.get('status') === 'draft_final';
        },
        null,
      ],
      [
        'draft_final.modify',
        vm.saveUrl,
        'PATCH',
        function (f) {
          return f.get('status') === 'draft_final';
        },
        null,
      ],
      [
        'final_authorised.edit',
        vm.editUrl,
        'GET',
        function (f) {
          return f.get('status') === 'final_authorised';
        },
        null,
      ],
      [
        'final_authorised.modify',
        vm.saveUrl,
        'PATCH',
        function (f) {
          return f.get('status') === 'final_authorised';
        },
        null,
      ],
      [
        'reviewed.edit',
        vm.editUrl,
        'GET',
        function (f) {
          return f.get('status') === 'reviewed';
        },
        null,
      ],
      [
        'reviewed.modify',
        vm.saveUrl,
        'PATCH',
        function (f) {
          return f.get('status') === 'reviewed';
        },
        null,
      ],
      [
        'merged.edit',
        vm.editUrl,
        'GET',
        function (f) {
          return f.get('status') === 'merged';
        },
        null,
      ],
    ];
    vm._checkPermission = function (features, callback) {
      if (
        vm.whoami['bushfire']['permission']['_checked_'] ===
        permissionConfig.length
      ) {
        //All permission checks are done
        if (callback) {callback();}
        return;
      }

      let taskCounter = 0;

      vm._checkPermissionCallback =
        vm._checkPermissionCallback ||
        function (callback) {
          if (vm.whoami['bushfire']['permission']['changed']) {
            delete vm.whoami['bushfire']['permission']['changed'];
            vm.revision += 1;
          }
          if (callback) {callback();}
        };

      taskCounter += 1;
      for (let index = 0; index < permissionConfig.length; index++) {
        const p = permissionConfig[index];
        let url = null;
        if (
          vm.whoami['bushfire']['permission'][p[0]] === null ||
          vm.whoami['bushfire']['permission'][p[0]] === undefined
        ) {
          if (p[1] === null) {
            //always have the permission
            vm.whoami['bushfire']['permission'][p[0]] = true;
            vm.whoami['bushfire']['permission']['changed'] = true;
            vm.whoami['bushfire']['permission']['_checked_'] =
              vm.whoami['bushfire']['permission']['_checked_'] + 1;
          } else {
            if (typeof p[1] === 'string') {
              //url is a constant string
              url = p[1];
            } else {
              //url is a function with a bushfire argument.
              const f = Array.isArray(features)
                ? features.find(p[3])
                : p[3](features)
                  ? features
                  : null;
              if (f) {
                //get the test url
                url = p[1](f);
              } else {
                //can't find a bushfire to test
                url = null;
                vm.whoami['bushfire']['permission'][p[0]] = null;
              }
            }
          }
        }
        if (url) {
          taskCounter += 1;

          checkPermission(
            url,
            p[2],
            (hasPermission, permission) => {
              vm.whoami['bushfire']['permission']['_checked_'] =
                vm.whoami['bushfire']['permission']['_checked_'] + 1;
              vm.whoami['bushfire']['permission'][permission[0]] =
                hasPermission;
              vm.whoami['bushfire']['permission']['changed'] = true;
              if (permission[4]) {
                permission[4](hasPermission);
              }
              if (--taskCounter <= 0) {vm._checkPermissionCallback(callback);}
            },
            p,
          );
        }
      }
      if (--taskCounter <= 0) {vm._checkPermissionCallback(callback);}
    };

    vm.loadRegions();
    vm.ui = {};

    //this.measure.register("dpaw:bushfirelist_latest",this.features)

    vm._bfrsStatus.phaseEnd('initialize');
    // setInterval(vm.updateBfrsUploadProgress, 30000);
    vm._bfrsStatus.phaseBegin(
      'gk-init',
      20,
      "Listen 'gk-init' event",
      true,
      true,
    );
  },
  methods: {
    editResource,
    getWindowTarget,
    initialiseMap() {
      const vm = this;
      vm._bfrsStatus.phaseEnd('gk-init');

      vm._bfrsStatus.phaseBegin('attach_event', 10, 'Attach events');
      vm.map.olMap.getView().on('propertychange', () => {
        vm.updateViewport();
      });

      vm.selectedFeatures.on('add', (event) => {
        if (vm.annotations.toselectMode === 'geometry') {
          if (event.element['selectedIndex'] === undefined) {
            vm.selectDefaultGeometry(event.element);
          }
        }
        vm.refreshSelectedFinalFireboundaryLayer();
        //vm.zoomToSelected(200)
      });
      vm.selectedFeatures.on('remove', () => {
        vm.refreshSelectedFinalFireboundaryLayer();
        //vm.zoomToSelected(200)
        if (vm.selectedFeatures.getLength() !== 1) {
          if (vm.annotations.tool === vm.ui.modifyTool) {
            vm.annotations.setTool(vm.ui.panTool);
          }
        }

        //remove the index of the selected geometry in geometry collection
        //delete event.element['selectedIndex']
      });
      // enable resource bfrs layer, if disabled
      //vm.annotations.setDefaultTool('bfrs','Pan')
      $.each([vm.annotations.ui.defaultPan], (index, t) => {
        t.scope = t.scope || [];
        t.scope.push('bfrs');
      });

      $.each(
        vm.annotations.tools.filter((t) => {
          return t.scope && t.scope.includes('bfrs');
        }),
        (index, t) => {
          vm.tools.splice(index, 0, t);
        },
      );

      vm.map.olMap.on('removeLayer', (ev) => {
        if (ev.mapLayer.get('id') === env.bushfireListLayer) {
          vm.features.clear();
          vm.featureCollection.clear();
          vm.isFeatureListLoading = false;
        }
      });

      vm._resolutionChanged = debounce(() => {
        vm.featureLabelDisabled =
          vm.map.olMap.getView().getResolution() >= 0.003;
      }, 200);

      vm._resolutionChanged();

      vm.map.olMap.getView().on('change:resolution', () => {
        vm._resolutionChanged();
      });

      vm.selectedFeatures.on('add', () => {
        vm.selectRevision += 1;
      });
      vm.selectedFeatures.on('remove', () => {
        vm.selectRevision += 1;
      });

      vm._bfrsStatus.phaseEnd('attach_event');
    },
    initialiseCatalogue() {
      //load user profile
      this.loadUserProfile();
    },
    initialiseAnnotations() {
      const vm = this;

      const toolConfig = {
        features: vm.features,
        selectedFeatures: vm.selectedFeatures,
        mapLayers (layer) {
          return layer.get('id') === env.bushfireListLayer;
        },
      };

      /*
      vm.ui.translateInter = vm.annotations.translateInterFactory()(toolConfig)
      vm.ui.translateInter.on("translateend",function(ev){
          vm.postModified(ev.features.getArray())
      })
      */
      vm.ui.dragSelectInter = vm.annotations.dragSelectInterFactory({
        listeners: {
          selected () {
            vm.scrollToSelected();
          },
        },
      })(toolConfig);
      vm.ui.polygonSelectInter = vm.annotations.polygonSelectInterFactory({
        listeners: {
          selected () {
            vm.scrollToSelected();
          },
        },
      })(toolConfig);
      vm.ui.selectInter = vm.annotations.selectInterFactory({
        listeners: {
          selected () {
            vm.scrollToSelected();
          },
        },
      })(toolConfig);
      vm.ui.geometrySelectInter = vm.annotations.selectInterFactory({
        condition (event) {
          let result = singleClick(event);
          if (result) {
            if (vm.bushfireMapLayer && vm.selectedFeatures.getLength() === 1) {
              result =
                vm.bushfireMapLayer
                  .getSource()
                  .getFeaturesAtCoordinate(event.coordinate)
                  .findIndex((o) => {
                    return o === vm.selectedFeatures.item(0);
                  }) >= 0;
            } else {
              result = false;
            }
          }
          return result;
        },
      })($.extend({ selectMode: 'geometry' }, toolConfig));

      vm.ui.modifyInter = vm.annotations.modifyInterFactory()({
        features: vm.selectedFeatures,
        mapLayers (layer) {
          return layer.get('id') === env.bushfireListLayer;
        },
      });
      vm.ui.modifyInter.on('featuresmodified', (ev) => {
        if (ev.features.getLength() === 1) {
          vm.validateBushfire(ev.features.item(0), 'modifyBushfire');
        }
        vm.postModified(ev.features.getArray(), -1);
      });

      vm.ui.originPointDraw = vm.annotations.pointDrawFactory({
        events: {
          addfeaturegeometry: true,
        },
        drawOptions: {},
      })({
        features: vm.drawings,
      });

      const canDrawFireboundary = function (ev) {
        const feat =
          vm.selectedFeatures.getLength() == 1
            ? vm.selectedFeatures.item(0)
            : null;
        if (feat) {
          // TODO: Unused
          // var featGeometry = feat.getGeometry();
          if (vm.isModifiable(feat) && vm.isFireboundaryDrawable(feat)) {
            if (vm.bushfireMapLayer) {
              if (vm.ui.fireboundaryDraw.drawing) {
                return true;
              } else {
                return (
                  vm.bushfireMapLayer
                    .getSource()
                    .getFeaturesAtCoordinate(ev.coordinate)
                    .findIndex((o) => {
                      return o === feat;
                    }) < 0
                );
              }
            } else {
              return false;
            }
          } else {
            return false;
          }
        } else {
          //alert("Plase choose a bushfire to draw a fire boundary.")
          return false;
        }
      };

      vm.ui.fireboundaryDraw = vm.annotations.polygonDrawFactory({
        events: {
          addfeaturegeometry: true,
        },
        listeners: {
          drawstart () {
            $.each(vm.ui.modifyTointeractions, (index, interaction) => {
              if (interaction !== vm.ui.fireboundaryDraw) {
                interaction.setActive(false);
              }
            });
          },
          drawend () {
            $.each(vm.ui.modifyTointeractions, (index, interaction) => {
              if (interaction !== vm.ui.fireboundaryDraw) {
                interaction.setActive(true);
              }
            });
          },
        },
        drawOptions: {
          freehandCondition (ev) {
            const result = shiftKeyOnly(ev);
            if (result) {
              return canDrawFireboundary(ev);
            }
            return result;
          },
          condition (ev) {
            const result = noModifierKeys(ev);
            if (result) {
              return canDrawFireboundary(ev);
            }
            return result;
          },
        },
        drawProperties: {
          minDistance: 20,
          freehandSnapTolerance: 12,
        },
      })({
        features: vm.drawings,
      });
      vm.drawings.on('add', (ev) => {
        if (vm.annotations.toname === 'Bfrs Edit Geometry') {
          if (vm.selectedFeatures.getLength() === 1) {
            var f = vm.selectedFeatures.item(0);
            let indexes;

            let index = f
              .getGeometry()
              .getGeometriesArray()
              .findIndex((g) => {
                return g instanceof MultiPolygon;
              });
            if (index >= 0) {
              indexes = [
                index,
                f.getGeometry().getGeometriesArray()[index].getPolygons()
                  .length,
              ];
              f.getGeometry()
                .getGeometriesArray()
                [index].appendPolygon(ev.element.getGeometry());
            } else {
              index = f.getGeometry().getGeometriesArray().length;
              indexes = [index, 0];
              f.getGeometry()
                .getGeometriesArray()
                .push(
                  new MultiPolygon([ev.element.getGeometry().getCoordinates()]),
                );
            }
            f.getGeometry().setGeometriesArray(
              f.getGeometry().getGeometriesArray(),
            );
            f.getGeometry().changed();
            vm.postModified(f, 2);
            vm.validateBushfire(f, 'addFireboundary');

            vm.ui.fireboundaryDraw.dispatchEvent(
              vm.map.createEvent(vm.ui.fireboundaryDraw, 'addfeaturegeometry', {
                feature: f,
                indexes,
              }),
            );
          }
        } else {
          f = null;
          const selectedFeat =
            vm.selectedFeatures.getLength() === 1
              ? vm.selectedFeatures.item(0)
              : null;
          if (
            selectedFeat &&
            selectedFeat.get('status') === 'new' &&
            !selectedFeat
              .getGeometry()
              .getGeometriesArray()
              .find((g) => {
                return g instanceof Point;
              })
          ) {
            const f = selectedFeat;
            f.getGeometry()
              .getGeometriesArray()
              .splice(0, 0, ev.element.getGeometry());
            f.getGeometry().setGeometriesArray(
              f.getGeometry().getGeometriesArray(),
            );
            f.getGeometry().changed();
          } else {
            const f = vm.newFeature();
            f.getGeometry()
              .getGeometriesArray()
              .splice(0, 0, ev.element.getGeometry());
            f.getGeometry().setGeometriesArray(
              f.getGeometry().getGeometriesArray(),
            );
            f.getGeometry().changed();
            vm.selectedFeatures.clear();
            vm.selectedFeatures.push(f);
            vm.annotations.setTool('Bfrs Edit Geometry');
            vm.scrollToSelected();
          }
          vm.postModified(f, 1);
          //vm.validateBushfire(f,"addOriginPoint")

          vm.ui.originPointDraw.dispatchEvent(
            vm.map.createEvent(vm.ui.originPointDraw, 'addfeaturegeometry', {
              feature: f,
              indexes: [0],
            }),
          );
        }
        vm.drawings.clear();
      });

      //add tools
      const tools = [
        {
          name: 'Bfrs Select',
          label: 'Select',
          icon: 'fa-mouse-pointer',
          scope: ['bfrs'],
          keepSelection: true,
          interactions: [
            vm.ui.dragSelectInter,
            vm.ui.polygonSelectInter,
            vm.ui.selectInter,
            //vm.ui.translateInter,
            vm.annotations.keyboardInterFactory({
              selectEnabled: false,
              events: {
                deleteallgeometries: true,
              },
              deleteSelected (features, selectedFeatures) {
                let feature;
                for (let i = selectedFeatures.getLength() - 1; i >= 0; i--) {
                  feature = selectedFeatures.item(i);
                  if (vm.isDeletable(feature)) {
                    vm.deleteFeature(feature);
                  } else {
                    alert("Can't delete a existing bushfire.");
                  }
                }
              },
            }),
          ],
          onSet () {
            vm.ui.dragSelectInter.setMulti(true);
            vm.ui.selectInter.setMulti(true);
          },
          /*
              comments:[
                {
                    name:"Tips",
                    description:[
                        "Select bushfires using keyboard or mouse",
                    ]
                }
              ]
              */
        },
        {
          name: 'Bfrs Edit Geometry',
          label: 'Edit Geometry',
          icon: 'fa-pencil',
          scope: [],
          interactions: [
            vm.ui.geometrySelectInter,
            vm.annotations.keyboardInterFactory({
              selectEnabled: false,
              events: {
                deletefeaturegeometry: true,
              },
              deleteSelected (features, selectedFeatures) {
                selectedFeatures.forEach(function (feature) {
                  if (
                    vm.isModifiable(feature) &&
                    feature['selectedIndex'] !== undefined
                  ) {
                    const geom = vm.annotations.getSelectedGeometry(feature);
                    if (geom instanceof Point) {
                      if (feature.get('status') === 'new') {
                        vm.deleteFeature(feature);
                      } else {
                        alert("Can't delete existing bushfire's orgin point.");
                      }
                      return;
                    }
                    vm.annotations.deleteSelectedGeometry(feature, this);
                    vm.selectDefaultGeometry(feature);
                    vm.postModified(feature, 2);
                    vm.validateBushfire(feature, 'deleteFireboundary');
                  }
                }, this);
              },
            }),
            vm.ui.modifyInter,
            this.ui.fireboundaryDraw,
          ],
          selectMode: 'geometry',
          keepSelection: true,
          onUnset () {
            vm.selectedFeatures.forEach((f) => {
              f.getGeometry().changed();
            });
          },
          onSet () {
            vm.ui.geometrySelectInter.setMulti(false);
            if (vm.selectedFeatures.getLength() > 1) {
              vm.selectedFeatures.clear();
            } else if (vm.selectedFeatures.getLength() == 1) {
              const selectedFeature = vm.selectedFeatures.item(0);
              if (selectedFeature['selectedIndex'] === undefined) {
                vm.selectDefaultGeometry(selectedFeature);
              }
              // TODO: Why
              // var currentScale = vm.map.getScale();
            }
          },
          comments: [
            {
              name: 'Tips',
              description: [
                'Click on the map to start drawing a bushfire',
                "Hold down the 'SHIFT' key during drawing to enable freehand mode",
                "To delete a fire boundary click booleanPointInPolygon the fire boundary to be deleted and press the 'DELETE' key",
                'To modify the boundary or origin click and drag to adjust',
              ],
            },
          ],
        },
        {
          name: 'Bfrs Origin Point',
          label: 'Add Bushfire',
          icon: originSvg,
          tints: vm.tints,
          selectedFillColour: [0, 0, 0, 0.25],
          fillColour: [0, 0, 0, 0.25],
          labelStyle: {
            offsetX: 17,
            strokeWidth: 8,
            font: 'Bold 12px Helvetica,Roboto,Arial,sans-serif',
          },
          size: 2,
          interactions: [vm.ui.originPointDraw],
          sketchStyle: vm.annotations.getIconStyleFunction(vm.tints),
          scope: [],
          measureLength: false,
          measureArea: false,
          keepSelection: true,
          showName: true,
          getMeasureGeometry () {
            if (vm.isFireboundaryDrawable(this)) {
              return this.getGeometry();
            } else {
              return null;
            }
          },
          onSet () {
            /*
                  if (vm.selectedFeatures.getLength() > 1) {
                      vm.selectedFeatures.clear()
                  } else {
                      var currentScale = vm.map.getScale()
                  }
                  */
          },
          comments: [
            {
              name: 'Tips',
              description: [
                'Click on the map or search a point to create a new bushfire in SSS.',
              ],
            },
          ],
        },
      ];

      tools.forEach((tool) => {
        vm.annotations.tools.push(tool);
      });

      vm.ui.modifyTool = vm.annotations.tools.find((tool) => {
        return tool.name === 'Bfrs Edit Geometry';
      });
      vm.ui.originPointTool = vm.annotations.tools.find((tool) => {
        return tool.name === 'Bfrs Origin Point';
      });
      vm.ui.panTool = vm.annotations.tools.find((tool) => {
        return tool.name === 'Pan';
      });
      vm.ui.selectTool = vm.annotations.tools.find((tool) => {
        return tool.name === 'Bfrs Select';
      });

      useStateStore().fixedLayers.push({
        type: 'WFSLayer',
        name: 'Bushfire Report',
        id: env.bushfireListLayer,
        getFeatureInfo (f) {
          return {
            name: f.get('fire_number'),
            img: vm.map.getBlob(f, ['icon', 'tint']),
            comments:
              `${f.get('name') 
              }(${ 
              vm._reportStatusName[f.get('report_status')] ||
                vm._reportStatusName[99999] 
              })`,
          };
        },
        initialLoad: false,
        refresh: 300,
        features: vm.featureCollection,
        min_interval: 60,
        max_interval: 600,
        interval_step: 60,
        dependentLayers: [
          {
            type: 'TileLayer',
            name: 'Fire Boundary of Bushfire Final Report',
            id: env.bushfireFinalFireBoundaryLatestLayer,
            autoAdd: false,
            inheritRefresh: true,
          },
          {
            type: 'ImageLayer',
            name: 'Fire Boundary of Selected Bushfire Final Report',
            id: env.bushfireFinalFireBoundaryLatestLayer,
            // style: getLayerId(env.bushfireFinalFireBoundaryLatestLayer) + ".selected",
            mapLayerId: `${env.bushfireFinalFireBoundaryLatestLayer  }_selected`,
            autoAdd: false,
            inheritRefresh: true,
          },
        ],
        /*
        getUpdatedTime:function(features) {
            var updatedTime = null
            $.each(features,function(index,f){
                if (f.get('status') !== 'new') {
                    var featureModifiedDate = moment(new Date(f.get('modified')))
                    if (updatedTime === null) {
                        updatedTime =  featureModifiedDate
                    } else if(updatedTime < featureModifiedDate) {
                        updatedTime =  featureModifiedDate
                    }
                }
            })
            return updatedTime
        },
        */
        onerror (status, message) {
          vm.isFeatureListLoading = false;
          vm._bfrsStatus.phaseFailed(
            'load_bushfires',
            `${status  } : ${  message}`,
          );
        },
        onload (loadType, vectorSource, features) {
          //combine the two spatial columns into one
          $.each(features, (index, feature) => {
            //console.log("BUSHFIRE FEATURES");
            //console.log(feature);
            vm.initBushfire(feature);
          });

          function processResources() {
            // merge the current changes with the new features
            let insertPosition = 0;
            // var loadedFeature = null;

            for (var index = vm.features.getLength() - 1; index >= 0; index--) {
              f = vm.features.item(index);
              if (f.get('status') === 'new') {
                //new features always are the begining and sorted.
                if (f.get('sss_id')) {
                  //save before (PWM:saved?)
                  const loadedFeature = features.find((f2) => {
                    return f.get('sss_id') === f2.get('sss_id');
                  });
                  if (!loadedFeature) {
                    //still not save, keep the current new bushfire (PWM: saved?)
                    features.splice(insertPosition, 0, f);
                    insertPosition += 1;
                  } else {
                    if (f.get('tint') === 'modified') {
                      //feature was changed after saving
                      //replace the loadedFeature's geometry with the modified version
                      loadedFeature.setGeometry(f.getGeometry());
                      loadedFeature.set('tint', 'modified', true);
                      loadedFeature.set(
                        'fillColour',
                        vm.tints[`${loadedFeature.get('tint')  }.fillColour`],
                        true,
                      );
                      loadedFeature.set(
                        'colour',
                        vm.tints[`${loadedFeature.get('tint')  }.colour`],
                        true,
                      );
                      loadedFeature.set(
                        'modifyType',
                        f.get('modifyType'),
                        true,
                      );
                    } else {
                      //already saved into the database, and not change after saving, ignore it
                    }
                    if (f.tasks && f.tasks.length > 0) {
                      loadedFeature.tasks = f.tasks;
                    }
                    const i = vm.selectedFeatures
                      .getArray()
                      .findIndex((o) => {
                        return o.get('fire_number') === f.get('fire_number');
                      });
                    if (i >= 0) {
                      vm.selectedFeatures.removeAt(i);
                      vm.selectedFeatures.push(loadedFeature);
                    }
                  }
                } else {
                  //not save before
                  features.splice(insertPosition, 0, f);
                  insertPosition += 1;
                }
              } else if (f.get('tint') === 'modified' || f.tasks) {
                const loadedFeature = features.find((f2) => {
                  return f.get('id') === f2.get('id');
                });
                if (loadedFeature) {
                  if (f.get('tint') === 'modified') {
                    //replace the loadedFeature's geometry with the modified version
                    loadedFeature.setGeometry(f.getGeometry());
                    loadedFeature.set('tint', 'modified', true);
                    loadedFeature.set(
                      'fillColour',
                      vm.tints[`${loadedFeature.get('tint')  }.fillColour`],
                      true,
                    );
                    loadedFeature.set(
                      'colour',
                      vm.tints[`${loadedFeature.get('tint')  }.colour`],
                      true,
                    );
                    loadedFeature.set('modifyType', f.get('modifyType'), true);
                    if (f.intersectionPoints) {
                      loadedFeature.intersectionPoints = f.intersectionPoints;
                    }
                  }
                  if (f.tasks && f.tasks.length > 0) {
                    loadedFeature.tasks = f.tasks;
                  }
                }
              }
            }
            if (vm.selectedFeatures.getLength() > 0) {
              for (
                index = vm.selectedFeatures.getLength() - 1;
                index >= 0;
                index--
              ) {
                var f = vm.selectedFeatures.item(index);
                const loadedFeature = features.find((f1) => {
                  return f1.get('fire_number') === f.get('fire_number');
                });
                if (loadedFeature) {
                  if (f.selectedIndex !== undefined) {
                    if (
                      vm.annotations.getSelectedGeometry(
                        loadedFeature,
                        f.selectedIndex,
                      )
                    ) {
                      loadedFeature.selectedIndex = f.selectedIndex;
                    } else {
                      vm.selectDefaultGeometry(loadedFeature);
                    }
                  }
                  vm.selectedFeatures.setAt(index, loadedFeature);
                } else {
                  vm.selectedFeatures.removeAt(index);
                }
              }
            }
            if (vm.clippedFeatures.length > 0) {
              for (index = vm.clippedFeatures.length - 1; index >= 0; index--) {
                f = vm.clippedFeatures[index];
                const loadedFeature = features.find((f1) => {
                  return f1.get('fire_number') === f.get('fire_number');
                });
                if (loadedFeature) {
                  vm.clippedFeatures[index] = loadedFeature;
                } else {
                  vm.clippedFeatures.splice(index, 1);
                }
              }
            }
            vm.features.clear();
            vm.features.extend(features.sort(vm.featureOrder)); //if commented out, no fires show
            vm.updateViewport(0); //if commented out, fires still load
            vm.loadBfrsStatus(vm.features);
            vm.updateFeatureFilter(3, 0);
            if (vm.whoami['bushfire']['permission']['changed']) {
              delete vm.whoami['bushfire']['permission']['changed'];
              vm.revision += 1;
            }
            vm.isFeatureListLoading = false;
            vm._bfrsStatus.phaseEnd('load_bushfires');
          }
          vm._checkPermission(features, processResources);
        },
      });
    },
    regionFilter (downloadFilter) {
      if (downloadFilter) {
        const vm = this;
        const r = this.regions.find((o) => {
          return o.region_id === parseInt(vm.region);
        });
        return this.region ? `region='${  r ? r.region : ''  }'` : null;
      } else {
        return this.region ? `region_id=${  this.region}` : null;
      }
    },
    changeDateRange () {
      if (this.dateRange === '-1') {
        //customized
        this.changeStartDate();
        this.changeEndDate();
      } else if (this.dateRange === '') {
        this.endDate = '';
        this.startDate = '';
      } else {
        const range = getDateRange(this.dateRange, 'YYYY-MM-DD HH:mm');
        this.startDate = range[0] || '';
        this.endDate = range[1] || '';
      }
    },
    changeStartDate () {
      if (this.dateRange !== '-1') {
        //not in editing mode
        return;
      }
      if (!this._endDatePicker) {return;}
      try {
        if (this.startDate === '') {
          this._endDatePicker.setStartDate(
            `${moment().format('YYYY-MM-DD')  } 00:00`,
          );
        } else {
          this._endDatePicker.setStartDate(
            `${moment(this.startDate, 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD') 
              } 00:00`,
          );
        }
      } catch {
        //TODO: Resolve mepty catch
      }
    },
    changeEndDate () {
      if (this.dateRange !== '-1') {
        //not in editing mode
        return;
      }
      if (!this._startDatePicker) {return;}
      try {
        if (this.endDate === '') {
          this._startDatePicker.setEndDate(
            `${moment().format('YYYY-MM-DD')  } 23:59`,
          );
        } else {
          this._startDatePicker.setEndDate(this.endDate);
        }
      } catch {
        // TODO: Resolve empty catch
      }
    },
    dateFilter () {
      if (this.dateRange === '70001') {
        var now = moment.utc();

        var fyYear = now.month() >= 6 ? now.year() : now.year() - 1;
        var fyStart = moment.utc(`${fyYear}-07-01T00:00:00Z`);

        return (
          `fire_detected_or_created >= '${ 
          fyStart.format('YYYY-MM-DDTHH:mm:ssZ') 
          }'`
        );
      }

      if (this.dateRange !== '-1') {
        //in predefined range, reset the startDate and endDate
        this.changeDateRange();
      }

      const startDate = this.startDate
        ? moment(this.startDate, 'YYYY-MM-DD HH:mm', true)
        : null;
      if (startDate && !startDate.isValid()) {
        throw 'startDate is under changing.';
      }

      const endDate =
        this.endDate && this.endDate < moment().format('YYYY-MM-DD HH:mm')
          ? moment(this.endDate, 'YYYY-MM-DD HH:mm', true)
          : null;

      if (endDate && !endDate.isValid()) {
        throw 'endDate is under changing.';
      }

      if (startDate) {
        if (endDate) {
          if (startDate >= endDate) {
            throw 'Start date must be less than end date.';
          }
          return (
            `fire_detected_or_created BETWEEN '${ 
            startDate.utc().format('YYYY-MM-DDTHH:mm:ssZ') 
            }' AND '${ 
            nextDate(endDate, 'YYYY-MM-DD HH:mm')
              .utc()
              .format('YYYY-MM-DDTHH:mm:ssZ') 
            }'`
          );
        } else {
          return (
            `fire_detected_or_created >= '${ 
            startDate.utc().format('YYYY-MM-DDTHH:mm:ssZ') 
            }'`
          );
        }
      } else if (endDate) {
        return (
          `fire_detected_or_created < '${ 
          nextDate(endDate, 'YYYY-MM-DD HH:mm')
            .utc()
            .format('YYYY-MM-DDTHH:mm:ssZ') 
          }'`
        );
      }

      now = moment.utc();
      fyYear = now.month() >= 6 ? now.year() : now.year() - 1;
      fyStart = moment.utc(`${fyYear}-07-01T00:00:00Z`);

      return (
        `fire_detected_or_created >= '${ 
        fyStart.format('YYYY-MM-DDTHH:mm:ssZ') 
        }'`
      );
    },
    districtFilter (downloadFilter) {
      if (downloadFilter) {
        const vm = this;
        const d = this.districts.find((o) => {
          return o.id === parseInt(vm.district);
        });
        return this.district
          ? `district='${  d ? d.district : ''  }'`
          : null;
      } else {
        return this.district ? `district_id=${  this.district}` : null;
      }
    },
    originpointCoordinate (feat) {
      try {
        return feat.getGeometry().getGeometriesArray()[0].getCoordinates();
      } catch {
        return null;
      }
    },
    featureTasks (feat) {
      return (
        this.revision &&
        (this._taskManager ? this._taskManager.getTasks(feat) : null)
      );
    },
    refreshFinalFireboundaryLayer (wait) {
      const vm = this;
      wait = wait || 1000;
      this._refreshFinalFireboundaryLayer =
        this._refreshFinalFireboundaryLayer ||
        debounce(() => {
          if (
            vm.finalFireboundaryMapLayer &&
            vm.finalFireboundaryMapLayer.show
          ) {
            vm.finalFireboundaryMapLayer.refresh();
          }
        }, wait);

      this._refreshFinalFireboundaryLayer.call({ wait });
    },
    refreshSelectedFinalFireboundaryLayer (wait) {
      const vm = this;
      wait = wait || 1000;
      this._refreshSelectedFinalFireboundaryLayer =
        this._refreshSelectedFinalFireboundaryLayer ||
        debounce(() => {
          if (!vm.selectedFinalFireboundaryMapLayer) {return;}

          const selectedFinalBushfires = vm.selectedFeatures
            .getArray()
            .filter((f) => {
              return !vm.isFireboundaryDrawable(f);
            });
          if (selectedFinalBushfires.length === 0) {
            if (vm.selectedFinalFireboundaryMapLayer.show) {
              vm.map.enableDependentLayer(
                vm.bushfireMapLayer,
                `${env.bushfireFinalFireBoundaryLatestLayer  }_selected`,
                false,
              );
            }
          } else {
            vm.selectedFinalFireboundaryMapLayer.setParams({
              cql_filter:
                `fire_number in ('${ 
                selectedFinalBushfires
                  .map((f) => {
                    return f.get('fire_number');
                  })
                  .join("','") 
                }')`,
            });
            if (!vm.selectedFinalFireboundaryMapLayer.show) {
              vm.map.enableDependentLayer(
                vm.bushfireMapLayer,
                `${env.bushfireFinalFireBoundaryLatestLayer  }_selected`,
                true,
              );
            }
          }
        }, wait);

      this._refreshSelectedFinalFireboundaryLayer.call({ wait });
    },
    featureExtent (feat) {
      if (feat.get('fire_boundary')) {
        if (feat.getGeometry()) {
          return extend(
            feat.getGeometry().getExtent(),
            feat.get('fire_boundary'),
          );
        } else {
          return feat.get('fire_boundary');
        }
      } else {
        return feat.getGeometry().getExtent();
      }
    },
    zoomToSelected (wait) {
      const vm = this;
      wait = wait || 0;
      vm._zoomToSelected =
        vm._zoomToSelectedFunc ||
        debounce(() => {
          vm.map.zoomToSelected(125, vm.featureExtent);
        }, wait);
      if (wait === 0) {
        vm._zoomToSelected.call({ wait: 1 });
      } else {
        vm._zoomToSelected.call({ wait });
      }
    },
    open (options) {
      // PWM: can't find anywhere this is used
      //active bfrs module
      if (this.activeMenu !== 'bfrs') {
        $('#menu-tab-bfrs-label').trigger('click');
      } else if (!$('#offCanvasLeft').hasClass('reveal-responsive')) {
        $('#offCanvasLeft').toggleClass('reveal-responsive');
        self.map.olMap.updateSize();
      }

      const vm = this;
      let updateType = null;
      const action = options['action'] || 'select';
      if (!options) {
        return;
      }
      if ('region' in options) {
        if (this.region !== '' && options['region'] !== this.region) {
          this.region = options['region'] || '';
          updateType = 'region';
        }
      }
      if ('district' in options) {
        if (this.district !== '' && options['district'] !== this.district) {
          this.district = options['district'] || '';
          updateType = 'district';
        }
      }
      if (
        options['bushfireid'] !== null &&
        options['bushfireid'] !== undefined
      ) {
        if (this.selectedFeatures.getLength() > 0) {
          this.selectedFeatures.clear();
        }
        if (this.search && this.search.trim().length > 0) {
          if (this.clippedOnly) {this.clippedOnly = false;}
          this.search = '';
          this.updateFeatureFilter(3, 0);
        } else if (this.clippedOnly) {
          this.clippedOnly = false;
          this.updateFeatureFilter(1, 0);
        }
      }

      updateType = updateType || (action === 'create' ? 'query' : null);
      if (
        !updateType &&
        options['bushfireid'] !== null &&
        options['bushfireid'] !== undefined
      ) {
        const bushfire = this.features.getArray().find((f) => {
          return f.get('fire_number') === options['bushfireid'];
        });
        if (bushfire) {
          this.selectedFeatures.push(bushfire);
          if (options['refresh'] || action === 'update') {
            this.resetFeature(bushfire, false, () => {
              vm.zoomToSelected();
              vm.scrollToSelected();
            });
          } else {
            this.zoomToSelected();
            this.scrollToSelected();
          }
          return;
        } else {
          updateType = 'query';
        }
      }

      if (updateType || options['refresh']) {
        if (
          options['bushfireid'] !== null &&
          options['bushfireid'] !== undefined
        ) {
          //want to find some bushfire, clear other filters
          if (this.statusFilter !== 'all_reports') {
            this.statusFilter = 'all_reports';
          }
          if (this.dateRange !== '') {
            this.dateRange = '';
            this.startDate = '';
            this.endDate = '';
          }
        }
        // TODO: Unused
        // updateType = options["refresh"] ? "refresh" : updateType;
        this.updateCQLFilter(1, true, () => {
          if (
            options['bushfireid'] !== null &&
            options['bushfireid'] !== undefined
          ) {
            const feat = vm.features.getArray().find((o) => {
              return o.get('fire_number') == options['bushfireid'];
            });
            if (feat) {
              vm.selectedFeatures.push(feat);
              vm.zoomToSelected();
              vm.scrollToSelected();
            }
          }
        });
      }
    },
    isModifiable (bushfire) {
      try {
        return this.whoami['bushfire']['permission'][
          `${bushfire.get('status')  }.modify`
        ];
      } catch {
        return false;
      }
    },
    isFireboundaryDrawable (bushfire) {
      return (
        bushfire.get('status') === 'new' ||
        bushfire.get('report_status') === 1 ||
        bushfire.get('report_status') === 2 ||
        bushfire.get('report_status') === 3
      );
    },
    isEditable (bushfire) {
      try {
        return this.whoami['bushfire']['permission'][
          `${bushfire.get('status')  }.edit`
        ];
      } catch {
        return false;
      }
    },
    isDeletable (bushfire) {
      return bushfire.get('status') === 'new';
    },
    isCreatable () {
      try {
        return this.revision && this.whoami['bushfire']['permission']['create'];
      } catch {
        return false;
      }
    },
    canBatchUpload () {
      try {
        return (
          this.revision &&
          this.whoami['bushfire']['permission']['final_authorised.modify']
        );
      } catch {
        return false;
      }
    },
    canDownloadAll () {
      return true;
      /*
        try{
            return this.revision && this.whoami["bushfire"]["permission"]["final_authorised.modify"]
        } catch {
            return false
        }
        */
    },
    canEdit (bushfire) {
      return (
        this.revision &&
        bushfire.get('status') !== 'new' &&
        this.isEditable(bushfire) &&
        bushfire.get('tint') !== 'modified'
      );
    },
    canUpload (bushfire) {
      return (
        this.revision &&
        bushfire.get('status') !== 'new' &&
        this.isModifiable(bushfire)
      );
    },
    canModify (bushfire) {
      return (
        this.revision &&
        bushfire.get('status') !== 'new' &&
        this.isFireboundaryDrawable(bushfire) &&
        this.isModifiable(bushfire)
      );
    },
    canReset (bushfire) {
      return this.revision && bushfire.get('status') !== 'new'; // && this.isEditable(bushfire) && bushfire.get('tint') === "modified"
    },
    canSave (bushfire) {
      return (
        this.revision &&
        bushfire.get('status') !== 'new' &&
        this.isModifiable(bushfire) &&
        bushfire.get('tint') === 'modified'
      );
    },
    canCreate (bushfire) {
      return (
        this.revision &&
        bushfire.get('status') === 'new' &&
        bushfire
          .getGeometry()
          .getGeometriesArray()
          .find((g) => {
            return g instanceof Point;
          })
      );
    },
    canDelete (bushfire) {
      return this.revision && this.isDeletable(bushfire);
    },
    createUrl () {
      return `${env.bfrsService  }/bfrs/create/`;
    },
    editUrl (feat) {
      const status = feat.get('report_status');
      if (status > 1 && status < 5) {
        return `${env.bfrsService  }/bfrs/final/${  feat.get('id')  }/`;
      } else {
        return `${env.bfrsService  }/bfrs/initial/${  feat.get('id')  }/`;
      }
    },
    saveUrl (feat) {
      return (
        `${env.bfrsService 
        }/api/v1/bushfirespatial/${ 
        feat.get('id') 
        }/?format=json`
      );
    },
    deleteUrl (feat) {
      return `${env.bfrsService  }/delete/${  feat.get('id')}`;
    },
    startEditFeature (feat) {
      if (
        this.selectedFeatures.getLength() !== 1 ||
        this.selectedFeatures.item(0) !== feat
      ) {
        if (this.selectedFeatures.getLength() > 0)
          {this.selectedFeatures.clear();}
        this.selectedFeatures.push(feat);
      }
      if (this.annotations.tool !== this.ui.modifyTool) {
        this.annotations.setTool(this.ui.modifyTool);
      }
    },
    validateBushfire (feat, validateType, callback) {
      if (feat.intersectionPoints) {
        delete feat.intersectionPoints;
        feat.changed();
      }

      let indexes = null;
      this._validateBushfireCallback =
        this._validateBushfireCallback ||
        function (error, callback) {
          if (callback) {
            callback(error);
          } else if (error) {
            alert(error);
          }
        };
      const vm = this;
      try {
        const geometries = feat.getGeometry().getGeometries();
        let originPoint =
          geometries.find((g) => {
            return g instanceof Point;
          }) || null;

        if (!originPoint) {
          throw 'No origin point placed';
        }
        if (!this.isFireboundaryDrawable(feat)) {
          if ((feat.get('modifyType') & 2) !== 2) {
            if (feat.get('fire_boundary')) {
              //only move  the original point
              originPoint = originPoint.getCoordinates();
              if (validateType === 'getSpatialData') {
                //during saving, check agaist the fire boundary
                const layerId = getLayerId(
                  env.bushfireFinalFireBoundaryLatestLayer,
                );
                const url = getLayerUrl(layerId, env);
                $.ajax({
                  url:
                    `${url 
                    }/wfs?service=wfs&version=2.0&request=GetPropertyValue&valueReference=fire_number&typeNames=${ 
                    getLayerId(env.bushfireFinalFireBoundaryLatestLayer) 
                    }&cql_filter=(fire_number='${ 
                    feat.get('fire_number') 
                    }')and (CONTAINS(fire_boundary,POINT(${ 
                    originPoint[1] 
                    } ${ 
                    originPoint[0] 
                    })))`,
                  dataType: 'xml',
                  success (response) {
                    if (
                      response.firstChild &&
                      response.firstChild.children &&
                      response.firstChild.children.length > 0
                    ) {
                      vm._validateBushfireCallback(null, callback);
                    } else if (callback) {
                      vm._validateBushfireCallback(
                        'Point of Origin is not booleanPointInPolygon fire boundary, please fix using the edit bushfire button',
                        callback,
                      );
                    }
                  },
                  error (xhr, status, message) {
                    vm._validateBushfireCallback(
                      xhr.responseText || message,
                      callback,
                    );
                  },
                  xhrFields: {
                    withCredentials: true,
                  },
                });
              } else {
                //during modifing,check agaist the bbox of fire boundary
                if (
                  containsCoordinate(feat.get('fire_boundary'), originPoint)
                ) {
                  vm._validateBushfireCallback(null, callback);
                } else {
                  vm._validateBushfireCallback(
                    'Point of Origin is not booleanPointInPolygon fire boundary, please fix using the edit bushfire button',
                    callback,
                  );
                }
              }
            } else {
              vm._validateBushfireCallback(null, callback);
            }
          } else {
            vm._validateBushfireCallback(null, callback);
          }
          return;
        }

        let fireboundary = null;
        indexes = geometries.findIndex((g) => {
          return g instanceof MultiPolygon;
        });
        if (indexes >= 0) {
          fireboundary = geometries[indexes];
          indexes = [indexes];
        } else {
          fireboundary = null;
          indexes = null;
        }

        const polygon = null;
        const polygonIndex = -1;
        let convertedToTurf = true;
        let checkResult = false;
        //check self-intersect and polygon intersect.
        //during checking, polygons are converted into turf polygon and cached in the local variable
        if (fireboundary && fireboundary.getPolygons().length === 1) {
          fireboundary = fireboundary.getCoordinates();
          fireboundary[0] = polygon(fireboundary[0]);
          const kinks = kinks(fireboundary[0]);
          if (kinks.features.length > 0) {
            feat.intersectionPoints = new MultiPoint(
              kinks.features.map((p) => {
                return p.geometry.coordinates;
              }),
            );
            if (indexes) {indexes.push(0);}
            throw 'The polygon is self intersecting, please remove intersection';
          }
        } else if (fireboundary && fireboundary.getPolygons().length > 1) {
          fireboundary = fireboundary.getCoordinates();
          //validate whether any existed polygons are intersect
          for (let index = 0; index < fireboundary.length; index++) {
            if (index === 0) {
              fireboundary[index] = polygon(fireboundary[index]);
            }
            for (
              let index2 = index + 1;
              index2 < fireboundary.length;
              index2++
            ) {
              if (index === 0) {
                fireboundary[index2] = polygon(fireboundary[index2]);
              }
              try {
                checkResult = intersect(
                  fireboundary[index],
                  fireboundary[index2],
                );
              } catch {
                let kinks = null;
                if (
                  index === 0 &&
                  index2 === 1 &&
                  (kinks = kinks(fireboundary[index])).features.length > 0
                ) {
                  feat.intersectionPoints = new MultiPoint(
                    kinks.features.map((p) => {
                      return p.geometry.coordinates;
                    }),
                  );
                  if (indexes) {indexes.push(index);}
                  throw 'One or more fire boundaries are self intersecting, please remove self intersection';
                } else if (
                  index === 0 &&
                  (kinks = kinks(fireboundary[index2])).features.length > 0
                ) {
                  feat.intersectionPoints = new MultiPoint(
                    kinks.features.map((p) => {
                      return p.geometry.coordinates;
                    }),
                  );
                  if (indexes) {indexes.push(index2);}
                  throw 'One or more fire boundaries are self intersecting, please remove self intersection';
                } else {
                  if (indexes) {indexes.push(index);}
                  throw 'One or more fire boundaries are invalid, please fix it';
                }
              }
              if (checkResult) {
                if (indexes) {indexes.push(index);}
                throw 'One or more fire boundaries are intersecting, please remove intersection';
              }
            }
          }
        }

        if (originPoint) {
          let inFireboundary = null;
          originPoint = point(originPoint.getCoordinates());
          //checking whether origin point is in a existing fireboundary
          if (fireboundary && fireboundary.length > 0) {
            inFireboundary = false;
            for (let index = 0; index < fireboundary.length; index++) {
              if (!convertedToTurf) {
                fireboundary[index] = polygon(fireboundary[index]);
              }
              if (booleanPointInPolygon(originPoint, fireboundary[index])) {
                inFireboundary = true;
                break;
              }
            }
          }
          //checking whether origin point is in new fireboundary
          if (
            inFireboundary !== true &&
            polygon &&
            validateType !== 'deleteFireboundary' &&
            polygonIndex === -1
          ) {
            inFireboundary = false;
            if (booleanPointInPolygon(originPoint, polygon)) {
              inFireboundary = true;
            }
          }

          if (inFireboundary === false) {
            indexes = [0];
            throw 'Point of Origin is not booleanPointInPolygon fire boundary, please fix using the edit bushfire button';
          }
          convertedToTurf = true;
        }
        vm._validateBushfireCallback(null, callback);
      } catch (ex) {
        if (!feat.get('external_feature')) {
          if (indexes) {
            feat['selectedIndex'] = indexes;
          }
          if (
            this.annotations.selectedFeatures.getLength() !== 1 ||
            this.annotations.selectedFeatures.item(0) !== feat
          ) {
            this.annotations.selectedFeatures.clear();
            this.annotations.selectedFeatures.push(feat);
          }
          if (this.annotations.tool !== this.ui.modifyTool) {
            this.annotations.setTool(this.ui.modifyTool);
          }
        }

        vm._validateBushfireCallback(ex.message || ex, callback);
      }
    },
    getSpatialData (feat, caller, callback, failedCallback) {
      caller = caller || 'get';
      const vm = this;
      this._defaultFailedCallback =
        this._defaultFailedCallback ||
        function (msg) {
          alert(msg);
        };
      failedCallback = failedCallback || this._defaultFailedCallback;
      vm._getSpatialDataCallback =
        vm._getSpatialDataCallback ||
        function (feat, caller, callback, failedCallback, spatialData) {
          if (
            spatialData &&
            vm.target_feature &&
            (caller === 'import' || caller === 'save' || caller === 'create')
          ) {
            vm.target_feature.spatial_data = spatialData;
          }
          if (vm.target_feature.spatial_data) {
            spatialData = vm.target_feature.spatial_data;
          }
          if (vm.target_feature && vm.target_feature.get('fire_number')) {
            if (feat.get('fire_number')) {
              if (
                vm.target_feature.get('fire_number') === feat.get('fire_number')
              ) {
                feat.tasks = vm.target_feature.tasks;
              }
            }
          }
          if (vm._taskManager.allTasksSucceed(feat, 'getSpatialData')) {
            if (!spatialData) {
              //in case spatial_data is lost, reload the spatial data from the backend again
              vm.completeButtonDisabled = true;
              vm.showProgress(vm.target_feature, 'updateBfrsUploadProgress');
              return;
            }
            if ('region' in spatialData && 'district' in spatialData) {
              let region = null;
              let district;
              spatialData['region_id'] = null;
              spatialData['district_id'] = null;

              let name = spatialData['region'];
              delete spatialData['region'];
              if (name) {
                name = name.toLowerCase();
                region = vm.regions.find((o) => {
                  return o.region.toLowerCase() === name;
                });
                if (region) {
                  spatialData['region_id'] = region.region_id;
                } else {
                  failedCallback(`Region '${  name  }' is not found`);
                  return;
                }
              }

              name = spatialData['district'];
              delete spatialData['district'];
              if (name && region) {
                name = name.toLowerCase();
                district = region.districts.find((o) => {
                  return o.district.toLowerCase() === name;
                });
                if (district) {
                  spatialData['district_id'] = district.id;
                } else {
                  failedCallback(
                    `District '${ 
                      name 
                      }' is not found in region '${ 
                      region.region 
                      }'.`,
                  );
                  return;
                }
              }
            }

            if (caller === 'batchimport' && spatialData['fire_boundary']) {
              //try to set capture method if have
              if (feat.get('capt_meth')) {
                const method = vm.whoami['bushfire']['capturemethods'].find(
                  (m) => {
                    return m.code === feat.get('capt_meth');
                  },
                );
                if (method) {
                  //found the capture method in the list
                  spatialData['capturemethod'] = method.id;
                } else if (feat.get('capt_desc')) {
                  //can't find the capture method in the list, and have non empty capture method description, use 'other'
                  spatialData['capturemethod'] =
                    vm.whoami['bushfire']['other_capturemethod_id'];
                }
                if (
                  spatialData['capturemethod'] ===
                  vm.whoami['bushfire']['other_capturemethod_id']
                ) {
                  //is other capture method
                  spatialData['other_capturemethod'] = feat.get('capt_desc');
                }
              }
              callback(spatialData);
            } else if (
              caller === 'showprogress' &&
              spatialData['fire_boundary']
            ) {
              if (feat.get('original_status') === 'new') {
                callback(spatialData);
              } else {
                vm.target_feature.spatial_data = spatialData;
              }
            } else if (caller === 'save' && spatialData['fire_boundary']) {
              vm.target_feature.spatial_data = spatialData;
            } else if (
              caller === 'capturemethod' &&
              vm.target_feature.spatial_data &&
              vm.target_feature.spatial_data['fire_boundary']
            ) {
              spatialData = vm.target_feature.spatial_data;
              vm.loadCapturemethods(
                () => {
                  const initData = {};
                  if (feat.get('capt_meth')) {
                    const method = vm.whoami['bushfire']['capturemethods'].find(
                      (m) => {
                        return m.code === feat.get('capt_meth');
                      },
                    );
                    if (method) {
                      initData['capturemethod'] = method.id;
                    }
                  }
                  if (feat.get('capt_desc')) {
                    initData['other_capturemethod'] = feat.get('capt_desc');
                  }
                  vm.taskDialog.close();
                  vm.dialog.show({
                    title: 'Capture Methods',
                    messages:
                      vm.whoami['bushfire']['capturemethod_dialogmessage'],
                    initData,
                    initFunc () {
                      if ('capturemethod' in initData) {
                        $('#userdialog-button-true').prop('disabled', false);
                      }
                      if (
                        initData['capturemethod'] ===
                        vm.whoami['bushfire']['other_capturemethod_id']
                      ) {
                        $("#userdialog input[name='other_capturemethod']").prop(
                          'disabled',
                          false,
                        );
                      }
                    },
                    footer: [
                      [
                        ['', 3],
                        [
                          true,
                          2,
                          {
                            type: 'button',
                            disabled: true,
                            title: 'Select',
                            click: 'close',
                            is_valid (button, data) {
                              if (!data['capturemethod']) {
                                alert('Please choose a capture method.');
                                return false;
                              } else if (
                                parseInt(data['capturemethod']) ===
                                  vm.whoami['bushfire']['othermethod_id'] &&
                                !data['other_capturemethod']
                              ) {
                                alert('Please input the other capture method.');
                                return false;
                              }
                            },
                          },
                        ],
                        ['', 2],
                        [
                          false,
                          2,
                          {
                            type: 'button',
                            disabled: false,
                            click: 'close',
                            title: 'Cancel',
                          },
                        ],
                        ['', 3],
                      ],
                    ],
                    defaultOption: false,
                    callback (isOk, data) {
                      if (isOk) {
                        if (!data['capturemethod']) {
                          failedCallback("'Capture Method' is missing.");
                        } else if (
                          data['capturemethod'] ===
                            vm.whoami['bushfire']['othermethod_id'] &&
                          !data['other_capturemethod']
                        ) {
                          failedCallback("'Other Capture Method' is missing.");
                        } else {
                          spatialData['capturemethod'] = data['capturemethod'];
                          if (
                            data['capturemethod'] ===
                            vm.whoami['bushfire']['othermethod_id']
                          ) {
                            spatialData['other_capturemethod'] =
                              data['other_capturemethod'] || null;
                          }
                          callback(spatialData);
                        }
                      } else {
                        failedCallback('Import cancelled');
                      }
                    },
                  });
                },
                (msg) => {
                  failedCallback(msg);
                },
              );
            } else {
              callback(spatialData);
            }
          } else if (vm._taskManager.allTasksFinished(feat, 'getSpatialData')) {
            if (failedCallback === vm._defaultFailedCallback) {
              const msg = vm._taskManager
                .errorMessages(feat, 'getSpatialData')
                .join('\r\n');
              if (msg) {alert(msg);}
            } else {
              failedCallback('');
            }
          }
        };

      vm._getSpatialData =
        vm._getSpatialData ||
        function (feat, caller, callback, failedCallback) {
          try {
            if (caller === 'capturemethod') {
              vm._getSpatialDataCallback(
                feat,
                caller,
                callback,
                failedCallback,
                vm.target_feature.spatial_data,
              );
              return;
            }

            var spatialData = {};
            let modifyType =
              feat.get('status') === 'new' ? 3 : feat.get('modifyType') || 3;

            if (caller === 'showprogress') {
              modifyType =
                feat.get('status') === 'new' ? 3 : feat.get('modifyType') || 2;
            }

            const geometries = feat.getGeometry().getGeometriesArray();
            var originPoint =
              geometries.find((g) => {
                return g instanceof Point;
              }) || null;
            originPoint = originPoint ? originPoint.getCoordinates() : null;

            let fireboundary = null;
            // TODO: Unused
            // var bbox = null;
            // TODO: Unused
            // var area = 0;
            if ((modifyType & 1) === 1) {
              spatialData['origin_point'] = originPoint;
              spatialData['origin_point_mga'] = vm.map.getMGA(originPoint);
              spatialData['tenure_ignition_point'] = null;
              spatialData['fire_position'] = null;
            }

            if ((modifyType & 2) === 2) {
              fireboundary =
                geometries.find((g) => {
                  return g instanceof MultiPolygon;
                }) || null;
              // TODO: Unused
              // bbox =
              // fireboundary && fireboundary.getPolygons().length > 0
              //   ? fireboundary.getExtent()
              //   : null;
              fireboundary =
                fireboundary && fireboundary.getPolygons().length > 0
                  ? fireboundary.getCoordinates()
                  : null;

              spatialData['fire_boundary'] = fireboundary;
              spatialData['area'] = null;
            }

            // Area breakdown should still run when only origin point was modified,
            // as long as the feature already has a fire boundary geometry.
            if (!fireboundary) {
              const existingFireboundary =
                geometries.find((g) => {
                  return g instanceof MultiPolygon;
                }) || null;
              fireboundary =
                existingFireboundary &&
                existingFireboundary.getPolygons().length > 0
                  ? existingFireboundary.getCoordinates()
                  : null;
            }

            let tenureAreaTask = null;
            const tasks = vm.featureTasks(vm.target_feature);
            /*
             * if grey bushfires not required to have area breakdown use this code.:
             * if (fireboundary && (modifyType & 2) === 2 && caller !== 'showprogress') {
             *     spatialData["area"] = null
             *     var tenureAreaTask = tasks.find(task => task.taskId === 'tenure_area');
             *     if (!tenureAreaTask){
             *         var tenureAreaTask = vm._taskManager.addTask(feat,"getSpatialData","tenure_area","Calculate fire boundary areas",FeatureTask.WAITING)
             *     }
             * }
             */
            if (fireboundary && caller !== 'showprogress') {
              spatialData['area'] = null;
              tenureAreaTask = tasks.find(
                (task) => task.taskId === 'tenure_area',
              );
              if (!tenureAreaTask) {
                tenureAreaTask = vm._taskManager.addTask(
                  feat,
                  'getSpatialData',
                  'tenure_area',
                  'Calculate fire boundary areas',
                  FeatureTask.WAITING,
                );
              }
            }

            if (caller === 'showprogress') {
              spatialData = vm.target_feature.spatial_data;
              tenureAreaTask = tasks.find(
                (task) => task.taskId === 'tenure_area',
              );
              if (vm.calculation_result['total_features'] > 0) {
                const result = vm.calculation_result['features'][0]['area'];
                if (result['status']['failed']) {
                  //failed
                  tenureAreaTask.setStatus(
                    FeatureTask.FAILED,
                    result['status']['failed'],
                  );
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                } else if (result['status']['invalid']) {
                  //invalid geometry
                  vm._getValidationMessage =
                    vm._getValidationMessage ||
                    function (message) {
                      return (
                        `Geometry check of the fire shape has found the following error: ` +
                        `\r\n\t${ 
                        Array.isArray(message)
                          ? message.join('\r\n\t')
                          : message 
                        }\r\n\r\nPlease run a geometry check within ArcGIS before uploading` +
                        `\r\nFor help contact the Fire Support Systems Team fire_systems_support@dbca.wa.gov.au`
                      );
                    };
                  var processInvalidFunction = function (result) {
                    const msg = vm._getValidationMessage(
                      result['status']['invalid'],
                    );
                    vm.dialog.show({
                      messages: msg,
                      defaultOption: false,
                      footer: [
                        [
                          ['', 3],
                          [
                            false,
                            2,
                            {
                              type: 'button',
                              title: 'Ok',
                              click: 'close',
                            },
                          ],
                          ['', 2],
                          [
                            true,
                            2,
                            {
                              type: 'button',
                              title: 'Override',
                              click: 'close',
                            },
                          ],
                          ['', 3],
                        ],
                      ],
                      callback (option) {
                        if (option) {
                          setTimeout(() => {
                            vm.dialog.show({
                              messages:
                                'I acknowledge a geometry check has been run and passed in ArcGIS Geometry Tool and this is a valid shape.',
                              defaultOption: false,
                              footer: [
                                [
                                  ['', 3],
                                  [
                                    true,
                                    2,
                                    {
                                      type: 'button',
                                      title: 'Yes',
                                      click: 'close',
                                    },
                                  ],
                                  ['', 2],
                                  [
                                    false,
                                    2,
                                    {
                                      type: 'button',
                                      title: 'Cancel',
                                      click: 'close',
                                    },
                                  ],
                                  ['', 3],
                                ],
                              ],
                              callback (option) {
                                setTimeout(() => {
                                  if (option) {
                                    result['data']['fb_validation_req'] = true;
                                    if (result['status']['overlapped']) {
                                      processOverlapFunction(result);
                                    } else {
                                      spatialData['area'] = result['data'];
                                      tenureAreaTask.setStatus(
                                        FeatureTask.SUCCEED,
                                      );
                                      vm.showProgress(vm.target_feature);
                                    }
                                  } else {
                                    tenureAreaTask.setStatus(
                                      FeatureTask.FAIL_CONFIRMED,
                                      msg,
                                    );
                                    vm.showProgress(vm.target_feature);
                                  }
                                }, 1);
                              },
                            });
                          }, 1);
                        } else {
                          tenureAreaTask.setStatus(
                            FeatureTask.FAIL_CONFIRMED,
                            msg,
                          );
                          vm._getSpatialDataCallback(
                            feat,
                            caller,
                            callback,
                            failedCallback,
                            spatialData,
                          );
                        }
                      },
                    });
                    
                  };
                  if (!vm.dialog.isActive && !spatialData['area']) {
                    vm.taskDialog.close();
                    processInvalidFunction(result);
                  }
                } else if (result['status']['overlapped']) {
                  //found overlap
                  if (!vm.dialog.isActive && !spatialData['area']) {
                    vm.taskDialog.close();
                    const featureArea = result['data'];
                    vm.dialog.show({
                      title: 'Error',
                      messages: [
                        'The calculated burnt area contains duplicate areas. Please contact fire_systems_support@dbca.wa.gov.au for assistance.',
                        ' ',
                        `The sum of the burning areas in individual layers is ${ 
                          Math.abs(featureArea['other_area']).toFixed(2) 
                          } greater than the total burning area ${ 
                          featureArea['total_area'].toFixed(2) 
                          }.`,
                        'The features from the following layers are overlaped.',
                        [
                          ['', 1],
                          [env.legislatedLandsAndWatersLayer, 11],
                        ],
                        [
                          ['', 1],
                          [env.deptInterestLandsAndWatersLayer, 11],
                        ],
                        [
                          ['', 1],
                          [env.otherTenuresLayer, 11],
                        ],
                        ' ',
                      ],
                      defaultOption: false,
                      footer: [
                        [
                          ['', 2],
                          [
                            true,
                            6,
                            {
                              type: 'button',
                              title: 'Return to Edit Mode',
                              click () {
                                const removed = vm.clearQueue(true);
                                if (removed) {
                                  vm.dialog.close();
                                }
                              },
                            },
                          ],
                          [
                            false,
                            1,
                            {
                              type: 'button',
                              title: 'Close',
                              click: 'close',
                            },
                          ],
                          ['', 3],
                        ],
                      ],
                    });
                  }
                } else {
                  result['data']['fb_validation_req'] = null;
                  spatialData['area'] = result['data'];
                  tenureAreaTask.setStatus(FeatureTask.SUCCEED);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                }
              } else {
                tenureAreaTask.setStatus(
                  FeatureTask.FAILED,
                  'Calculate area failed.',
                );
                vm._getSpatialDataCallback(
                  feat,
                  caller,
                  callback,
                  failedCallback,
                  spatialData,
                );
                //alert(tenureAreaTask.message)
              }
              return;
            }

            let tenureOriginPointTask = null;
            let firePositionTask = null;
            let originPointGridTask = null;
            let regionTask = null;
            let districtTask = null;
            var plantationTask = null;

            if (['new', 'initial'].includes(feat.get('status'))) {
              spatialData['plantations'] = null;
              if (originPoint) {
                plantationTask = tasks.find(
                  (task) => task.taskId === 'plantation',
                );
                if (!plantationTask) {
                  plantationTask = vm._taskManager.addTask(
                    feat,
                    'getSpatialData',
                    'plantation',
                    'Find the plantations within 3kms',
                    FeatureTask.WAITING,
                  );
                }
              }
            }
            if (originPoint && (modifyType & 1) === 1) {
              tenureOriginPointTask = tasks.find(
                (task) => task.taskId === 'tenure_origin_point',
              );
              if (!tenureOriginPointTask) {
                tenureOriginPointTask = vm._taskManager.addTask(
                  feat,
                  'getSpatialData',
                  'tenure_origin_point',
                  'Get the tenure of ignition point',
                  FeatureTask.WAITING,
                );
              }
              firePositionTask = tasks.find(
                (task) => task.taskId === 'fire_position',
              );
              if (!firePositionTask) {
                firePositionTask = vm._taskManager.addTask(
                  feat,
                  'getSpatialData',
                  'fire_position',
                  'Get the fire position',
                  FeatureTask.WAITING,
                );
              }
              originPointGridTask = tasks.find(
                (task) => task.taskId === 'originpoint_grid',
              );
              if (!originPointGridTask) {
                originPointGridTask = vm._taskManager.addTask(
                  feat,
                  'getSpatialData',
                  'originpoint_grid',
                  "Get origin point's grid data",
                  FeatureTask.WAITING,
                );
              }
              if (['new', 'initial'].includes(feat.get('status'))) {
                regionTask = tasks.find((task) => task.taskId === 'region');
                if (!regionTask) {
                  regionTask = vm._taskManager.addTask(
                    feat,
                    'getSpatialData',
                    'region',
                    "Get bushfire's region",
                    FeatureTask.WAITING,
                  );
                }
                districtTask = tasks.find((task) => task.taskId === 'district');
                if (!districtTask) {
                  districtTask = vm._taskManager.addTask(
                    feat,
                    'getSpatialData',
                    'district',
                    "Get bushfire's district",
                    FeatureTask.WAITING,
                  );
                }
              }
            }
            //need to call the callback first because the callback will not be called if no tasks are required.
            vm._getSpatialDataCallback(
              feat,
              caller,
              callback,
              failedCallback,
              spatialData,
            );
            if (tenureAreaTask) {
              tenureAreaTask.setStatus(FeatureTask.RUNNING);
              vm._getValidationMessage =
                vm._getValidationMessage ||
                function (message) {
                  return (
                    `Geometry check of the fire shape has found the following error: ` +
                    `\r\n\t${ 
                    Array.isArray(message)
                      ? message.join('\r\n\t')
                      : message 
                    }\r\n\r\nPlease run a geometry check within ArcGIS before uploading` +
                    `\r\nFor help contact the Fire Support Systems Team fire_systems_support@dbca.wa.gov.au`
                  );
                };
              var processOverlapFunction = function (result) {
                //found overlap
                const featureArea = result['data'];
                if (caller === 'import') {
                  vm.dialog.show({
                    messages: [
                      `The sum of the burning areas in individual layers is ${ 
                        Math.abs(featureArea['other_area']).toFixed(2) 
                        } greater than the total burning area ${ 
                        featureArea['total_area'].toFixed(2) 
                        }.`,
                      'The features from the following layers are overlaped.',
                      [
                        ['', 1],
                        [env.legislatedLandsAndWatersLayer, 11],
                      ],
                      [
                        ['', 1],
                        [env.deptInterestLandsAndWatersLayer, 11],
                      ],
                      [
                        ['', 1],
                        [env.otherTenuresLayer, 11],
                      ],
                      'Do you want to continue?',
                    ],
                    defaultOption: false,
                    footer: [
                      [
                        ['', 3],
                        [
                          true,
                          2,
                          {
                            type: 'button',
                            title: 'Yes',
                            click: 'close',
                          },
                        ],
                        ['', 2],
                        [
                          false,
                          2,
                          {
                            type: 'button',
                            title: 'No',
                            click: 'close',
                          },
                        ],
                        ['', 3],
                      ],
                    ],
                    callback (option) {
                      setTimeout(() => {
                        if (option) {
                          if (!('fb_validation_req' in featureArea)) {
                            featureArea['fb_validation_req'] = null;
                          }
                          spatialData['area'] = featureArea;
                          tenureAreaTask.setStatus(FeatureTask.SUCCEED);
                        } else {
                          tenureAreaTask.setStatus(
                            FeatureTask.FAIL_CONFIRMED,
                            'Cancelled',
                          );
                        }
                        vm._getSpatialDataCallback(
                          feat,
                          caller,
                          callback,
                          failedCallback,
                          spatialData,
                        );
                      }, 1);
                    },
                  });
                  
                } else {
                  if (!('fb_validation_req' in featureArea)) {
                    featureArea['fb_validation_req'] = null;
                  }
                  spatialData['area'] = featureArea;
                  tenureAreaTask.setStatus(FeatureTask.SUCCEED);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                }
              };

              processInvalidFunction = function (result) {
                //invalid geometry
                const msg = vm._getValidationMessage(result['status']['invalid']);
                if (caller === 'import') {
                  vm.dialog.show({
                    messages: msg,
                    defaultOption: false,
                    footer: [
                      [
                        ['', 3],
                        [
                          false,
                          2,
                          {
                            type: 'button',
                            title: 'Ok',
                            click: 'close',
                          },
                        ],
                        ['', 2],
                        [
                          true,
                          2,
                          {
                            type: 'button',
                            title: 'Override',
                            click: 'close',
                          },
                        ],
                        ['', 3],
                      ],
                    ],
                    callback (option) {
                      if (option) {
                        setTimeout(() => {
                          vm.dialog.show({
                            messages:
                              'I acknowledge a geometry check has been run and passed in ArcGIS Geometry Tool and this is a valid shape.',
                            defaultOption: false,
                            footer: [
                              [
                                ['', 3],
                                [
                                  true,
                                  2,
                                  {
                                    type: 'button',
                                    title: 'Yes',
                                    click: 'close',
                                  },
                                ],
                                ['', 2],
                                [
                                  false,
                                  2,
                                  {
                                    type: 'button',
                                    title: 'Cancel',
                                    click: 'close',
                                  },
                                ],
                                ['', 3],
                              ],
                            ],
                            callback (option) {
                              setTimeout(() => {
                                if (option) {
                                  result['data']['fb_validation_req'] = true;
                                  if (result['status']['overlapped']) {
                                    processOverlapFunction(result);
                                  } else {
                                    spatialData['area'] = result['data'];
                                    tenureAreaTask.setStatus(
                                      FeatureTask.SUCCEED,
                                    );
                                    vm._getSpatialDataCallback(
                                      feat,
                                      caller,
                                      callback,
                                      failedCallback,
                                      spatialData,
                                    );
                                  }
                                } else {
                                  tenureAreaTask.setStatus(
                                    FeatureTask.FAIL_CONFIRMED,
                                    msg,
                                  );
                                  vm._getSpatialDataCallback(
                                    feat,
                                    caller,
                                    callback,
                                    failedCallback,
                                    spatialData,
                                  );
                                }
                              }, 1);
                            },
                          });
                        }, 1);
                      } else {
                        tenureAreaTask.setStatus(
                          FeatureTask.FAIL_CONFIRMED,
                          msg,
                        );
                        vm._getSpatialDataCallback(
                          feat,
                          caller,
                          callback,
                          failedCallback,
                          spatialData,
                        );
                      }
                    },
                  });
                  
                } else if (caller === 'batchimport') {
                  result['data']['fb_validation_req'] = true;
                  spatialData['area'] = result['data'];
                  tenureAreaTask.setStatus(FeatureTask.SUCCEED);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                } else {
                  tenureAreaTask.setStatus(FeatureTask.FAILED, msg);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                }
              };
              /*
               * if grey bushfires not required to have area breakdown use this code.
               * var layers = null
               * if (["new","initial"].indexOf(feat.get('status')) >= 0 ) {
               *     layers = null
               * } else {
               *     layers = [ ... ]
               * }
               */
              const layers = [
                {
                  id: 'legislated_lands_and_waters',
                  layerid: env.legislatedLandsAndWatersLayer,
                  cqlfilter: "LEG_CATEGORY<>'State Forest'",
                  kmiservice: getLayerUrl(
                    env.legislatedLandsAndWatersLayer,
                    env,
                  ),
                  properties: {
                    category: 'LEG_CATEGORY',
                  },
                  primary_key: 'LEG_PIN',
                },
                {
                  id: 'state_forest_plantation_distribution',
                  layerid: env.stateForestPlantationDistributionLayer,
                  kmiservice: getLayerUrl(
                    env.stateForestPlantationDistributionLayer,
                    env,
                  ),
                  properties: {
                    category: 'FBR_FIRE_REPORT_CLASSIFICATION',
                  },
                },
                {
                  id: 'dept_interest_lands_and_waters',
                  layerid: env.deptInterestLandsAndWatersLayer,
                  kmiservice: getLayerUrl(
                    env.deptInterestLandsAndWatersLayer,
                    env,
                  ),
                  properties: {
                    category: 'LOI_CATEGORY',
                  },
                  primary_key: 'LOI_PIN',
                },
                {
                  id: 'other_tenures',
                  layerid: env.otherTenuresLayer,
                  kmiservice: getLayerUrl(env.otherTenuresLayer, env),
                  properties: {
                    category: 'BRC_FMS_Legend',
                  },
                },
                {
                  id: 'sa_nt_burntarea',
                  layerid: env.saNtStatePolygonsBurntAreaLayer,
                  kmiservice: getLayerUrl(
                    env.saNtStatePolygonsBurntAreaLayer,
                    env,
                  ),
                  properties: {
                    category: 'Name',
                  },
                },
              ];
              $.ajax({
                url: '/api/bfrs_calculation_queue',
                dataType: 'json',
                data: {
                  bfrs: feat.get('fire_number'),
                  tasks: JSON.stringify(vm.featureTasks(vm.target_feature)),
                  features: geojson.writeFeatures([feat]),
                  options: JSON.stringify({
                    area: {
                      action: 'getArea',
                      layer_overlap: false,
                      merge_result: true,
                      unit: 'ha',
                      layers,
                    },
                  }),
                },
                method: 'POST',
                success () {
                  const feature = vm.featurelist.find(
                    (f) => f.get('fire_number') === feat.get('fire_number'),
                  );
                  if (feature) {
                    feature.set('original_status', feature.get('status'));
                    feature.set('status', 'in_queue');
                    const importTask = tasks.find(
                      (task) => task.taskId === 'import',
                    );
                    if (importTask) {
                      importTask.setStatus(FeatureTask.SUCCEED);
                    }
                    vm.showProgress(feature);
                  } else {
                    console.error('Feature not found');
                  }
                },
                error (xhr, status, message) {
                  alert(
                    (FeatureTask.FAILED,
                    `${xhr.status  } : ${  xhr.responseText || message}`),
                  );
                  if (xhr.status === 490) {
                    tenureAreaTask.setStatus(
                      FeatureTask.FAILED,
                      vm._getValidationMessage(xhr.responseText || message),
                    );
                  } else {
                    tenureAreaTask.setStatus(
                      FeatureTask.FAILED,
                      `${xhr.status  } : ${  xhr.responseText || message}`,
                    );
                  }
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
                xhrFields: {
                  withCredentials: true,
                },
              });
            }

            if (tenureOriginPointTask) {
              tenureOriginPointTask.setStatus(FeatureTask.RUNNING);
              const tenureLayers = [
                {
                  id: env.stateForestPlantationDistributionLayer,
                  geom_field: 'wkb_geometry',
                  properties: {
                    id: 'ogc_fid',
                    name: 'fbr_fire_r',
                    category: 'fbr_fire_r',
                  },
                  kb: {
                    geom_field: 'SHAPE',
                    properties: {
                      name: 'FBR_FIRE_REPORT_CLASSIFICATION',
                      category: 'FBR_FIRE_REPORT_CLASSIFICATION',
                    },
                  },
                },
                {
                  id: env.legislatedLandsAndWatersLayer,
                  geom_field: 'wkb_geometry',
                  properties: {
                    id: 'ogc_fid',
                    name: 'name',
                    category: 'category',
                  },
                  kb: {
                    geom_field: 'SHAPE',
                    properties: {
                      id: 'LEG_PIN',
                      name: 'LEG_NAME',
                      category: 'LEG_CATEGORY',
                    },
                  },
                },
                {
                  id: env.deptInterestLandsAndWatersLayer,
                  geom_field: 'wkb_geometry',
                  properties: {
                    id: 'ogc_fid',
                    name: 'name',
                    category: 'category',
                  },
                  kb: {
                    geom_field: 'SHAPE',
                    properties: {
                      id: 'LOI_PIN',
                      name: 'LOI_CATEGORY',
                      category: 'LOI_CATEGORY',
                    },
                  },
                },
                {
                  id: env.otherTenuresLayer,
                  geom_field: 'wkb_geometry',
                  properties: {
                    id: 'ogc_fid',
                    name: 'brc_fms_le',
                    category: 'brc_fms_le',
                  },
                  kb: {
                    geom_field: 'SHAPE',
                    properties: {
                      name: 'BRC_FMS_Legend',
                      category: 'BRC_FMS_Legend',
                    },
                  },
                },
                {
                  id: env.saNtStatePolygonsBurntAreaLayer,
                  geom_field: 'wkb_geometry',
                  properties: {
                    id: 'ogc_fid',
                    name: 'name',
                    category: 'name',
                  },
                  kb: {
                    geom_field: 'SHAPE',
                    properties: {
                      name: 'Name',
                      category: 'Name',
                    },
                  },
                },
              ];
              vm.map.getFeature(
                tenureLayers,
                originPoint,
                (feature) => {
                  spatialData['tenure_ignition_point'] = feature;
                  tenureOriginPointTask.setStatus(FeatureTask.SUCCEED);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
                (msg) => {
                  tenureOriginPointTask.setStatus(FeatureTask.FAILED, msg);
                  //alert(tenureOriginPointTask.message)
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
              );
            }

            if (firePositionTask) {
              firePositionTask.setStatus(FeatureTask.RUNNING);
              vm.map.getPosition(
                originPoint,
                (position) => {
                  spatialData['fire_position'] = position;
                  firePositionTask.setStatus(FeatureTask.SUCCEED);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
                (msg) => {
                  firePositionTask.setStatus(FeatureTask.FAILED, msg);
                  //alert(firePositionTask.message)
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
              );
            }
            if (originPointGridTask) {
              originPointGridTask.setStatus(FeatureTask.RUNNING);
              vm.map.getGridData(
                originPoint,
                (gridData) => {
                  spatialData['origin_point_grid'] = gridData;
                  originPointGridTask.setStatus(FeatureTask.SUCCEED);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
                (msg) => {
                  originPointGridTask.setStatus(FeatureTask.FAILED, msg);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
              );
            }

            if (regionTask) {
              const urlPrefix = getLayerUrl(getLayerId(env.regionLayer), env);
              var geomName =
                urlPrefix === env.kbService ? 'SHAPE' : 'wkb_geometry';
              regionTask.setStatus(FeatureTask.RUNNING);
              $.ajax({
                url:
                  `${urlPrefix 
                  }/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${ 
                  getLayerId(env.regionLayer) 
                  }&outputFormat=json&cql_filter=CONTAINS(${ 
                  geomName 
                  },POINT(${ 
                  originPoint[1] 
                  } ${ 
                  originPoint[0] 
                  }))`,
                dataType: 'json',
                success (response) {
                  if (response.totalFeatures === 0) {
                    spatialData['region'] = null;
                  } else {
                    spatialData['region'] =
                      urlPrefix === env.kbService
                        ? response.features[0].properties['DRG_REGION_NAME']
                        : response.features[0].properties['region'];
                  }
                  regionTask.setStatus(FeatureTask.SUCCEED);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
                error (xhr, status, message) {
                  regionTask.setStatus(
                    FeatureTask.FAILED,
                    `${xhr.status  } : ${  xhr.responseText || message}`,
                  );
                  //alert(regionTask.message)
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
                xhrFields: {
                  withCredentials: true,
                },
              });
            }

            if (districtTask) {
              const urlPrefix = getLayerUrl(getLayerId(env.districtLayer), env);
              geomName = urlPrefix === env.kbService ? 'SHAPE' : 'wkb_geometry';
              districtTask.setStatus(FeatureTask.RUNNING);
              $.ajax({
                url:
                  `${urlPrefix 
                  }/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${ 
                  getLayerId(env.districtLayer) 
                  }&outputFormat=json&cql_filter=CONTAINS(${ 
                  geomName 
                  },POINT(${ 
                  originPoint[1] 
                  } ${ 
                  originPoint[0] 
                  }))`,
                dataType: 'json',
                success (response) {
                  if (response.totalFeatures === 0) {
                    spatialData['district'] = null;
                  } else {
                    spatialData['district'] =
                      urlPrefix === env.kbService
                        ? response.features[0].properties['ADMIN_ZONE']
                        : response.features[0].properties['district'];
                  }
                  districtTask.setStatus(FeatureTask.SUCCEED);
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
                error (xhr, status, message) {
                  districtTask.setStatus(
                    FeatureTask.FAILED,
                    `${xhr.status  } : ${  xhr.responseText || message}`,
                  );
                  //alert(districtTask.message)
                  vm._getSpatialDataCallback(
                    feat,
                    caller,
                    callback,
                    failedCallback,
                    spatialData,
                  );
                },
                xhrFields: {
                  withCredentials: true,
                },
              });
            }
          } catch {
            vm._getSpatialDataCallback(
              feat,
              caller,
              callback,
              failedCallback,
              spatialData,
            );
          }

          if (plantationTask && caller !== 'showprogress') {
            plantationTask.setStatus(FeatureTask.RUNNING);
            const pointBuffer = buffer(
              {
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'Point',
                  coordinates: originPoint,
                },
              },
              3,
              'kilometers',
            ).geometry.coordinates[0];
            const plantationLayerId = env.plantationAnnualReportLayer;
            const isKbPlantation =
              getLayerUrl(plantationLayerId, env) === env.kbService;
            const url =
              `${getLayerUrl(plantationLayerId, env) 
              }/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${ 
              plantationLayerId 
              }&outputFormat=json&cql_filter=INTERSECTS(${ 
              isKbPlantation ? 'SHAPE' : 'wkb_geometry' 
              },POLYGON((${ 
              pointBuffer
                .map((p) => {
                  return `${p[1]  } ${  p[0]}`;
                })
                .join('%2C') 
              })))`;
            $.ajax({
              url,
              dataType: 'json',
              success (response) {
                if (response.totalFeatures > 0) {
                  //only send the properties to bfrs
                  spatialData['plantations'] = response.features.map(
                    (o) => {
                      if (isKbPlantation) {
                        return {
                          ogc_fid: null,
                          species: o.properties['Species'],
                          sp_type: o.properties['Map_Symbol'],
                          area_ha: o.properties['AreaHa'],
                          classifica: o.properties['Classifica'],
                        };
                      }
                      return {
                        ogc_fid: o.properties['ogc_fid'],
                        species: o.properties['species'],
                        sp_type: o.properties['sp_type'],
                        area_ha: o.properties['area_ha'],
                        classifica: o.properties['classifica'],
                      };
                    },
                  );
                }
                plantationTask.setStatus(FeatureTask.SUCCEED);
                vm._getSpatialDataCallback(
                  feat,
                  caller,
                  callback,
                  failedCallback,
                  spatialData,
                );
              },
              error (xhr, status, message) {
                plantationTask.setStatus(
                  FeatureTask.FAILED,
                  `${xhr.status  } : ${  xhr.responseText || message}`,
                );
                vm._getSpatialDataCallback(
                  feat,
                  caller,
                  callback,
                  failedCallback,
                  spatialData,
                );
              },
              xhrFields: {
                withCredentials: true,
              },
            });
          }
        };

      try {
        if (
          this.isFireboundaryDrawable(feat) ||
          ((feat.get('modifyType') & 2) !== 2 &&
            feat.get('fire_boundary') &&
            caller !== 'showprogress')
        ) {
          const tasks = vm.featureTasks(vm.target_feature);
          let validateTask = tasks.find((task) => task.taskId === 'validate');
          if (!validateTask) {
            validateTask = vm._taskManager.addTask(
              feat,
              'getSpatialData',
              'validate',
              'Validate bushfire',
              FeatureTask.RUNNING,
            );
          }
          this.validateBushfire(feat, 'getSpatialData', (error) => {
            if (error) {
              validateTask.setStatus(FeatureTask.FAILED, error);
              //alert(error)
              vm._getSpatialDataCallback(
                feat,
                caller,
                callback,
                failedCallback,
                {},
              );
            } else {
              validateTask.setStatus(FeatureTask.SUCCEED);
              vm._getSpatialData(feat, caller, callback, failedCallback);
            }
          });
        } else {
          vm._getSpatialData(feat, caller, callback, failedCallback);
        }
      } catch {
        vm._getSpatialDataCallback(feat, caller, callback, failedCallback, {});
      }
    },
    saveFeature (feat, caller, callback) {
      if (feat.imported_feature) {
        feat = feat.imported_feature;
      }
      caller = caller || 'save';
      if (this.canSave(feat) || caller === 'capturemethod') {
        const vm = this;
        if (caller !== 'showprogress' && caller !== 'capturemethod') {
          vm.target_feature =
            vm.featurelist.find(
              (f) => f.get('fire_number') === feat.get('fire_number'),
            ) ||
            vm.features
              .getArray()
              .find((f) => f.get('fire_number') === feat.get('fire_number')) ||
            feat;
        } else if (!vm.target_feature || !feat.tasks) {
          vm.target_feature =
            vm.featurelist.find(
              (f) => f.get('fire_number') === feat.get('fire_number'),
            ) ||
            vm.features
              .getArray()
              .find((f) => f.get('fire_number') === feat.get('fire_number')) ||
            feat;
        }
        const tasks = vm.featureTasks(vm.target_feature);

        //resetting tasks, if failed
        if (
          caller != 'showprogress' &&
          caller != 'capturemethod' &&
          tasks &&
          tasks.length > 0
        ) {
          for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].status === -1) {
              feat.tasks = [];
              break;
            }
          }
        }

        //initialize feature tasks, if triggered by user
        if (!callback && !vm._taskManager.initTasks(feat)) {
          return;
        }
        let task = tasks.find((task) => task.taskId === 'save');
        if (!task) {
          //'save' task can be missing when this flow was entered via the background
          //processing/capturemethod path (e.g. origin-point-only edits) rather than the
          //user pressing "Save" first. Without it, task.setStatus() below would throw and
          //silently abort the completion chain, leaving the bushfire stuck as "Processing Finalised".
          task = vm._taskManager.addTask(
            feat,
            'save',
            'save',
            'Save spatial data',
            FeatureTask.RUNNING,
          );
        }
        if (
          (!vm.taskDialog || !vm.taskDialog.isActive) &&
          caller !== 'showprogress'
        ) {
          vm.showProgress(feat);
        }
        if (!callback) {
          callback = function (feat, status, msg) {
            if (status === FeatureTask.SUCCEED) {
              vm._taskManager.clearTasks(feat);
              vm.resetFeature(feat, false);
            } else if (
              status === FeatureTask.WARNING ||
              status === FeatureTask.FAILED
            ) {
              msg = vm._taskManager.errorMessages(feat).join('\r\n');
              if (msg) {alert(msg);}
              if (status === FeatureTask.WARNING) {
                vm.resetFeature(feat, false);
              }
            }
          };
        }
        vm.getSpatialData(feat, caller, (spatialData) => {
          if (!spatialData || Object.keys(spatialData).length === 0) {
            return;
          }
          $.ajax({
            url: vm.saveUrl(feat),
            method: 'PATCH',
            data: JSON.stringify(spatialData),
            contentType: 'application/json',
            success (response, stat, xhr) {
              if (xhr.status === 280) {
                //bushfire is invalidated, the new fire_number and id are returned
                if (response.fire_number && response.id) {
                  feat.set('fire_number', response.fire_number);
                  feat.set('id', response.id);
                } else {
                  task.setStatus(
                    FeatureTask.FAILED,
                    'The bushfire report is invalidated ,but the new fire_number and id are not returned.',
                  );
                  callback(feat, FeatureTask.FAILED, task.message);
                }
              }
              if (!vm.isFireboundaryDrawable(feat)) {
                if ((feat.get('modifyType') & 2) === 2) {
                  let originPoint =
                    feat
                      .getGeometry()
                      .getGeometries()
                      .find((g) => {
                        return g instanceof Point;
                      }) || null;
                  if (originPoint) {
                    let checkTask = tasks.find(
                      (task) => task.taskId === 'check_originpoint',
                    );
                    if (!checkTask) {
                      checkTask = vm._taskManager.addTask(
                        feat,
                        'postsave',
                        'check_originpoint',
                        'Check origin within fire shape',
                        FeatureTask.RUNNING,
                      );
                    }
                    originPoint = originPoint.getCoordinates();
                    const layerId = getLayerId(
                      env.bushfireFinalFireBoundaryLatestLayer,
                    );
                    const url = getLayerUrl(layerId, env);

                    $.ajax({
                      url:
                        `${url 
                        }/wfs?service=wfs&version=2.0&request=GetPropertyValue&valueReference=fire_number&typeNames=${ 
                        getLayerId(env.bushfireFinalFireBoundaryLatestLayer) 
                        }&cql_filter=(fire_number='${ 
                        feat.get('fire_number') 
                        }')and (CONTAINS(fire_boundary,POINT(${ 
                        originPoint[1] 
                        } ${ 
                        originPoint[0] 
                        })))`,
                      dataType: 'xml',
                      success (response) {
                        if (
                          !response.firstChild ||
                          !response.firstChild.children ||
                          response.firstChild.children.length === 0
                        ) {
                          checkTask.setStatus(
                            FeatureTask.FAILED,
                            'Point of Origin is not booleanPointInPolygon fire boundary, please fix using the edit bushfire button',
                          );
                          task.setStatus(FeatureTask.WARNING);
                          callback(
                            feat,
                            FeatureTask.WARNING,
                            checkTask.message,
                          );
                        } else {
                          checkTask.setStatus(FeatureTask.SUCCEED);
                          task.setStatus(FeatureTask.SUCCEED);
                          vm.clearQueue(false);
                          callback(feat, FeatureTask.SUCCEED);
                        }
                      },
                      error (xhr, status, message) {
                        checkTask.setStatus(
                          FeatureTask.FAILED,
                          `${xhr.status  } : ${  xhr.responseText || message}`,
                        );
                        task.setStatus(FeatureTask.WARNING);
                        callback(feat, FeatureTask.WARNING, checkTask.message);
                      },
                      xhrFields: {
                        withCredentials: true,
                      },
                    });
                    return;
                  }
                }
              }

              task.setStatus(FeatureTask.SUCCEED);
              vm.clearQueue(false);
              callback(feat, FeatureTask.SUCCEED);
            },
            error (xhr, status, message) {
              task.setStatus(
                FeatureTask.FAILED,
                `${xhr.status  } : ${  xhr.responseText || message}`,
              );
              callback(feat, FeatureTask.FAILED, task.message);
            },
            xhrFields: {
              withCredentials: true,
            },
          });
        });
      }
    },
    newFireNumber (bushfireid, prefix) {
      bushfireid = Math.abs(bushfireid);
      return (
        `${prefix || 'New bushfire' 
        } ${ 
        bushfireid < 10 ? '00' : bushfireid < 100 ? '0' : '' 
        }${bushfireid}`
      );
    },
    newFeature (feat) {
      const vm = this;

      this._bushfireSequence = this._bushfireSequence || 0;
      let featId;
      if (feat && feat.get('id')) {
        if (Math.abs(feat.get('id')) > this._bushfireSequence) {
          this._bushfireSequence = Math.abs(feat.get('id'));
        }
        featId = Math.abs(feat.get('id'));
      } else {
        this._bushfireSequence += 1;
        featId = this._bushfireSequence;
      }
      if (feat) {
        feat.set('status', 'new', true);
        feat.set('tint', 'new', true);
        feat.set('id', featId * -1, true);
        feat.set('originalTint', 'new', true);
        feat.set('toolName', 'Bfrs Origin Point', true);
        feat.set('fillColour', this.tints['new.fillColour'], true);
        feat.set('colour', this.tints['new.colour'], true);
        if (feat.getGeometry()) {
          feat.inViewport = containsCoordinate(
            vm.map.extent,
            vm.originpointCoordinate(feat),
          );
        } else {
          feat.inViewport = false;
        }
      } else {
        feat = new Feature({
          geometry: new GeometryCollection([]),
          status: 'new',
          tint: 'new',
          id: this._bushfireSequence * -1,
          originalTint: 'new',
          toolName: 'Bfrs Origin Point',
          fillColour: this.tints['new.fillColour'],
          colour: this.tints['new.colour'],
        });
        feat.inViewport = true;
      }

      feat.setStyle(this.bushfireStyleFunc);
      feat.set('modifyType', 3, true);
      feat.set('fire_number', this.newFireNumber(featId), true);
      feat.set('name', this.newFireNumber(featId, 'New bushfire report'), true);
      feat.set('report_status', 99998, true);
      if (!feat.get('created')) {
        feat.set('created', new Date().toISOString(), true);
      }
      feat.set(
        'fire_detected_or_created',
        feat.get('fire_detected_date') || feat.get('created'),
        true,
      );
      feat.icon = dashedOriginSvg;

      vm._insertNewFeature =
        vm._insertNewFeature ||
        function (features, feat) {
          let insertIndex = null;
          $.each(
            Array.isArray(features) ? features : features.getArray(),
            (index, f) => {
              if (vm.featureOrder(feat, f) === -1) {
                insertIndex = index;
                return false;
              }
            },
          );
          if (insertIndex != null) {
            if (Array.isArray(features)) {
              features.splice(insertIndex, 0, feat);
            } else {
              features.insertAt(insertIndex, feat);
            }
          } else {
            features.push(feat);
          }
        };

      vm._insertNewFeature(this.features, feat);
      //add to the feature list and map
      vm._insertNewFeature(this.featureCollection, feat);
      if (vm.clippedFeatures.length > 0) {
        vm._insertNewFeature(this.clippedFeatures, feat);
      }
      return feat;
    },
    createFeature (feat, caller) {
      caller = caller || 'create';
      const vm = this;
      vm.target_feature = feat;

      function handleSpatialData(spatialData, task) {
        feat.set('modifyType', 0, true);
        if (!feat.get('sss_id')) {
          feat.set(
            'sss_id',
            hash(
              `${vm.whoami['email'] 
                }-${ 
                Date.now() 
                }-${ 
                feat
                  .getGeometry()
                  .getGeometriesArray()[0]
                  .getCoordinates()
                  .join(',')}`,
            ),
            true,
          );
        }
        spatialData['sss_id'] = feat.get('sss_id');
        $('#sss_create').val(JSON.stringify(spatialData));
        submitForm('bushfire_create');
        task.setStatus(FeatureTask.SUCCEED);
        if (vm.taskDialog) {
          vm.taskDialog.close();
        }
        vm._taskManager.clearTasks(feat);
        vm.clearQueue(false);
      }

      function handleError(task) {
        task.setStatus(FeatureTask.FAILED, '');
        const msg = vm._taskManager.errorMessages(feat).join('\r\n');
        if (msg) {alert(msg);}
      }

      if (caller === 'showprogress') {
        const tasks = vm.featureTasks(feat);
        var task = tasks.find((task) => task.taskId === 'create');
        this.getSpatialData(
          feat,
          'showprogress',
          (spatialData) => {
            handleSpatialData(spatialData, task);
          },
          () => {
            handleError(task);
          },
        );
      } else {
        if (this.canCreate(feat)) {
          if (!vm._taskManager.initTasks(feat)) {
            return;
          }
          task = vm._taskManager.addTask(
            feat,
            'create',
            'create',
            'Open bushfire report form',
            FeatureTask.RUNNING,
          );
          vm.showProgress(feat, 'create');
          this.getSpatialData(
            feat,
            'create',
            (spatialData) => {
              handleSpatialData(spatialData, task);
            },
            () => {
              handleError(task);
            },
          );
        }
      }
    },
    deleteFeature (feat) {
      const vm = this;
      if (this.canDelete(feat)) {
        vm._deleteFeature =
          vm._deleteFeature ||
          function (feat) {
            //console.log("Delete feature " + feat.get('label'))
            vm.selectedFeatures.remove(feat);
            //remove feature from list and map
            const index = vm.clippedFeatures.findIndex((f) => {
              return f === feat;
            });
            if (index >= 0) {vm.clippedFeatures.splice(index, 1);}
            vm.featureCollection.remove(feat);
            vm.features.remove(feat);
            vm.revision += 1;
          };
        if (feat.get('status') === 'new') {
          vm._deleteFeature(feat);
        } else if (
          window.confirm(
            `The bushfire (${ 
              feat.get('label') 
              } will be deleted. Are you sure?`,
          )
        ) {
          $.ajax({
            url: vm.deleteUrl(feat),
            success () {
              vm._deleteFeature(feat);
            },
            error (xhr, status, message) {
              alert(`${xhr.status  } : ${  xhr.responseText || message}`);
            },
            xhrFields: {
              withCredentials: true,
            },
          });
        }
      }
    },
    resetFeature (feat, manually, callback) {
      const vm = this;
      manually = manually === undefined ? true : manually;
      let filter = `fire_number='${  feat.get('fire_number')  }'`;
      if (this.bushfireLayer.cql_filter) {
        filter = `${filter  } and ${  this.bushfireLayer.cql_filter}`;
      }
      this.bushfireMapLayer
        .getSource()
        .retrieveFeatures(filter, (features) => {
          console.log('BFRS retrieveFeatures');
          console.log(features);
          if (
            feat.get('status') === 'in_queue' &&
            feat.get('original_status') === 'new'
          ) {
            vm.target_feature = feat;
            var clearQueue = vm.clearQueue(true);
            if (!clearQueue) {
              return;
            }
          }
          if (features && features.length) {
            vm.initBushfire(features[0]);
            features[0].inViewport = containsCoordinate(
              vm.map.extent,
              vm.originpointCoordinate(features[0]),
            );
            if (feat.get('status') === 'in_queue') {
              vm.target_feature = feat;
              clearQueue = vm.clearQueue(true);
              if (!clearQueue) {
                return;
              }
            }
            if (vm.taskDialog) {
              vm.taskDialog.close();
            }
            if (feat.selectedIndex !== undefined) {
              if (
                vm.annotations.getSelectedGeometry(
                  features[0],
                  feat.selectedIndex,
                )
              ) {
                features[0].selectedIndex = feat.selectedIndex;
              } else {
                vm.selectDefaultGeometry(features[0]);
              }
            }

            var index = vm.features.getArray().findIndex((f) => {
              return f.get('fire_number') === feat.get('fire_number');
            });
            if (index >= 0) {
              if (
                !manually &&
                vm.features.item(index).tasks &&
                vm.features.item(index).tasks.length > 0
              ) {
                features[0].tasks = vm.features.item(index).tasks;
              }
              vm.features.setAt(index, features[0]);
            }

            //features in layer's source is synchronized with featureCollection
            index = vm.featureCollection.getArray().findIndex((f) => {
              return f.get('fire_number') === feat.get('fire_number');
            });
            if (index >= 0) {
              vm.featureCollection.setAt(index, features[0]);
              vm.revision += 1;
            }

            index = vm.clippedFeatures.findIndex((f) => {
              return f.get('fire_number') === feat.get('fire_number');
            });
            if (index >= 0) {
              vm.clippedFeatures[index] = features[0];
              vm.revision += 1;
            }

            index = vm.selectedFeatures.getArray().findIndex((f) => {
              return f.get('fire_number') === feat.get('fire_number');
            });
            if (index >= 0) {
              vm.selectedFeatures.setAt(index, features[0]);
            }

            if (callback) {
              callback(features[0]);
            }
            vm._checkPermission(features);
          } else {
            //feature does not exist or is invalid, remove it from bushfire list
            vm.selectedFeatures.remove(feat);
            vm.featureCollection.remove(feat);
            index = vm.clippedFeatures.findIndex((f) => {
              return f === feat;
            });
            if (index >= 0) {vm.clippedFeatures.splice(index, 1);}
            vm.features.remove(feat);

            vm.revision += 1;
            if (callback) {
              callback(null);
            }
          }
          vm.refreshFinalFireboundaryLayer();
        });
    },
    adjustHeight () {
      if (this.activeMenu === 'bfrs') {
        //$("#bfrs-list").height(this.screenHeight - this.leftPanelHeadHeight - 16 - 16 - 4 - 5 - $("#bfrs-list-controller-container").height() - this.hintsHeight)
        $('#bfrs-list').height(
          this.screenHeight -
            this.leftPanelHeadHeight -
            41 -
            $('#bfrs-list-controller-container').height() -
            this.hintsHeight,
        );
      }
    },
    //modifyType(bit value):
    //    first bit:  origin point modified;
    //    second bit: fire boundary modified.
    //    -1: feature is drawed ,can't figure out which part of spatial data was modified
    postModified (bushfires, modifyType) {
      const vm = this;
      this._bushfirePostModified =
        this._bushfirePostModified ||
        function (bushfire, modifyType) {
          if (
            bushfire.get('tint') !== 'modified' &&
            (bushfire.get('status') !== 'new' || bushfire.get('sss_id'))
          ) {
            bushfire.set('tint', 'modified', true);
            bushfire.set(
              'fillColour',
              vm.tints[`${bushfire.get('tint')  }.fillColour`],
            );
            bushfire.set('colour', vm.tints[`${bushfire.get('tint')  }.colour`]);
          }
          if (modifyType === -1) {
            if (vm.isFireboundaryDrawable(bushfire)) {
              //both fireboundary and point can be changed, don't which part of spatial data was changed,
              modifyType = 3;
            } else {
              //only point can be changed.
              modifyType = 1;
            }
          }
          bushfire.set(
            'modifyType',
            (bushfire.get('modifyType') || 0) | modifyType,
            true,
          );
        };
      if (Array.isArray(bushfires)) {
        $.each(bushfires, (index, bushfire) => {
          vm._bushfirePostModified(bushfire, modifyType);
        });
      } else {
        vm._bushfirePostModified(bushfires, modifyType);
      }
      vm.revision += 1;
    },
    isModified (feat) {
      return feat.get('tint') === 'modified';
    },
    toggleSelect (f) {
      if (this.isFeatureSelected(f)) {
        this.selectedFeatures.remove(f);
      } else {
        if (
          [
            'Bfrs Origin Point',
            'Bfrs Edit Geometry',
            'Bfrs Fire Boundary',
          ].includes(this.annotations.toname)
        ) {
          //Only one bushfire can be choosed in edit mode
          this.selectedFeatures.clear();
        }
        this.selectedFeatures.push(f);
      }
      //this.zoomToSelected(200)
    },
    toggleViewportOnly () {
      this.viewportOnly = !this.viewportOnly;
      this.export.saveState();
    },
    toggleBushfireLabels () {
      this.bushfireLabels = !this.bushfireLabels;
      this.export.saveState();
    },
    initBushfire (feature) {
      feature.set(
        'status',
        this._reportStatus[feature.get('report_status') || 99999],
        true,
      );

      const geometries = feature.getGeometry() ? [feature.getGeometry()] : [];
      if (feature.get('fire_boundary')) {
        let fireBoundary = feature.get('fire_boundary');
        if (typeof fireBoundary === 'string') {
          try {
            fireBoundary = JSON.parse(fireBoundary);
          } catch {
            fireBoundary = null;
          }
        }
        if (fireBoundary && fireBoundary.coordinates) {
          if (!this.isFireboundaryDrawable(feature)) {
            var fbCoords = fireBoundary.coordinates;

            const geom =
              fireBoundary.type === 'MultiPolygon'
                ? new MultiPolygon(fbCoords)
                : new MultiPolygon([fbCoords]);

            feature.set('fire_boundary', geom.getExtent(), true);
          } else {
            fbCoords = fireBoundary.coordinates;
            geometries.push(
              fireBoundary.type === 'MultiPolygon'
                ? new MultiPolygon(fbCoords)
                : new MultiPolygon([fbCoords]),
            );
            feature.unset('fire_boundary', true);
          }
        } else {
          feature.unset('fire_boundary', true);
        }
      } else {
        feature.unset('fire_boundary', true);
      }
      feature.setGeometry(new GeometryCollection(geometries), true);
      // TODO: Unused
      // var now = moment();
      // var timestamp = moment(feature.get("created"));

      feature.set('toolName', 'Bfrs Origin Point', true);
      if (feature.get('status') == 'merged') {
        feature.set(
          'tint',
          this._reportStatus[feature.get('linked_bushfire_status')],
          true,
        );
      } else {
        feature.set('tint', feature.get('status'), true);
      }
      feature.set('originalTint', feature.get('tint'), true);
      feature.set(
        'fillColour',
        this.tints[`${feature.get('tint')  }.fillColour`],
      );
      feature.set('colour', this.tints[`${feature.get('tint')  }.colour`]);
      feature.setStyle(this.bushfireStyleFunc);
      if (
        feature.get('status') === 'initial' ||
        (feature.get('status') === 'merged' &&
          feature.get('linked_bushfire_status') === 1)
      ) {
        feature.icon = dashedOriginSvg;
      }
    },

    showBushfireLabels () {
      if (
        this.bushfireMapLayer &&
        !this.active.isHidden(this.bushfireMapLayer)
      ) {
        this.bushfireMapLayer.changed();
      }
    },

    featureIconSrc (f) {
      const vm = this;
      //trigger dynamic binding
      return this.map.getBlob(
        f,
        ['icon', 'originalTint'],
        this.tints,
        () => {
          $(`#bushfire-icon-${  f.get('id')}`).attr('src', vm.featureIconSrc(f));
        },
      );
    },

    isFeatureSelected (f) {
      return (
        this.selectedFeatures.getArray().findIndex((o) => {
          return o === f;
        }) >= 0
      );
    },

    downloadList (fmt, downloadType) {
      const vm = this;
      let cqlFilter;
      this.dialog.show({
        messages: 'Downloading bushfires...',
        footer: null,
      });
      let bbox = '';
      let originpointFilter = '';
      let fireboundaryFilter = '';
      if (downloadType === 'listed' || downloadType === 'history') {
        if (
          this.clippedOnly ||
          ((vm._download_cql_filter ||
            (this.search && this.search.trim().length > 0) ||
            (this.viewportOnly &&
              this.extentFeaturesSize !== this.featureSizea)) &&
            (this.viewportOnly ? this.extentFeaturesSize : this.featureSize) <=
              80)
        ) {
          //use fire id as the filter if clipped only is true or has customer filter and the length of file list is less than 80
          const features = this.featureCollection.getArray().filter((f) => {
            if (f.get('status') === 'new') {
              return false;
            }
            if (!vm.showFeature(f)) {
              return false;
            }
            return true;
          });
          cqlFilter =
            `fire_number in ('${ 
            features
              .map((f) => {
                return f.get('fire_number');
              })
              .join("','") 
            }')`;
          originpointFilter = `&cql_filter=${  cqlFilter}`;
          fireboundaryFilter = originpointFilter;
        } else {
          cqlFilter = vm._download_cql_filter || '';
          if (this.search && this.search.trim().length > 0) {
            cqlFilter =
              `${(cqlFilter ? `${cqlFilter  } and ((` : '((') +
              this.fields
                .map((field) => {
                  return (
                    `strToLowerCase(${ 
                    field 
                    }) like '%25${ 
                    vm.search.trim().toLowerCase() 
                    }%25'`
                  );
                })
                .join(') or (') 
              }))`;
          }
          if (cqlFilter.length > 0) {
            if (
              this.viewportOnly &&
              this.extentFeaturesSize !== this.featureSize
            ) {
              bbox = this.map.extent;
              originpointFilter =
                `&cql_filter=${ 
                cqlFilter 
                  } and BBOX(origin_point,${ 
                  bbox[1] 
                  },${ 
                  bbox[0] 
                  },${ 
                  bbox[3] 
                  },${ 
                  bbox[2] 
                  })`;
              fireboundaryFilter =
                `&cql_filter=${ 
                cqlFilter 
                  } and BBOX(fire_boundary,${ 
                  bbox[1] 
                  },${ 
                  bbox[0] 
                  },${ 
                  bbox[3] 
                  },${ 
                  bbox[2] 
                  })`;
              bbox = '';
            } else {
              originpointFilter = `&cql_filter=${  cqlFilter}`;
              fireboundaryFilter = originpointFilter;
            }
          }
        }
        if (
          cqlFilter.length === 0 &&
          this.viewportOnly &&
          this.extentFeaturesSize !== this.featureSize
        ) {
          bbox = this.map.extent;
          bbox =
            `&bbox=${  bbox[1]  },${  bbox[0]  },${  bbox[3]  },${  bbox[2]}`;
        }
      }
      //console.log("originpoint filter = " + originpointFilter)
      //console.log("bbox = " + bbox)
      const bushfirLayerId = getLayerId(
        downloadType === 'listed'
          ? env.bushfireLatestLayer
          : env.bushfirLayerId,
      );
      const fireboundaryLayer = getLayerId(
        downloadType === 'listed'
          ? env.bushfireFireBoundaryLatestLayer
          : env.bushfireFireBoundaryLayer,
      );
      let options;
      if (downloadType === 'history') {
        options = {
          filename:
            `bushfires_${ 
            downloadType 
            }_${ 
            moment().format('YYYY-MM-DD-HHmm')}`,
          srs: 'EPSG:4326',
          layers: [
            {
              layer: 'bushfire_fireboundary',
              ignore_if_empty: true,
              sourcelayers: {
                url:
                  `${env.kmiApiService 
                  }/geoserver/wfs?servicea=wfs&version=2.0&request=GetFeature&typeNames=${ 
                  fireboundaryLayer 
                  }${fireboundaryFilter 
                  }${bbox}`,
                fields: [
                  'fire_number',
                  'name',
                  'district',
                  'financial_year',
                  'fire_detected_date',
                  'cause',
                  'dfes_incident_no',
                  'other_info',
                  { name: 'author', src: 'fireboundary_uploaded_by' },
                  'capt_meth',
                  'capt_desc',
                ],
              },
              geometry_column: { name: 'fire_boundary', type: 'MULTIPOLYGON' },
            },
          ],
        };
      } else {
        options = {
          filename:
            `bushfires_${ 
            downloadType 
            }_${ 
            moment().format('YYYY-MM-DD-HHmm')}`,
          srs: 'EPSG:4326',
          layers: [
            {
              layer: 'initial_bushfire_originpoint',
              ignore_if_empty: true,
              sourcelayers: {
                url:
                  `${env.kmiApiService 
                  }/geoserver/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${ 
                  bushfirLayerId 
                  }${originpointFilter 
                  }${bbox}`,
                where: "report_status='Initial Fire Report'",
              },
              geometry_column: { name: 'origin_point', type: 'POINT' },
            },
            {
              layer: 'final_bushfire_originpoint',
              ignore_if_empty: true,
              sourcelayers: {
                url:
                  `${env.kmiApiService 
                  }/geoserver/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${ 
                  bushfirLayerId 
                  }${originpointFilter 
                  }${bbox}`,
                where: "report_status<>'Initial Fire Report'",
              },
              geometry_column: { name: 'origin_point', type: 'POINT' },
            },
            {
              layer: 'initial_bushfire_fireboundary',
              ignore_if_empty: true,
              sourcelayers: {
                url:
                  `${env.kmiApiService 
                  }/geoserver/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${ 
                  fireboundaryLayer 
                  }${fireboundaryFilter 
                  }${bbox}`,
                where: "report_status='Initial Fire Report'",
              },
              geometry_column: { name: 'fire_boundary', type: 'MULTIPOLYGON' },
            },
            {
              layer: 'final_bushfire_fireboundary',
              ignore_if_empty: true,
              sourcelayers: {
                url:
                  `${env.kmiApiService 
                  }/geoserver/wfs?service=wfs&version=2.0&request=GetFeature&typeNames=${ 
                  fireboundaryLayer 
                  }${fireboundaryFilter 
                  }${bbox}`,
                where: "report_status<>'Initial Fire Report'",
              },
              geometry_column: { name: 'fire_boundary', type: 'MULTIPOLYGON' },
            },
          ],
        };
      }

      if (downloadType === 'listed') {
        let geometries = null;
        let feature = null;
        let id = 0;
        const newBushfiresPoint = [];
        const newBushfiresBoundary = [];
        $.each(this.featureCollection.getArray(), (index, f) => {
          if (vm.showFeature(f) && f.get('status') == 'new') {
            geometries = f.getGeometry().getGeometriesArray();

            feature = vm.map.cloneFeature(f, false, [
              'toolName',
              'tint',
              'originalTint',
              'fillColour',
              'colour',
              'status',
              'label',
              'measurement',
              'fire_boundary',
              'modifyType',
            ]);
            feature.setGeometry(
              geometries.find((g) => {
                return g instanceof Point;
              }) || null,
            );
            feature.setId(++id);
            newBushfiresPoint.push(feature);

            feature = vm.map.cloneFeature(feature, false);
            feature.setGeometry(
              geometries.find((g) => {
                return g instanceof MultiPolygon;
              }) || new MultiPolygon(),
            );
            feature.setId(++id);
            newBushfiresBoundary.push(feature);
          }
        });
        if (newBushfiresPoint.length > 0) {
          options['newBushfiresOriginPoint'] =
            geojson.writeFeatures(newBushfiresPoint);
          options['layers'].push({
            layer: 'new_bushfire_point',
            ignore_if_empty: true,
            sourcelayers: {
              parameter: 'newBushfiresOriginPoint',
              srs: 'EPSG:4326',
            },
            geometry_column: { name: 'origin_point', type: 'POINT' },
          });
        }
        if (newBushfiresBoundary.length > 0) {
          options['newBushfiresFireboundary'] =
            geojson.writeFeatures(newBushfiresBoundary);
          options['layers'].push({
            layer: 'new_bushfire_fireboundary',
            ignore_if_empty: true,
            sourcelayers: {
              parameter: 'newBushfiresFireboundary',
              srs: 'EPSG:4326',
            },
            geometry_column: { name: 'fire_boundary', type: 'MULTIPOLYGON' },
          });
        }
      }
      this.export.downloadVector(fmt, options, (status, msg) => {
        if (status) {
          vm.dialog.close();
        } else {
          vm.dialog.addMessage(msg);
        }
      });
    },

    uploadBushfire (targetFeature) {
      this._uploadBushfireNumber = targetFeature.get('fire_number');
      this._uploadType = 'fireboundary';
      this._uploadTargetOnly = true;
      $('#uploadBushfires').click();
    },

    updateTasks(targetFeature) {
      const tasks = this.featureTasks(targetFeature);
      if (tasks) {
        $.ajax({
          url: '/api/update_tasks.json',
          method: 'GET',
          dataType: 'json',
          data: {
            bfrs: targetFeature.get('fire_number'),
            tasks: JSON.stringify(tasks),
          },
          success: () => {},
          error (xhr, status, message) {
            alert(`${xhr.status  } : ${  xhr.responseText || message}`);
          },
        });
      }
    },

    updateBfrsUploadProgress() {
      const vm = this;
      if (vm.target_feature) {
        if (
          vm.taskDialog &&
          vm.taskDialog.isActive &&
          vm.target_feature.get('status') === 'in_queue'
        ) {
          vm.showProgress(vm.target_feature, 'updateBfrsUploadProgress');
        }
      }
    },
    closeModal() {
      this.taskDialog = null;
    },

    showProgress (targetFeature, caller) {
      caller = caller || 'showprogress';
      const vm = this;
      let spatialData = null;

      if (caller !== 'updateBfrsUploadProgress') {
        vm.progressRequestCount = 0;
      }

      if (targetFeature && targetFeature.spatial_data) {
        spatialData = targetFeature.spatial_data;
      }

      const tasks = vm.featureTasks(targetFeature);
      const tenureAreaTask = tasks.find((task) => task.taskId === 'tenure_area');
      if (
        targetFeature.get('status') === 'new' ||
        targetFeature.get('original_status') === 'new'
      ) {
        vm.completeButtonDisabled = true;
      }

      if (!tenureAreaTask) {
        vm.feature_tasks = tasks;
        vm.clearButtonDisabled = true;
        vm.last_uploaded_date = '';
        vm.submitter = '';
        vm.calculation_status = '';
        vm.completeButtonDisabled = true;
        if (!vm.taskDialog.isActive) {
          vm.taskDialog.open();
        }
      } else if (targetFeature.get('status') === 'in_queue') {
        if (vm.progressRequestPending) {return;}
        vm.progressRequestPending = true;
        vm.clearButtonDisabled = false;
        $.ajax({
          url: '/api/spatial_calculation_progress.json',
          method: 'POST',
          dataType: 'json',
          data: {
            bfrs: targetFeature.get('fire_number'),
            tasks: JSON.stringify(vm.featureTasks(targetFeature)),
            spatial_data: JSON.stringify(spatialData),
          },
          success: (response) => {
            vm.progressRequestPending = false;
            const output = response['result'];
            const status = response['status'];
            const impFeature = response['feature'];
            const spatialData = response['spatial_data'];
            let retryForSpatialData = false;

            vm.target_feature = targetFeature;
            let tasks = vm.featureTasks(targetFeature);
            const tenureAreaTask = tasks.find(
              (task) => task.taskId === 'tenure_area',
            );
            const importTask = tasks.find((task) => task.taskId === 'import');

            if (importTask) {
              importTask.setStatus(FeatureTask.SUCCEED);
            }

            vm.last_uploaded_date = response['last_uploaded_date'];
            vm.submitter = response['submitter'];
            vm.completeButtonDisabled = true;

            if (
              tenureAreaTask &&
              tenureAreaTask.status === 3 &&
              targetFeature.spatial_data
            ) {
              vm.completeButtonDisabled = false;
            }

            if (status === 'Imported') {
              vm.calculation_status = 'waiting';
            }
            if (status === 'Calculating') {
              vm.calculation_status = 'calculating';
            }
            if (
              caller !== 'updateBfrsUploadProgress' &&
              targetFeature.get('status') === 'in_queue'
            ) {
              if (!vm.taskDialog.isActive) {
                vm.taskDialog.open();
              }
            }
            if (status === 'Calculation Error') {
              vm.calculation_status = 'calculation_error';
              if (response['error']) {
                tenureAreaTask.setStatus(FeatureTask.FAILED, response['error']);
              } else {
                tenureAreaTask.setStatus(FeatureTask.FAILED);
              }

              tasks.forEach((task) => {
                if (task.taskId !== 'tenure_area' && task.status !== 3) {
                  task.setStatus(FeatureTask.FAILED);
                }
              });
            }

            if (status === 'Processing Finalised') {
              vm.calculation_status = 'calculation_completed';
              if ([1, 2, 3].includes(tenureAreaTask.status)) {
                let parsedSpatialData;
                try {
                  parsedSpatialData =
                    typeof spatialData === 'string'
                      ? JSON.parse(spatialData)
                      : spatialData;
                } catch {
                  parsedSpatialData = null;
                }

                if (
                  !parsedSpatialData ||
                  Object.keys(parsedSpatialData).length === 0
                ) {
                  vm.completeButtonDisabled = true;
                  retryForSpatialData = true;
                } else {
                  vm.target_feature.spatial_data = parsedSpatialData;
                  tenureAreaTask.setStatus(FeatureTask.SUCCEED);

                  tasks = vm.featureTasks(targetFeature);
                  let allTasksCompleted = true;
                  tasks.forEach((task) => {
                    if (task.taskId !== 'tenure_area' && task.status === -1) {
                      allTasksCompleted = false;
                    }
                  });

                  if (!targetFeature.imported_feature) {
                    const featureResponse = geojson.readFeatures(impFeature)[0];
                    targetFeature.imported_feature = featureResponse;
                  }

                  const createTask = tasks.find(
                    (task) => task.taskId === 'create',
                  );
                  if (
                    createTask &&
                    targetFeature.imported_feature &&
                    allTasksCompleted
                  ) {
                    vm.completeButtonDisabled = true;
                    targetFeature.imported_feature.tasks = tasks;
                    vm.calculation_result = output;
                    vm.createFeature(targetFeature, 'showprogress');
                  } else if (
                    targetFeature.imported_feature &&
                    allTasksCompleted
                  ) {
                    vm.completeButtonDisabled = false;
                    targetFeature.imported_feature.tasks = tasks;
                    vm.calculation_result = output;
                    vm.saveFeature(
                      targetFeature.imported_feature,
                      'showprogress',
                      () => {},
                    );
                  }
                }
              }
            }

            vm.feature_tasks = vm.featureTasks(vm.target_feature);

            if (tenureAreaTask.status === 2 || retryForSpatialData) {
              const delay = vm.progressRequestCount === 0 ? 500 : 5000;
              setTimeout(vm.updateBfrsUploadProgress, delay);
            }
            setTimeout(() => vm.updateTasks(vm.target_feature), 5000);
            vm.progressRequestCount++;
          },
          error (xhr, status, message) {
            vm.progressRequestPending = false;
            alert(`${xhr.status  } : ${  xhr.responseText || message}`);
            vm.progressRequestCount++;
            setTimeout(vm.updateBfrsUploadProgress, 5000);
          },
          xhrFields: {
            withCredentials: true,
          },
        });
      }
    },

    captureMethods() {
      const vm = this;
      if (
        this.completeButtonDisabled ||
        !this.target_feature ||
        !this.target_feature.spatial_data
      ) {
        this.completeButtonDisabled = true;
        return;
      }
      const selectedFeatures = [];
      let importedFinalFeatures = 0;
      const feat = vm.target_feature;
      const tasks = vm.featureTasks(feat);
      const importTask = tasks.find((task) => task.taskId === 'import');
      const featureImported = function (status, message) {
        if (!importTask) {
          if (status === FeatureTask.SUCCEED) {
            vm.dialog.addSucceedTask();
          } else if (status === FeatureTask.WARNING) {
            vm.dialog.addWarningTask();
          } else if (status === FeatureTask.IGNORED) {
            vm.dialog.addIgnoredTask();
          } else if (status === FeatureTask.MERGED) {
            vm.dialog.addMergedTask();
          } else {
            vm.dialog.addFailedTask();
          }
          if (message) {
            vm.dialog.addMessage(message);
          }
          if (vm.dialog.tasks <= vm.dialog.succeedTasks) {
            setTimeout(() => {
              vm.dialog.close();
            }, 1000);
          }
        } else if (message) {
          alert(message);
        }

        vm.selectedFeatures.clear();
        vm.selectedFeatures.extend(selectedFeatures);
        if (importedFinalFeatures > 0) {
          vm.refreshBushfires();
        }
      };
      this.saveFeature(feat, 'capturemethod', (f, status, msg) => {
        vm.taskDialog.open();
        if (importTask) {
          importTask.setStatus(status);
        }
        if (status === FeatureTask.SUCCEED) {
          vm._taskManager.clearTasks(feat);
        }
        if (status === FeatureTask.SUCCEED || status === FeatureTask.WARNING) {
          importedFinalFeatures += 1;
          selectedFeatures.push(feat);
        }
        if (importTask) {
          msg = vm._taskManager.errorMessages(feat).join('\r\n');
          if (msg) {alert(msg);}
        }
        featureImported(status);
      });
    },
    clearQueue(withConfirm) {
      const vm = this;
      const feat = vm.target_feature;
      let removed = false;
      if (
        (!withConfirm ||
          confirm('Do you want to remove the bush fire from processing?')) &&
        feat.get('status') === 'in_queue'
      ) {
        if (withConfirm) {
          removed = true;
        }
        $.ajax({
          url: '/api/clear_queue',
          dataType: 'json',
          data: {
            bfrs: feat.get('fire_number'),
            status: vm.calculation_status,
            removed,
          },
          method: 'POST',
          success () {
            if (feat) {
              if (vm.taskDialog) {
                vm.taskDialog.close();
              }
              const targetFeature = vm.featurelist.find(
                (f) => f.get('fire_number') === feat.get('fire_number'),
              );
              if (feat.get('original_status')) {
                feat.set('status', feat.get('original_status'));
                targetFeature.set('status', feat.get('original_status'));
                targetFeature.set('tint', feat.get('original_status'));
                delete feat['original_status'];
                if (targetFeature.get('orinal_status')) {
                  delete targetFeature['original_status'];
                }
              }
              if (withConfirm) {
                vm.resetFeature(targetFeature, false);
                targetFeature.tasks = [];
              }
              vm._taskManager.clearTasks(feat);
            } else {
              console.error('Feature not found');
            }
          },
          error (xhr, status, message) {
            alert(`${xhr.status  } : ${  xhr.responseText || message}`);
          },
        });
        if (vm.taskDialog || vm.taskDialog.isActive) {
          vm.taskDialog.close();
        }
        return true;
      }
      return false;
    },

    importList () {
      if (this.$refs.bushfiresfile.files.length === 0) {
        return;
      }
      const file = this.$refs.bushfiresfile.files[0];
      this.$refs.bushfiresfile.value = null;
      const vm = this;
      let targetFeature = null;
      if (this._uploadBushfireNumber) {
        targetFeature = this.features.getArray().find((f) => {
          return f.get('fire_number') === vm._uploadBushfireNumber;
        });
        delete this._uploadBushfireNumber;
        if (!targetFeature) {
          alert(
            `Bushfire (${ 
              this._uploadBushfireNumber 
              }) does not exist in the bushfire list.`,
          );
          return;
        }
      }

      const uploadType = this._uploadType;
      delete this._uploadType;
      const targetOnly = targetFeature && this._uploadTargetOnly ? true : false;
      delete this._uploadTargetOnly;
      let importTask = null;
      if (targetFeature) {
        if (!this._taskManager.initTasks(targetFeature)) {
          return;
        }
        // TODO: Unused
        // var tasks = this.featureTasks(targetFeature);
        this.target_feature = targetFeature;
        importTask = this._taskManager.addTask(
          targetFeature,
          'import',
          'import',
          'Import bushfire fire boundary',
          FeatureTask.RUNNING,
        );
      }
      vm.dialog.show({
        title: 'Importing bushfires...',
        footer: null,
      });
      vm.export.importVector(
        file,
        (features, fileFormat) => {
          try {
            vm.dialog.close();
            if (targetFeature) {
              targetFeature = vm.features.getArray().find((f) => {
                return (
                  f.get('fire_number') === targetFeature.get('fire_number')
                );
              });
              if (!targetFeature) {
                alert(
                  `Bushfire (${ 
                    targetFeature.get('fire_number') 
                    }) does not exist in the bushfire list.`,
                );
                return;
              }
            }

            let importedFinalFeatures = 0;
            let importingFeatures = features.length;
            const selectedFeatures = [];
            if (!importTask && features.length > 0) {
              vm.dialog.show({
                messages: 'Importing bushfires...',
                tasks: features.length,
                footer: null,
              });
            }
            const featureImported = function (status, message) {
              if (!importTask) {
                if (status === FeatureTask.SUCCEED) {
                  vm.dialog.addSucceedTask();
                } else if (status === FeatureTask.WARNING) {
                  vm.dialog.addWarningTask();
                } else if (status === FeatureTask.IGNORED) {
                  vm.dialog.addIgnoredTask();
                } else if (status === FeatureTask.MERGED) {
                  vm.dialog.addMergedTask();
                } else {
                  vm.dialog.addFailedTask();
                }
                if (message) {
                  vm.dialog.addMessage(message);
                }
                if (vm.dialog.tasks <= vm.dialog.succeedTasks) {
                  setTimeout(() => {
                    vm.dialog.close();
                  }, 1000);
                }
              } else if (message) {
                alert(message);
              }

              importingFeatures -= 1;
              if (importingFeatures <= 0) {
                vm.selectedFeatures.clear();
                vm.selectedFeatures.extend(selectedFeatures);
                if (importedFinalFeatures > 0) {
                  vm.refreshBushfires();
                }
              }
            };

            let f = null;
            //initialize the loaded features
            let properties = null;
            // TODO: This was moved out of the else block to make it's scope correct for later usage
            let targetFeatureFound = false;
            if (fileFormat === 'gpx') {
              //gpx file
              if (uploadType === 'originpoint') {
                features.length = 0;
              }
              for (let i = features.length - 1; i >= 0; i--) {
                const feature = features[i];
                if (targetFeature) {
                  feature.set(
                    'fire_number',
                    targetFeature.get('fire_number'),
                    true,
                  );
                  feature.set('id', targetFeature.get('id'), true);
                }
                if (uploadType === 'originpoint') {
                  features.splice(i, 1);
                  featureImported(FeatureTask.IGNORED);
                  continue;
                }
                if (feature.getGeometry() instanceof Point) {
                  //feature.set('toolName','Spot Fire')
                  featureImported(FeatureTask.IGNORED);
                  features.splice(i, 1);
                } else if (feature.getGeometry() instanceof LineString) {
                  var coordinates = feature.getGeometry().getCoordinates();
                  coordinates.push(coordinates[0]);
                  feature.setGeometry(new Polygon([coordinates]));
                } else if (feature.getGeometry() instanceof MultiLineString) {
                  const geom = feature.getGeometry();
                  coordinates = null;
                  var mp = new MultiPolygon();
                  $.each(geom.getLineStrings(), (index, linestring) => {
                    coordinates = linestring.getCoordinates();
                    if (
                      coordinates.at(-1)[0] !==
                        coordinates[0][0] ||
                      coordinates.at(-1)[1] !==
                        coordinates[0][1]
                    ) {
                      coordinates.push(coordinates[0]);
                    }
                    mp.appendPolygon(new Polygon([coordinates]));
                  });
                  feature.setGeometry(mp);
                } else {
                  featureImported(FeatureTask.IGNORED);
                  features.splice(i, 1);
                }
              }
            } else {
              //geo json file
              //try to figure out the property name of 'fire_number','capt_meth' and 'capt_desc' in imported files
              let property = null;
              properties = ['fire_number', 'capt_meth', 'capt_desc']; //list the properties, you want to find, from the longest property to shortest property
              let propertyLen = null; //
              $.each(properties, (index, prop) => {
                property = null;
                if (propertyLen === null) {
                  for (let i = prop.length; i >= 8; i--) {
                    const name = prop.substring(0, i);
                    for (let j = 0; j < features.length; j++) {
                      if (features[j].get(name) !== undefined) {
                        property = name;
                        break;
                      }
                    }
                    if (property) {
                      break;
                    }
                  }
                  if (property !== null) {
                    //found property from one feature, because properties are listed from longest to shortest,
                    //set the length of this property as the max property len to avoid to seach the property name in features for each property
                    propertyLen = property.length;
                  }
                } else if (prop.length <= propertyLen) {
                  //property name is not changed
                  return;
                } else {
                  //property name is changed.
                  property = prop.substring(0, propertyLen);
                }
                property = property || prop;
                if (property !== prop) {
                  //for some reason, the name of property is changed', change the name of property to prop we wanted
                  //for example, in shape file, the name of fire_number property is 'fire_numbe' because of the property length limit
                  for (let j = 0; j < features.length; j++) {
                    if (features[j].get(property) !== undefined) {
                      features[j].set(prop, features[j].get(property), true);
                      features[j].unset(property);
                    }
                  }
                }
              });
              for (let i = features.length - 1; i >= 0; i--) {
                const feature = features[i];
                if (
                  targetFeature &&
                  (feature.get('fire_number') === undefined ||
                    feature.get('fire_number') === null)
                ) {
                  feature.set(
                    'fire_number',
                    targetFeature.get('fire_number'),
                    true,
                  );
                  feature.set('id', targetFeature.get('id'), true);
                }
                if (
                  targetOnly &&
                  feature.get('fire_number') !==
                    targetFeature.get('fire_number')
                ) {
                  //not target feature, ignore
                  features.splice(i, 1);
                  featureImported(FeatureTask.IGNORED);
                  continue;
                } else if (targetOnly) {
                  targetFeatureFound = true;
                }
                if (feature.getGeometry() instanceof Point) {
                  if (uploadType === 'fireboundary') {
                    featureImported(FeatureTask.IGNORED);
                    features.splice(i, 1);
                  }
                } else if (feature.getGeometry() instanceof Polygon) {
                  if (uploadType === 'originpoint') {
                    featureImported(FeatureTask.IGNORED);
                    features.splice(i, 1);
                  }
                } else if (feature.getGeometry() instanceof MultiPolygon) {
                  if (uploadType === 'originpoint') {
                    featureImported(FeatureTask.IGNORED);
                    features.splice(i, 1);
                  }
                } else if (
                  feature.getGeometry() instanceof GeometryCollection
                ) {
                  //remove the MultiPoint feature
                  features.splice(i, 1);
                  //split the gemoetry collection into mutiple features
                  var geometries = null;
                  geometries = feature.getGeometry().getGeometries();

                  //split MultiPoint to multiple point feature
                  $.each(geometries, (index, geometry) => {
                    f = new Feature({ geometry });
                    features.splice(i, 0, f);
                    i += 1;
                  });
                  vm.dialog.addTasks(geometries.length - 1);
                } else {
                  featureImported(FeatureTask.IGNORED);
                  features.splice(i, 1);
                }
              }
            }
            if (features && features.length == 0) {
              if (targetFeature) {
                if (targetFeatureFound) {
                  importTask.setStatus(
                    FeatureTask.WARNING,
                    `No suitable spataial data for Bushfire(${ 
                      targetFeature.get('fire_number') 
                      }) in uploaded file.`,
                  );
                } else {
                  importTask.setStatus(
                    FeatureTask.WARNING,
                    `Bushfire(${ 
                      targetFeature.get('fire_number') 
                      }) not found`,
                  );
                }
                vm._taskManager.clearTasks(targetFeature);
              } else {
                alert('No bushfire to import');
              }
            } else {
              //Combine multiple features of bushfire into one feature.
              features.sort((f1, f2) => {
                const id1 = f1.get('fire_number');
                const id2 = f2.get('fire_number');
                if (id1) {
                  if (id2) {
                    return id1 === id2 ? 0 : id1 < id2 ? -1 : 1;
                  } else {
                    return 1;
                  }
                } else if (id2) {
                  return -1;
                } else {
                  return 0;
                }
              });

              const mergeProperties = function (feat1, feat2) {
                $.each(properties, (index, prop) => {
                  if (feat2.get(prop) !== undefined) {
                    feat1.set(prop, feat2.get(prop), true);
                  }
                });
              };

              let feat = null;
              for (let i = features.length - 1; i >= 0; i--) {
                if (
                  feat &&
                  feat.get('fire_number') === features[i].get('fire_number') &&
                  features[i].get('fire_number') !== undefined &&
                  features[i].get('fire_number') !== null
                ) {
                  if (features[i].getGeometry() instanceof Point) {
                    if (feat.getGeometry() instanceof MultiPolygon) {
                      feat.setGeometry(
                        new GeometryCollection([
                          features[i].getGeometry(),
                          feat.getGeometry(),
                        ]),
                      );
                      mergeProperties(feat, features[i]);
                      features.splice(i, 1);
                      featureImported(FeatureTask.MERGED);
                    } else {
                      //already have a point, ignore the point
                      features.splice(i, 1);
                      featureImported(FeatureTask.IGNORED);
                    }
                  } else if (features[i].getGeometry() instanceof Polygon) {
                    if (feat.getGeometry() instanceof MultiPolygon) {
                      feat
                        .getGeometry()
                        .appendPolygon(features[i].getGeometry());
                      mergeProperties(feat, features[i]);
                      features.splice(i, 1);
                    } else if (feat.getGeometry() instanceof Point) {
                      feat.setGeometry(
                        new GeometryCollection([
                          feat.getGeometry(),
                          new MultiPolygon([
                            features[i].getGeometry().getCoordinates(),
                          ]),
                        ]),
                      );
                      mergeProperties(feat, features[i]);
                      features.splice(i, 1);
                    } else if (
                      feat.getGeometry() instanceof GeometryCollection
                    ) {
                      feat
                        .getGeometry()
                        .getGeometriesArray()[1]
                        .appendPolygon(features[i].getGeometry());
                      mergeProperties(feat, features[i]);
                      features.splice(i, 1);
                    }
                    featureImported(FeatureTask.MERGED);
                  } else if (
                    features[i].getGeometry() instanceof MultiPolygon
                  ) {
                    if (feat.getGeometry() instanceof MultiPolygon) {
                      $.each(
                        features[i].getGeometry().getPolygons(),
                        (index, p) => {
                          feat.getGeometry().appendPolygon(p);
                        },
                      );
                      mergeProperties(feat, features[i]);
                      features.splice(i, 1);
                    } else if (feat.getGeometry() instanceof Point) {
                      feat.setGeometry(
                        new GeometryCollection([
                          feat.getGeometry(),
                          features[i].getGeometry(),
                        ]),
                      );
                      mergeProperties(feat, features[i]);
                      features.splice(i, 1);
                    } else if (
                      feat.getGeometry() instanceof GeometryCollection
                    ) {
                      $.each(
                        features[i].getGeometry().getPolygons(),
                        (index, p) => {
                          feat
                            .getGeometry()
                            .getGeometriesArray()[1]
                            .appendPolygon(p);
                        },
                      );
                      mergeProperties(feat, features[i]);
                      features.splice(i, 1);
                    }
                    featureImported(FeatureTask.MERGED);
                  }
                } else {
                  feat = features[i];
                  if (feat.getGeometry() instanceof Polygon) {
                    feat.setGeometry(
                      new MultiPolygon([feat.getGeometry().getCoordinates()]),
                    );
                  }
                }
              }

              //after merged, loaded feature can have geometryCollection,  point or multipolygon
              //update existing bushfires

              const canUpload = function (uploadedFeature, feature) {
                if (feature && !vm.isFireboundaryDrawable(feature)) {
                  return;
                }
                let uploadedFireboundary = null;
                if (
                  uploadedFeature.getGeometry() instanceof GeometryCollection
                ) {
                  uploadedFireboundary = uploadedFeature
                    .getGeometry()
                    .getGeometriesArray()[1];
                } else if (
                  uploadedFeature.getGeometry() instanceof MultiPolygon
                ) {
                  uploadedFireboundary = uploadedFeature.getGeometry();
                }
                if (!uploadedFireboundary) {
                  return;
                }
                uploadedFireboundary = uploadedFireboundary.getCoordinates();
                let points = 0;
                for (
                  let pIndex = 0;
                  pIndex < uploadedFireboundary.length;
                  pIndex++
                ) {
                  for (
                    let rIndex = 0;
                    rIndex < uploadedFireboundary[pIndex].length;
                    rIndex++
                  ) {
                    points += uploadedFireboundary[pIndex][rIndex].length;
                  }
                }
                if (points > 5000) {
                  if (feature) {
                    throw (
                      `The initial bushfire(${ 
                      uploadedFeature.get('fire_number') 
                      }) has more than 5000 vertex points.`
                    );
                  } else {
                    throw 'A uploaded new bushfire has more than 5000 vertex points.';
                  }
                }
              };
              if (!targetFeature) {
                if (vm.search && vm.search.trim().length > 0) {
                  vm.search = '';
                  vm.clippedOnly = false;
                  vm.updateFeatureFilter(3, 0);
                } else if (vm.clippedOnly) {
                  vm.clippedOnly = false;
                  vm.updateFeatureFilter(1, 0);
                }
              }
              //var notFoundBushfires = null
              //var noPermissionBushfires = null
              geometries = null;
              $.each(features, (index, feature) => {
                if (feature.get('fire_number') !== undefined) {
                  //existed bushfire report
                  try {
                    const feat = vm.features.getArray().find((f) => {
                      return (
                        f.get('fire_number') === feature.get('fire_number')
                      );
                    });
                    canUpload(feature, feat);
                    if (feat) {
                      if (!vm.isModifiable(feat)) {
                        featureImported(FeatureTask.IGNORED);
                        return;
                      }
                      geometries = feat.getGeometry().getGeometriesArray();
                      const featurePoint =
                        geometries.find((g) => {
                          return g instanceof Point;
                        }) || null;
                      let featureFireboundary = null;
                      if (vm.isFireboundaryDrawable(feat)) {
                        featureFireboundary =
                          geometries.find((g) => {
                            return g instanceof MultiPolygon;
                          }) || null;
                      } else {
                        featureFireboundary = feat.get('fire_boundary');
                      }
                      let uploadedPoint = null;
                      let uploadedFireboundary = null;
                      if (feature.getGeometry() instanceof Point) {
                        uploadedPoint = feature.getGeometry();
                      } else if (
                        feature.getGeometry() instanceof GeometryCollection
                      ) {
                        uploadedPoint = feature
                          .getGeometry()
                          .getGeometriesArray()[0];
                        uploadedFireboundary = feature
                          .getGeometry()
                          .getGeometriesArray()[1];
                      } else if (
                        feature.getGeometry() instanceof MultiPolygon
                      ) {
                        uploadedFireboundary = feature.getGeometry();
                      }
                      let modifyType = 0;
                      if (
                        uploadedPoint &&
                        !vm.map.isGeometryEqual(
                          uploadedPoint,
                          featurePoint,
                          0.000000005,
                        )
                      ) {
                        modifyType = modifyType | 1;
                      }
                      if (
                        uploadedFireboundary &&
                        (!vm.isFireboundaryDrawable(feat) ||
                          !vm.map.isGeometryEqual(
                            uploadedFireboundary,
                            featureFireboundary,
                            0.000000005,
                          ))
                      ) {
                        modifyType = modifyType | 2;
                      }
                      if (feature.get('crs')) {
                        feat.set('crs', feature.get('crs'));
                      }
                      if (
                        !vm.isFireboundaryDrawable(feat) &&
                        (modifyType & 2) === 2
                      ) {
                        //save to the database directly
                        feature.set('id', feat.get('id'), true);
                        feature.set('status', feat.get('status'), true);
                        feature.set(
                          'report_status',
                          feat.get('report_status'),
                          true,
                        );
                        feature.set(
                          'fire_number',
                          feat.get('fire_number'),
                          true,
                        );
                        feature.set(
                          'modifyType',
                          modifyType | (feat.get('modifyType') || 0),
                          true,
                        );
                        feature.set('tint', 'modified', true);
                        feature.set(
                          'fire_boundary',
                          uploadedFireboundary.getExtent(),
                          true,
                        );
                        feature.set('external_feature', true);
                        // TODO: Unused
                        // let newGeometries = [];
                        if ((modifyType & 1) === 1) {
                          //both fireboundary and origin point are changed
                          feature.setGeometry(
                            new GeometryCollection([
                              uploadedPoint,
                              uploadedFireboundary,
                            ]),
                          );
                        } else if (featurePoint) {
                          //only fire boundary is changed, feature already has a valid origin point
                          feature.setGeometry(
                            new GeometryCollection([
                              featurePoint,
                              uploadedFireboundary,
                            ]),
                          );
                        } else {
                          //only fire boundary is changed, feature does not have a valid origin point
                          feature.setGeometry(
                            new GeometryCollection([uploadedFireboundary]),
                          );
                        }
                        if (
                          !targetFeature &&
                          !vm._taskManager.initTasks(feat)
                        ) {
                          featureImported(FeatureTask.IGNORED);
                          return;
                        }
                        feature.tasks = feat.tasks;
                        var targetFeature = vm.featurelist.find(
                          (f) =>
                            f.get('fire_number') === feat.get('fire_number'),
                        );
                        targetFeature.imported_feature = feature;
                        vm.saveFeature(
                          feature,
                          targetFeature ? 'import' : 'batchimport',
                          (f, status, msg) => {
                            if (importTask) {
                              importTask.setStatus(status);
                            }
                            if (status === FeatureTask.SUCCEED) {
                              vm._taskManager.clearTasks(feat);
                            }
                            if (
                              status === FeatureTask.SUCCEED ||
                              status === FeatureTask.WARNING
                            ) {
                              importedFinalFeatures += 1;
                              selectedFeatures.push(feat);
                            }
                            if (importTask) {
                              msg = vm._taskManager
                                .errorMessages(feat)
                                .join('\r\n');
                              if (msg) {alert(msg);}
                            }
                            featureImported(status);
                          },
                        );
                      } else {
                        if ((modifyType & 1) === 1) {
                          if (featurePoint) {
                            geometries[0] = uploadedPoint;
                          } else {
                            geometries.splice(0, 0, uploadedPoint);
                          }
                        }
                        if ((modifyType & 2) === 2) {
                          if (featureFireboundary) {
                            geometries[1] = uploadedFireboundary;
                          } else {
                            geometries.push(uploadedFireboundary);
                          }
                        }
                        selectedFeatures.push(feat);
                        if (modifyType > 0) {
                          feat.getGeometry().setGeometriesArray(geometries);
                          vm.postModified(feat, modifyType);
                        }
                        if (importTask) {
                          importTask.setStatus(FeatureTask.SUCCEED);
                          vm._taskManager.clearTasks(feat);
                        }
                        featureImported(FeatureTask.SUCCEED);
                      }
                    } else if (
                      feature.get('id') < 0 &&
                      vm.newFireNumber(feature.get('id')) ===
                        feature.get('fire_number') &&
                      vm.isCreatable()
                    ) {
                      if (vm.isCreatable()) {
                        //new feature,
                        if (
                          feature.getGeometry() instanceof Point ||
                          feature.getGeometry() instanceof MultiPolygon
                        ) {
                          feature.setGeometry(
                            new GeometryCollection([feature.getGeometry()]),
                          );
                        }
                        vm.newFeature(feature);
                        //vm.measure.remeasureFeature(feature)
                        selectedFeatures.push(feature);
                        featureImported(FeatureTask.SUCCEED);
                      } else {
                        featureImported(FeatureTask.IGNORED);
                      }
                    } else {
                      //notFoundBushfires = notFoundBushfires || []
                      //notFoundBushfires.push(feature)
                      featureImported(FeatureTask.IGNORED);
                    }
                  } catch (ex) {
                    featureImported(FeatureTask.FAILED, ex.message || ex);
                  }
                }
              });
              //add non existing bushfires
              $.each(features, (index, feature) => {
                if (feature.get('fire_number') === undefined) {
                  if (vm.isCreatable()) {
                    //non existed bushfire report
                    try {
                      canUpload(feature, null);
                      if (
                        feature.getGeometry() instanceof Point ||
                        feature.getGeometry() instanceof MultiPolygon
                      ) {
                        feature.setGeometry(
                          new GeometryCollection([feature.getGeometry()]),
                        );
                      }
                      vm.newFeature(feature);
                      //vm.measure.remeasureFeature(feature)
                      selectedFeatures.push(feature);
                      featureImported(FeatureTask.SUCCEED);
                    } catch (ex) {
                      featureImported(FeatureTask.FAILED, ex.message || ex);
                    }
                  } else {
                    featureImported(FeatureTask.IGNORED);
                  }
                }
              });

              if (
                importTask &&
                vm._taskManager.getTasks(targetFeature).length === 1
              ) {
                importTask.setStatus(FeatureTask.SUCCEED);
                vm._taskManager.clearTasks(targetFeature);
              }
              /*
                if (notFoundBushfires) {
                    alert("Some bushfires are not found." + JSON.stringify(notFoundBushfires.map(function(o) {return {id:o.get('id'),name:o.get('name')}})))
                }
                */
            }
          } catch (ex) {
            if (importTask) {
              importTask.setStatus(FeatureTask.FAILED, ex.message || ex);
            }
            if (targetFeature) {
              vm._taskManager.clearTasks(targetFeature);
            }
            vm.dialog.addMessage(ex.message || ex);
          }
        },
        (ex) => {
          if (ex !== 'Cancelled') {
            alert(ex);
          }
          if (importTask) {
            importTask.setStatus(FeatureTask.FAILED, ex.message || ex);
          }
          if (targetFeature) {
            vm._taskManager.clearTasks(targetFeature);
          }
          if (vm.dialog) {
            setTimeout(() => {
              vm.dialog.close();
            }, 100);
          }
        },
        true,
      );
    },

    resetFilters () {
      this.region = '';
      this.district = '';
      this.dateRange = '70001';
      this.changeDateRange();
      this.statusFilter = 'all_reports';
      this.updateCQLFilter(0);
    },
    refreshBushfires () {
      this.isFeatureListLoading = true;
      this.bushfireMapLayer.getSource().loadSource('query');
      this.refreshFinalFireboundaryLayer();
      if (this.selectedFeatures.getLength() > 0) {
        this.refreshSelectedFinalFireboundaryLayer();
      }
    },
    updateCQLFilter (wait, force, callback) {
      const vm = this;
      if (!vm._updateCQLFilterFunc) {
        vm._updateCQLFilterFunc = function (force, callback) {
          try {
            if (!vm.bushfireMapLayer) {
              vm._updateCQLFilter.call({ wait: 100 }, force, callback);
              return;
            }
            // CQL statement assembling logic
            let filters = [
              vm._statusFilters[vm.statusFilter][0],
              vm.regionFilter(),
              vm.districtFilter(),
              vm.dateFilter(),
            ].filter((f) => {
              return (f || false) && true;
            });
            let cqlFilter = '';
            if (filters.length === 0) {
              cqlFilter = '';
            } else if (filters.length === 1) {
              cqlFilter = filters[0];
            } else {
              cqlFilter = `(${  filters.join(') and (')  })`;
            }
            if (!force && vm.bushfireLayer.cql_filter === cqlFilter) {
              //not changed
              return;
            } else {
              vm.bushfireLayer.cql_filter = cqlFilter;
              filters = [
                vm._statusFilters[vm.statusFilter][1],
                vm.regionFilter(true),
                vm.districtFilter(true),
                vm.dateFilter(),
              ].filter((f) => {
                return (f || false) && true;
              });
              cqlFilter = '';
              if (filters.length === 0) {
                cqlFilter = '';
              } else if (filters.length === 1) {
                cqlFilter = filters[0];
              } else {
                cqlFilter = `(${  filters.join(') and (')  })`;
              }
              vm._download_cql_filter = cqlFilter;
            }
            //clear bushfire filter or change other filter
            vm.isFeatureListLoading = true;
            vm.bushfireMapLayer.getSource().loadSource('query', callback);
          } catch {
            vm.isFeatureListLoading = false;
            //ignore the exception
            //alert(ex)
          }
        };
      }

      if (!vm._updateCQLFilter) {
        vm._updateCQLFilter = debounce((force, callback) => {
          vm._updateCQLFilterFunc(force, callback);
        }, 2000);
      }
      if (wait === 0) {
        vm._updateCQLFilterFunc(force, callback);
      } else if (wait === undefined || wait === null) {
        vm._updateCQLFilter(force, callback);
      } else {
        vm._updateCQLFilter.call({ wait }, force, callback);
      }
    },

    featureOrder (a, b) {
      if (a.get('status') === 'new') {
        if (b.get('status') !== 'new') {
          return -1;
        }
      } else if (b.get('status') === 'new') {
        return 1;
      }
      for (let index = 0; index < this.sortedFields.length; index++) {
        if (
          a.get(this.sortedFields[index][0]) ===
          b.get(this.sortedFields[index][0])
        ) {
          continue;
        } else if (this.sortedFields[index][1]) {
          return a.get(this.sortedFields[index][0]) <
            b.get(this.sortedFields[index][0])
            ? -1
            : 1;
        } else {
          return a.get(this.sortedFields[index][0]) <
            b.get(this.sortedFields[index][0])
            ? 1
            : -1;
        }
      }
      return 1;
    },

    featureFilter (feat) {
      if (feat.get('status') === 'new') {return true;}

      const search = this.search ? this.search.trim().toLowerCase() : '';
      if (
        search &&
        !this.fields.some((key) => {
          return (`${  feat.get(key)}`).toLowerCase().includes(search);
        })
      ) {
        return false;
      }
      return true;
    },

    showFeature (feat) {
      return this.revision && (!this.viewportOnly || feat.inViewport);
    },

    setExtentFeatureSize () {
      let size = 0;
      this.featureCollection.forEach((feat) => {
        if (feat.inViewport) {
          ++size;
        }
      });
      this.extentFeaturesSize = size;
    },

    clipToSelection () {
      if (this.selectedFeatures.getLength() === 0) {
        return;
      }
      this.clippedFeatures.splice(0, this.clippedFeatures.length);
      for (let index = 0; index < this.features.getLength(); index++) {
        if (this.features.item(index).get('status') === 'new') {
          this.clippedFeatures.push(this.features.item(index));
        } else {
          break;
        }
      }
      const vm = this;
      $.each(
        this.selectedFeatures.getArray().sort(this.featureOrder),
        (index, feat) => {
          if (feat.get('status') === 'new') {
            //already added in the first step
            return;
          }
          vm.clippedFeatures.push(feat);
        },
      );
      if (this.clippedOnly) {
        this.updateFeatureFilter(1, 0);
      }
    },

    //filter the loaded features based on report name and fire number
    //called when refresh, input search criteria
    //filterType:
    // 1: clipped bushfire fires
    // 2: search
    updateFeatureFilter (filterType, wait) {
      const vm = this;
      this._filterType =
        (this._filterType === undefined || this._filterType === null
          ? 0
          : this._filterType) | filterType;
      if (!vm._updateFeatureFilter) {
        vm._updateFeatureFilter = debounce(() => {
          if (vm._filterType === 0) {return;}
          //console.log("Filter: " + (((vm._filterType & 2) === 2)?"filterBySearch = true  ":"") + (((vm._filterType & 1) === 1)?"filterBySelected = true":""))
          let list = vm.clippedOnly
            ? vm.clippedFeatures
            : vm.features.getArray();
          if ((vm._filterType & 2) === 2 && vm.hasFeatureFilter) {
            list = list.filter(vm.featureFilter);
          }
          vm.featureCollection.clear();
          vm.featureCollection.extend(list);
          vm._filterType = 0;
          vm.setExtentFeatureSize();
          if (vm.selectedFeatures.getLength() > 0) {
            if (list.length === 0) {
              vm.selectedFeatures.clear();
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

    updateViewport (wait) {
      const vm = this;
      if (!vm._updateViewport) {
        vm._updateViewport = debounce(() => {
          const viewportExtent = vm.map.extent;
          vm.features.forEach((feat) => {
            feat.inViewport = containsCoordinate(
              viewportExtent,
              vm.originpointCoordinate(feat),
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
        vm._updateViewport.call({ wait });
      }
    },

    scrollToSelected () {
      if (this.selectedFeatures.getLength() === 0) {return;}
      let index = -1;

      for (let i = 0; i < this.featureCollection.getLength(); i++) {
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
        const listElement = document.getElementById('bfrs-list');
        if (index < listElement.children.length) {
          listElement.scrollTop +=
            listElement.children[index].getBoundingClientRect().top -
            listElement.getBoundingClientRect().top;
        }
      }
    },

    selectDefaultGeometry (feature) {
      const geometries = feature.getGeometry().getGeometriesArray();
      if (geometries.length > 1) {
        if (geometries[1].getPolygons().length === 0) {
          feature['selectedIndex'] = [0];
        } else {
          feature['selectedIndex'] = [1, 0];
        }
      } else if (geometries.length === 0) {
        delete feature['selectedIndex'];
      } else if (geometries[0] instanceof Point) {
        feature['selectedIndex'] = [0];
      } else if (geometries[0].getPolygons().length === 0) {
        delete feature['selectedIndex'];
      } else {
        feature['selectedIndex'] = [0, 0];
      }
    },

    loadUserProfile () {
      const vm = this;
      vm._bfrsStatus.phaseBegin('load_profile', 20, 'Load profile');
      $.ajax({
        //url: env.bfrsService + "/api/v1/profile/?format=json",
        url: '/api/profile.json',
        method: 'GET',
        dataType: 'json',
        success (response) {
          vm.whoami['bushfire']['profile'] = response;
          vm.profileRevision += 1;
          if (vm.whoami['bushfire']['regions']) {
            vm.region = vm.whoami['bushfire']['profile']['region_id'] || '';
            vm.district = vm.whoami['bushfire']['profile']['district_id'] || '';
            vm._bfrsStatus.phaseBegin(
              'load_bushfires',
              20,
              'Load bushfires',
              false,
              true,
            );
            vm.updateCQLFilter(0);
            vm.bushfireLayer.initialLoad = true;
          }
          vm._bfrsStatus.phaseEnd('load_profile');
        },
        error (xhr, status, message) {
          vm.isFeatureListLoading = false;

          console.warn(
            'Failed to load BFRS profile',
            xhr.status,
            xhr.responseText || message,
          );

          vm._bfrsStatus.phaseFailed(
            'load_profile',
            `Failed to loading user profile data. status = ${ 
              xhr.status 
              } , message = ${ 
              xhr.responseText || message}`,
          );
        },
        xhrFields: {
          withCredentials: true,
        },
      });
    },

    loadCapturemethods (callback, failedCallback) {
      const vm = this;
      if (vm.whoami['bushfire']['capturemethods']) {
        //already loaded
        callback();
        return;
      }
      const selectCaptureMethod = function (ev) {
        $('#userdialog-button-true').prop('disabled', false);
        $("#userdialog input[name='other_capturemethod']").prop(
          'disabled',
          $(ev.target).val() !==
            vm.whoami['bushfire']['othermethod_id'].toString(),
        );
      };
      $.ajax({
        url: `${env.bfrsService  }/api/v1/capturemethod/?format=json`,
        method: 'GET',
        dataType: 'json',
        success (response) {
          vm.whoami['bushfire']['capturemethods'] = response;
          const dialogmessages = [];
          let othermessage = null;
          const headermessage = [
            ['', 1],
            ['Code', 3, { class: 'header' }],
            ['Desc', 8, { class: 'header' }],
          ];
          dialogmessages.push(headermessage);
          $.each(
            vm.whoami['bushfire']['capturemethods'],
            (index, method) => {
              const dialogmessage = [];
              dialogmessage.push([
                method['id'],
                1,
                {
                  type: 'radio',
                  name: 'capturemethod',
                  disabled: false,
                  click: selectCaptureMethod,
                },
              ]);
              if (method['code'] === '999') {
                vm.whoami['bushfire']['other_capturemethod_id'] = method['id'];
                dialogmessage.push(['Other', 3]);
                dialogmessage.push([
                  '',
                  8,
                  { type: 'text', name: 'other_capturemethod', disabled: true },
                ]);
                othermessage = dialogmessage;
              } else {
                dialogmessage.push([method['code'], 3]);
                dialogmessage.push([method['desc'], 8]);
                dialogmessages.push(dialogmessage);
              }
            },
          );
          if (othermessage) {
            dialogmessages.push(othermessage);
            vm.whoami['bushfire']['othermethod_id'] = othermessage[0][0];
          }
          vm.whoami['bushfire']['capturemethod_dialogmessage'] = dialogmessages;
          callback();
        },
        error (xhr, status, message) {
          failedCallback(`${xhr.status  } : ${  xhr.responseText || message}`);
        },
        xhrFields: {
          withCredentials: true,
        },
      });
    },

    loadRegions () {
      const vm = this;
      vm._bfrsStatus.phaseBegin('load_regions', 20, 'Load regions');
      $.ajax({
        //url: env.bfrsService + "/api/v1/region/?format=json",
        url: '/api/brfs-region.json',
        method: 'GET',
        dataType: 'json',
        success (response) {
          vm.whoami['bushfire']['regions'] = response;
          vm.profileRevision += 1;
          if (vm.whoami['bushfire']['profile']) {
            vm.region = vm.whoami['bushfire']['profile']['region_id'] || '';
            vm.district = vm.whoami['bushfire']['profile']['district_id'] || '';
            vm._bfrsStatus.phaseBegin(
              'load_bushfires',
              20,
              'Load bushfires',
              false,
              true,
            );
            vm.updateCQLFilter(0);
            vm.bushfireLayer.initialLoad = true;
          }
          vm._bfrsStatus.phaseEnd('load_regions');
        },
        error (xhr, status, message) {
          vm.isFeatureListLoading = false;
          alert(`${xhr.status  } : ${  xhr.responseText || message}`);
          vm._bfrsStatus.phaseFailed(
            'load_regions',
            `Failed to loading regions data. status = ${ 
              xhr.status 
              } , message = ${ 
              xhr.responseText || message}`,
          );
        },
        xhrFields: {
          withCredentials: true,
        },
      });
    },
    loadBfrsStatus (features) {
      const vm = this;
      if (features.getLength() > 0) {
        $.ajax({
          url: '/api/load_bfrs_status.json',
          method: 'GET',
          dataType: 'json',
          success: (response) => {
            if (response.bfrs_list && response.bfrs_list.length > 0) {
              const bfrsList = response.bfrs_list;

              bfrsList.forEach((bfrsItem) => {
                const fireNumber = bfrsItem.bfrs;

                // Check if feature already exists
                const existingFeature = vm.features
                  .getArray()
                  .find((f) => f.get('fire_number') === fireNumber);

                if (fireNumber.startsWith('New bushfire') && !existingFeature) {
                  // Create new feature
                  var importedFeature = geojson.readFeatures(
                    bfrsItem.feature,
                  )[0];

                  if (!importedFeature) {
                    console.log(
                      `No feature found in the imported data for fire number: ${ 
                        fireNumber}`,
                    );
                    return;
                  }
                  importedFeature = vm.newFeature(importedFeature);
                  importedFeature.set('fire_number', fireNumber);
                  importedFeature.set('status', 'in_queue');
                  importedFeature.set('original_status', 'new');

                  var targetFeature = importedFeature;
                  targetFeature.imported_feature = importedFeature;

                  if (bfrsItem.tasks) {
                    var tasks = JSON.parse(bfrsItem.tasks);
                    vm.target_feature.spatial_data = JSON.parse(
                      bfrsItem.spatial_data,
                    );
                    var allTasks = this.featureTasks(targetFeature);
                    if (!allTasks || allTasks.length === 0) {
                      this._taskManager.initTasks(targetFeature);
                    }
                    tasks.forEach((task) => {
                      let progress = null;
                      if (task.status === -1) {
                        progress = FeatureTask.FAILED;
                      } else if (task.status === -2) {
                        progress = FeatureTask.FAIL_CONFIRMED;
                      } else if (task.status === 1) {
                        progress = FeatureTask.WAITING;
                      } else if (task.status === 2) {
                        progress = FeatureTask.RUNNING;
                      } else if (task.status === 3) {
                        progress = FeatureTask.SUCCEED;
                      } else if (task.status === 4) {
                        progress = FeatureTask.WARNING;
                      } else if (task.status === 5) {
                        progress = FeatureTask.IGNORED;
                      } else if (task.status === 6) {
                        progress = FeatureTask.MERGED;
                      }

                      const taskCheck =
                        allTasks &&
                        allTasks.find(
                          (targetTask) => targetTask.taskId === task.taskId,
                        );
                      if (!taskCheck) {
                        const newTask = this._taskManager.addTask(
                          targetFeature,
                          task.scope,
                          task.taskId,
                          task.description,
                          progress,
                        );
                        if (task.status === -1) {
                          newTask.setStatus(FeatureTask.FAILED, task.message);
                        }
                      }
                    });
                  }
                } else if (existingFeature) {
                  // Existing feature
                  importedFeature = geojson.readFeatures(bfrsItem.feature)[0];
                  if (!importedFeature) {
                    console.log(
                      `No feature found in the imported data for fire number: ${ 
                        fireNumber}`,
                    );
                    return;
                  }
                  existingFeature.set(
                    'original_status',
                    importedFeature.get('status'),
                  );
                  existingFeature.set('status', 'in_queue');

                  targetFeature =
                    vm.featurelist.find(
                      (f) => f.get('fire_number') === fireNumber,
                    ) || existingFeature;
                  if (!targetFeature) {
                    return;
                  }
                  targetFeature.imported_feature = importedFeature;

                  if (bfrsItem.tasks) {
                    tasks = JSON.parse(bfrsItem.tasks);
                    vm.target_feature.spatial_data = JSON.parse(
                      bfrsItem.spatial_data,
                    );
                    allTasks = this.featureTasks(targetFeature);
                    if (!allTasks || allTasks.length === 0) {
                      this._taskManager.initTasks(targetFeature);
                    }
                    tasks.forEach((task) => {
                      let progress = null;
                      if (task.status === -1) {
                        progress = FeatureTask.FAILED;
                      } else if (task.status === -2) {
                        progress = FeatureTask.FAIL_CONFIRMED;
                      } else if (task.status === 1) {
                        progress = FeatureTask.WAITING;
                      } else if (task.status === 2) {
                        progress = FeatureTask.RUNNING;
                      } else if (task.status === 3) {
                        progress = FeatureTask.SUCCEED;
                      } else if (task.status === 4) {
                        progress = FeatureTask.WARNING;
                      } else if (task.status === 5) {
                        progress = FeatureTask.IGNORED;
                      } else if (task.status === 6) {
                        progress = FeatureTask.MERGED;
                      }

                      const taskCheck =
                        allTasks &&
                        allTasks.find(
                          (targetTask) => targetTask.taskId === task.taskId,
                        );
                      if (!taskCheck) {
                        const newTask = this._taskManager.addTask(
                          targetFeature,
                          task.scope,
                          task.taskId,
                          task.description,
                          progress,
                        );
                        if (task.status === -1) {
                          newTask.setStatus(FeatureTask.FAILED, task.message);
                        }
                      }
                    });
                  }
                }
              });
            }
          },
          error () {
            console.log('Error in loading Bfrs status');
          },
        });
      }
    },

    setup () {
      const vm = this;
      //restore the selected features
      this.annotations.restoreSelectedFeatures();

      // enable resource bfrs layer, if disabled
      if (!this.bushfireMapLayer) {
        // avoid an initial unfiltered WFS load; query only after the BFRS filter is applied
        this.bushfireLayer.initialLoad = false;
        this.catalogue.onLayerChange(this.bushfireLayer, true);
      } else if (this.active.isHidden(this.bushfireMapLayer)) {
        this.active.toggleHidden(this.bushfireMapLayer);
      }

      this.annotations.selectable.push(this.bushfireMapLayer);
      this.info.hoverable.push(this.bushfireMapLayer);
      this.annotations.setTool();

      //add feature to place an point based on coordinate
      this.search.setSearchPointFunc((searchMethod, coords) => {
        if (!['DMS', 'MGA'].includes(searchMethod)) {
          return false;
        }
        if (
          vm.annotations.tool &&
          vm.annotations.toname === 'Bfrs Edit Geometry'
        ) {
          var feat =
            vm.selectedFeatures.getLength() === 1
              ? vm.selectedFeatures.item(0)
              : null;
          if (!feat) {
            return false;
          }
          if (!vm.isModifiable(feat)) {
            alert(`Can't modify ${  feat.get('status')  } report`);
            return true;
          }

          const hasPoint =
            feat.getGeometry().getGeometriesArray().length > 0 &&
            feat.getGeometry().getGeometriesArray()[0] instanceof Point;

          if (hasPoint) {
            feat.getGeometry().getGeometriesArray()[0] = new Point(coords);
          } else {
            feat
              .getGeometry()
              .getGeometriesArray()
              .splice(0, 0, new Point(coords));
          }
          feat
            .getGeometry()
            .setGeometriesArray(feat.getGeometry().getGeometriesArray());
          vm.postModified(feat, 1);

          feat.getGeometry().changed();

          return true;
        } else if (
          vm.annotations.tool &&
          vm.annotations.toname === 'Bfrs Origin Point'
        ) {
          feat = vm.newFeature();
          feat
            .getGeometry()
            .getGeometriesArray()
            .splice(0, 0, new Point(coords));
          feat
            .getGeometry()
            .setGeometriesArray(feat.getGeometry().getGeometriesArray());
          feat.getGeometry().changed();
          vm.selectedFeatures.clear();
          vm.selectedFeatures.push(feat);
          vm.annotations.setTool('Bfrs Edit Geometry');
          vm.postModified(feat, 1);
          return true;
        }
      });

      this.$nextTick(this.adjustHeight);
    },
    teardown () {
      this.annotations.selectable.splice(0, this.annotations.selectable.length);
    },
  },
};
</script>

<style>
.reportname {
  font-style: italic;
  padding-left: 24px;
  color: #6dd8ef;
  font-size: 14px;
}

.button-group .bfrsbutton {
  padding-left: 5px;
  padding-right: 5px;
  font-size: 0.8rem;
}
.actionicon {
  width: 9px;
  height: 9px;
}
.editicon {
  width: 16px;
  height: 16px;
  margin-top: -3px;
  margin-bottom: -4px;
  margin-left: -2px;
  margin-right: -2px;
}
.task_message {
  font-style: italic;
  font-weight: normal;
  color: red;
  font-size: 12px;
  white-space: pre-wrap;
}
.task_name {
  font-style: normal;
  font-weight: bold;
  font-size: 14px;
}
#bfrsStartDate,
#bfrsEndDate {
  font-size: 13px;
  width: 118px;
  display: inline;
  cursor: pointer;
  padding-left: 4px;
  padding-right: 4px;
}
.alert-container {
  padding: 10px;
  margin-bottom: 20px;
  border: 1px solid #004085;
  border-radius: 6px;
  margin-top: -10px;
  position: relative;
  color: #004085;
}

.blue-alert {
  background-color: #cce5ff;
  border-color: #b8daff;
  color: #004085;
}

.green-alert {
  background-color: #d4edda;
  border-color: #c3e6cb;
  color: #155724;
}
.badge {
  display: inline-block;
  padding: 0.4em 0.8em;
  font-size: 85%;
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
  white-space: nowrap;
  vertical-align: baseline;
  border-radius: 0.5rem;
}
.bg-primary {
  background-color: #2199e8;
  color: white;
}
.bg-warning {
  background-color: #ffc107;
  color: #212529;
}
.bg-danger {
  background-color: #dc3545;
  color: white;
}
.bg-success {
  background-color: #28a745;
  color: white;
}
</style>
