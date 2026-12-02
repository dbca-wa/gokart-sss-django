<template>
  <div v-cloak id="systemsetting" class="tabs-panel is-active">
    <div class="row">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="setting-tabs">
          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleGraticule"
                class="switch-input"
                type="checkbox"
                :checked="graticule"
                @change="toggleGraticule"
              />
              <label class="switch-paddle" for="toggleGraticule">
                <span class="show-for-sr">Display graticule</span>
              </label>
            </div>
            <label for="toggleGraticule" class="side-label"
              >Display graticule</label
            >
          </div>

          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleOverviewMap"
                class="switch-input"
                type="checkbox"
                :checked="overviewMap"
                @change="toggleOverviewMap"
              />
              <label class="switch-paddle" for="toggleOverviewMap">
                <span class="show-for-sr">Show overview map</span>
              </label>
            </div>
            <label for="toggleOverviewMap" class="side-label"
              >Show overview map</label
            >
          </div>

          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleHoverInfo"
                class="switch-input"
                type="checkbox"
                :checked="hoverInfo"
                @change="toggleHoverInfo"
              />
              <label class="switch-paddle" for="toggleHoverInfo">
                <span class="show-for-sr">Display hovering feature info</span>
              </label>
            </div>
            <label for="toggleHoverInfo" class="side-label"
              >Display hovering feature info</label
            >
          </div>

          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleRightHandTools"
                class="switch-input"
                type="checkbox"
                :checked="rightHandTools"
                @change="toggleRightHandTools"
              />
              <label class="switch-paddle" for="toggleRightHandTools">
                <span class="show-for-sr">Show right hand tools</span>
              </label>
            </div>
            <label for="toggleRightHandTools" class="side-label"
              >Show right hand tools</label
            >
          </div>

          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleMeasureFeature"
                class="switch-input"
                type="checkbox"
                :checked="measureFeature"
                @change="toggleMeasureFeature"
              />
              <label class="switch-paddle" for="toggleMeasureFeature">
                <span class="show-for-sr">Measure feature</span>
              </label>
            </div>
            <label for="toggleMeasureFeature" class="side-label"
              >Measure feature</label
            >
          </div>

          <div class="tool-slice row collapse">
            <div class="small-4">
              <label class="tool-label">Distance unit:</label>
            </div>
            <div class="small-8">
              <select
                v-model="lengthUnit"
                name="lengthUnit"
                @change="saveState()"
              >
                <option value="nm">Nautical Mile</option>
                <option value="mile">Mile</option>
                <option value="km">Kilometer</option>
              </select>
            </div>
          </div>

          <div class="tool-slice row collapse">
            <div class="small-4">
              <label class="tool-label">Area unit:</label>
            </div>
            <div class="small-8">
              <select v-model="areaUnit" name="areaUnit" @change="saveState()">
                <option value="ha">Hectare</option>
                <option value="km2">km²</option>
              </select>
            </div>
          </div>

          <div class="tool-slice row collapse">
            <div class="columns small-4">
              <label class="tool-label"
                >Undo limit:<br />{{ undoLimitDesc }}</label
              >
            </div>
            <div class="columns small-7">
              <input
                v-model="configuringUndoLimit"
                class="layer-opacity"
                type="range"
                min="0"
                max="1000"
                step="10"
                :disabled="!undoEnabled"
              />
            </div>
            <div class="columns small-1">
              <a
                v-if="undoEnabled"
                title="Disable undo feature"
                class="button tiny secondary float-right"
                @click="enableUndo(false)"
                ><i class="fa fa-stop"></i
              ></a>
              <a
                v-if="!undoEnabled"
                title="Enable undo feature"
                class="button tiny secondary float-right"
                @click="enableUndo(true)"
                ><i class="fa fa-play"></i
              ></a>
            </div>
          </div>

          <div class="tool-slice row collapse">
            <hr class="small-12" />
            <div class="small-3">
              <label class="tool-label">Reset:</label>
            </div>
            <div class="small-9">
              <div class="expanded button-group">
                <a
                  id="reset-sss"
                  class="button alert"
                  title="Clear the current drawing and layer selection (saved views will be retained)"
                  @click="reset()"
                  ><i class="fa fa-refresh"></i> Reset SSS</a
                >
              </div>
            </div>

            <div class="small-3"></div>
            <div class="small-9">
              <div class="expanded button-group">
                <a
                  id="reset-settings"
                  class="button alert"
                  title="Reset to system default settings"
                  @click="resetSettings()"
                  ><i class="fa fa-refresh"></i> Reset Settings</a
                >
              </div>
            </div>

            <div class="small-3">
              <label class="tool-label">Tour:</label>
            </div>
            <div class="small-9">
              <div class="expanded button-group">
                <a
                  id="take-tour"
                  class="button"
                  title="Take a tour of the new SSS interface"
                  @click="takeTour()"
                  ><i class="fa fa-book"></i> Take Tour</a
                >
              </div>
            </div>

            <div class="small-3">
              <label class="tool-label">Logout:</label>
            </div>
            <div class="small-9">
              <div class="expanded button-group">
                <a
                  id="take-tour"
                  class="button"
                  title="Logout"
                  @click="logout()"
                  ><i class="fa fa-sign-out"></i> {{ whoami.email }}</a
                >
              </div>
            </div>
          </div>

          <div class="about-pane row collapse about-pane">
            <hr class="small-12" />
            <div class="small-12">
              <p>
                <b>DISCLAIMER:</b> The Department of Parks and Wildlife does not
                guarantee that this map is without flaw of any kind and
                disclaims all liability for any error, or loss or other
                consequence which may arise from relying on any information
                depicted. Apart from any use permitted under the Copyright Act,
                no part of this map may be reproduced by any process without the
                written permission of the authors. Crown copyright reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <img :src="aboutSvg" class="right-bottom-icon" data-open="aboutModal" />

    <div id="aboutModal" class="reveal" data-reveal>
      <div class="about-pane row collapse about-pane">
        <h5 class="small-12">{{ appInfo.description }}</h5>
        <div class="small-4">Version:</div>
        <span class="small-8">{{ appInfo.version }}</span>
        <div class="small-4">Branch:</div>
        <span class="small-8">{{ appInfo.repositoryBranch }}</span>
        <div class="small-4">Last commit:</div>
        <span class="small-8">{{ appInfo.lastCommit }}</span>
        <div class="small-4">Commit date:</div>
        <span class="small-8">{{ appInfo.commitDate }}</span>
        <div class="small-12">
          <p>
            <br />© 2016 Government of Western Australia<br />Licensed under the
            <a href="http://www.apache.org/licenses/LICENSE-2.0"
              >Apache License, Version 2.0</a
            >
            (the "License"). Unless required by applicable law or agreed to in
            writing, software distributed under the License is distributed on an
            "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either
            express or implied. See the License for the specific language
            governing permissions and limitations under the License.
          </p>
        </div>
      </div>
      <button
        class="close-button"
        data-close
        aria-label="Close Accessible Modal"
        type="button"
      >
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
  </div>
</template>

<script>
import { debounce } from 'lodash-es';

import { assetUrl } from '@/utils/assets';

const aboutSvg = assetUrl('../../assets/images/about.svg', import.meta.url);

import appInfo from '@/config/appInfo';

import { useLayout } from '@/composables/useLayout';

import { useTour } from '@/composables/useTour';

import { useLoadingStore } from '@/stores/loading';
import { useSettingsStore } from '@/stores/settings';
import { useStateStore } from '@/stores/state';
import { useMapStore } from '@/stores/map';
import { useUserStore } from '@/stores/user';
import { useInfoStore } from '@/stores/info';
import { useMeasureStore } from '@/stores/measure';
import { useExportStore } from '@/stores/export';
import { useAnnotationsStore } from '@/stores/annotations';
import { useSystemSettingStore } from '@/stores/systemSetting';

export default {
  data: function () {
    return {
      aboutSvg,
      settingStatus: null,
      configuredUndoLimit: 0,
    };
  },
  computed: {
    appInfo() {
      return appInfo;
    },
    loading() {
      return useLoadingStore();
    },
    whoami() {
      return useUserStore().whoami;
    },
    profile: function () {
      return this.whoami ? this.whoami['bushfire']['profile'] : null;
    },
    measure: function () {
      return useMeasureStore().component;
    },
    info: function () {
      return useInfoStore().component;
    },
    annotations: function () {
      return useAnnotationsStore().component;
    },
    export: function () {
      return useExportStore().component;
    },
    drawinglogs: function () {
      return this.annotations?.drawinglogs;
    },
    mapReady() {
      return useMapStore().ready;
    },
    map: function () {
      return useMapStore().component;
    },
    settings() {
      return useSettingsStore();
    },
    state() {
      return useStateStore();
    },
    undoLimit() {
      return this.settings?.undoLimit;
    },
    lengthUnit() {
      return this.settings?.lengthUnit;
    },
    areaUnit() {
      return this.settings?.areaUnit;
    },
    rightHandTools() {
      return this.settings?.rightHandTools;
    },
    measureFeature() {
      return this.settings?.measureFeature;
    },
    overviewMap() {
      return this.settings?.overviewMap;
    },
    graticule() {
      return this.settings?.graticule;
    },
    showHints() {
      return this.state?.showHints;
    },
    undoLimitDesc: function () {
      return (
        (this.configuredUndoLimit < 0
          ? 'Off'
          : this.configuredUndoLimit === 0
            ? 'Unlimited'
            : this.configuredUndoLimit) +
        '/' +
        (this.undoLimit < 0
          ? 'Off'
          : this.undoLimit === 0
            ? 'Unlimited'
            : this.undoLimit)
      );
    },
    configuringUndoLimit: {
      get: function () {
        return this.configuredUndoLimit;
      },
      set: function (val) {
        var vm = this;
        if (val < 0) {
          val = -1;
        }
        this.configuredUndoLimit = val;
        this._changeUndoLimit =
          vm._changeUndoLimit ||
          debounce(function () {
            vm.drawinglogs.size = this.configuredUndoLimit;
          }, 5000);
        this._changeUndoLimit();
      },
    },
    undoEnabled: function () {
      return this.configuredUndoLimit >= 0;
    },
    hoverInfoSwitchable: function () {
      return this.annotations.tool && this.annotations.tool.name === 'Pan';
    },
    hoverInfo: function () {
      return this.map ? this.info.enabled : false;
    },
  },
  watch: {
    mapReady: {
      immediate: true,
      handler(ready) {
        if (ready && !this._trackingInitialized) {
          this.initialiseMapElements();
        }
      },
    },
    rightHandTools: function (newValue) {
      this.showRightHandTools(newValue);
    },
    overviewMap: function (newValue) {
      this.showOverviewMap(newValue);
    },
    showHints: function () {
      const { setHintsHeight } = useLayout();

      this.$nextTick(function () {
        setHintsHeight();
      });
    },
  },
  mounted() {
    this.settingStatus = this.loading.register(
      'setting',
      'SystemSetting Component',
    );
    this.configuredUndoLimit = this.undoLimit;

    this.settingStatus.phaseBegin(
      'gk-postinit',
      80,
      "Listen 'gk-postinit' event",
      true,
      true,
    );
    useSystemSettingStore().setComponent(this);
  },
  methods: {
    takeTour() {
      useTour().takeTour();
    },
    initialiseMapElements() {
      this.settingStatus.phaseEnd('gk-postinit');
      this.settingStatus.phaseBegin(
        'initialize',
        20,
        'Initialize',
        true,
        false,
      );
      this.showOverviewMap(this.overviewMap);
      this.showRightHandTools(this.rightHandTools);

      this.settingStatus.phaseEnd('gk-postinit');

      this.settingStatus.phaseEnd('initialize');
    },
    logout: function () {
      document.location = '/logout';
    },
    setup: function () {
      this.annotations.setTool();
    },
    saveState: function (wait) {
      var vm = this;
      wait = wait || 1;
      this._saveState =
        this._saveState ||
        debounce(function () {
          vm.export.saveState();
        }, wait);

      this._saveState.call({ wait: wait });
    },
    enableUndo: function (enable) {
      if (enable) {
        this.configuringUndoLimit = this.undoLimit < 0 ? 0 : this.undoLimit;
      } else {
        this.configuringUndoLimit = -1;
      }
    },
    toggleRightHandTools: function (ev) {
      var vm = this;
      vm.rightHandTools = ev.target.checked;
      this.saveState();
    },
    showRightHandTools: function (show) {
      var vm = this;
      $.each(vm.map.mapControls, function (key) {
        if (
          [
            'overviewMap',
            'fullScreen',
            'search',
            'mousePosition',
            'attribution',
          ].indexOf(key) < 0
        ) {
          vm.map.enableControl(key, show);
        }
      });
    },
    toggleGraticule: function (ev) {
      this.graticule = ev.target.checked;
      this.saveState();
    },
    toggleShowHints: function () {
      this.showHints = !this.showHints;
      //this.saveState()
    },
    toggleHoverInfo: function (ev) {
      this.info.hoverInfo = ev.target.checked;
      this.saveState();
    },
    toggleMeasureFeature: function (ev) {
      this.measureFeature = ev.target.checked;
      this.export.saveState();
    },
    toggleOverviewMap: function () {
      this.overviewMap = !this.overviewMap;
      this.export.saveState();
    },
    showOverviewMap: function (show) {
      if (show) {
        this.map.getControl('overviewMap').setCollapsed(false);
      }
      this.map.enableControl('overviewMap', show);
    },
    reset: async function () {
      if (
        window.confirm(
          'This will clear all of your selected layers and drawings. Are you sure?',
        )
      ) {
        this.state.resetState();

        // TODO:
        // Legacy reset wrote only { settings: persistentData.settings }
        // to sssOfflineStore and relied on startup logic to rebuild all
        // other state from defaults.
        //
        // We now reset stateStore and persist via saveState().
        // Verify this produces equivalent behaviour and that no settings
        // or other persistent data are lost during reload.

        await this.export.saveState();

        document.location.reload();
      }
    },
    async resetSettings() {
      if (
        window.confirm(
          'This will clear all customised settings and reset to system default settings. Are you sure?',
        )
      ) {
        this.settings.resetSettings();

        // TODO:
        // Verify legacy behaviour is preserved.
        // Legacy settings were stored inside persistentData.settings,
        // whereas settings now live in a dedicated Pinia store.
        // Confirm saveState() persists the settings store correctly.

        await this.export.saveState();
      }
    },
  },
};
</script>

<style>
.about-pane {
  font-size: 12px;
}
</style>
