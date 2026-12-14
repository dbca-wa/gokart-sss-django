<template>
  <div id="systemsetting" class="tabs-panel is-active">
    <div class="row">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="setting-tabs">
          <!-- Graticule -->
          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleGraticule"
                v-model="settings.displayGraticule"
                class="switch-input"
                type="checkbox"
              />
              <label class="switch-paddle" for="toggleGraticule">
                <span class="show-for-sr">Display graticule</span>
              </label>
            </div>
            <label for="toggleGraticule" class="side-label"
              >Display graticule</label
            >
          </div>

          <!-- Overview Map -->
          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleOverviewMap"
                v-model="settings.showOverviewMap"
                class="switch-input"
                type="checkbox"
              />
              <label class="switch-paddle" for="toggleOverviewMap">
                <span class="show-for-sr">Show overview map</span>
              </label>
            </div>
            <label for="toggleOverviewMap" class="side-label"
              >Show overview map</label
            >
          </div>

          <!-- Hover Info -->
          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleHoverInfo"
                v-model="settings.hoverInfo"
                class="switch-input"
                type="checkbox"
              />
              <label class="switch-paddle" for="toggleHoverInfo">
                <span class="show-for-sr">Display hovering feature info</span>
              </label>
            </div>
            <label for="toggleHoverInfo" class="side-label"
              >Display hovering feature info</label
            >
          </div>

          <!-- Right Hand Tools -->
          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleRightHandTools"
                v-model="settings.showRightHandTools"
                class="switch-input"
                type="checkbox"
              />
              <label class="switch-paddle" for="toggleRightHandTools">
                <span class="show-for-sr">Show right hand tools</span>
              </label>
            </div>
            <label for="toggleRightHandTools" class="side-label"
              >Show right hand tools</label
            >
          </div>

          <!-- Measure Feature -->
          <div class="tool-slice row collapse">
            <div class="switch tiny">
              <input
                id="toggleMeasureFeature"
                v-model="settings.measureFeature"
                class="switch-input"
                type="checkbox"
              />
              <label class="switch-paddle" for="toggleMeasureFeature">
                <span class="show-for-sr">Measure feature</span>
              </label>
            </div>
            <label for="toggleMeasureFeature" class="side-label"
              >Measure feature</label
            >
          </div>

          <!-- Distance Unit (No manual @change needed) -->
          <div class="tool-slice row collapse">
            <div class="small-4">
              <label class="tool-label">Distance unit:</label>
            </div>
            <div class="small-8">
              <select v-model="settings.lengthUnit" name="lengthUnit">
                <option value="nm">Nautical Mile</option>
                <option value="mile">Mile</option>
                <option value="km">Kilometer</option>
              </select>
            </div>
          </div>

          <!-- Area Unit (No manual @change needed) -->
          <div class="tool-slice row collapse">
            <div class="small-4">
              <label class="tool-label">Area unit:</label>
            </div>
            <div class="small-8">
              <select v-model="settings.areaUnit" name="areaUnit">
                <option value="ha">Hectare</option>
                <option value="km2">km²</option>
              </select>
            </div>
          </div>

          <!-- Undo Limit -->
          <div class="tool-slice row collapse">
            <div class="columns small-4">
              <label class="tool-label"
                >Undo limit:<br />{{ undoLimitDesc }}</label
              >
            </div>
            <div class="columns small-7">
              <input
                v-model.number="configuredUndoLimit"
                class="layer-opacity"
                type="range"
                min="0"
                max="1000"
                step="10"
                :disabled="!undoEnabled"
              />
            </div>
            <div class="columns small-1">
              <button
                type="button"
                :title="
                  undoEnabled ? 'Disable undo feature' : 'Enable undo feature'
                "
                class="button tiny secondary float-right"
                @click="enableUndo(!undoEnabled)"
              >
                <i :class="['fa', undoEnabled ? 'fa-stop' : 'fa-play']"></i>
              </button>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="tool-slice row collapse">
            <hr class="small-12" />
            <div class="small-3">
              <label class="tool-label">Reset:</label>
            </div>
            <div class="small-9">
              <div class="expanded button-group">
                <a id="reset-sss" class="button alert" @click="reset">
                  <i class="fa fa-refresh"></i> Reset SSS
                </a>
              </div>
            </div>

            <div class="small-3"></div>
            <div class="small-9">
              <div class="expanded button-group">
                <a
                  id="reset-settings"
                  class="button alert"
                  @click="resetSettings"
                >
                  <i class="fa fa-refresh"></i> Reset Settings
                </a>
              </div>
            </div>

            <div class="small-3">
              <label class="tool-label">Tour:</label>
            </div>
            <div class="small-9">
              <div class="expanded button-group">
                <a class="button" @click="takeTour">
                  <i class="fa fa-book"></i> Take Tour
                </a>
              </div>
            </div>

            <div class="small-3">
              <label class="tool-label">Logout:</label>
            </div>
            <div class="small-9">
              <div class="expanded button-group">
                <a class="button" href="/logout">
                  <i class="fa fa-sign-out"></i> {{ whoami?.email }}
                </a>
              </div>
            </div>
          </div>

          <!-- Disclaimer -->
          <div class="about-pane row collapse">
            <hr class="small-12" />
            <div class="small-12">
              <p>
                <b>DISCLAIMER:</b> The {{ env.departmentName }} does not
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

    <!-- About Modal -->
    <img :src="aboutSvg" class="right-bottom-icon" data-open="aboutModal" />

    <div id="aboutModal" class="reveal" data-reveal>
      <div class="about-pane row collapse">
        <h5 class="small-12">{{ appInfo.description }}</h5>
        <div class="small-4">Version:</div>
        <span class="small-8">{{ appInfo.version }}</span>
        <div class="small-4">Branch:</div>
        <span class="small-8">{{ appInfo.repositoryBranch }}</span>
        <div class="small-4">Last commit:</div>
        <span class="small-8">{{ appInfo.lastCommit }}</span>
        <div class="small-4">Commit date:</div>
        <span class="small-8">{{ appInfo.commitDate }}</span>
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
import { mapState, mapWritableState } from 'pinia';

import env from '@/config/env';

import appInfo from '@/config/appInfo';
import { useLayout } from '@/composables/useLayout';
import { useTour } from '@/composables/useTour';

// Pinia Stores
import { useSettingsStore } from '@/stores/settings';
import { useStateStore } from '@/stores/state';
import { useMapStore } from '@/stores/map';
import { useUserStore } from '@/stores/user';
import { useInfoStore } from '@/stores/info';
import { useExportStore } from '@/stores/export';
import { useAnnotationsStore } from '@/stores/annotations';
import { useSystemSettingStore } from '@/stores/systemSetting';

import aboutSvg from '../../assets/images/about.svg';

export default {
  name: 'SystemSetting',
  data() {
    return {
      aboutSvg,
      settingStatus: null,
      configuredUndoLimit: 0,
      mapElementsInitialised: false,
      env,
    };
  },
  computed: {
    appInfo() {
      return appInfo;
    },

    // Maps stores to `this`
    ...mapWritableState(useSettingsStore, ['settings']),
    ...mapState(useUserStore, ['whoami']),
    ...mapState(useMapStore, { mapReady: 'ready' }),
    ...mapState(useStateStore, ['showHints']),

    // Store references for sub-components/tools
    infoStore() {
      return useInfoStore();
    },
    exportComponent() {
      return useExportStore().component;
    },
    annotationsComponent() {
      return useAnnotationsStore().component;
    },
    olMapReady() {
      return useMapStore().olMapReady;
    },
    mapComponent() {
      return useMapStore().component;
    },
    undoLimit() {
      return this.settings?.undoLimit ?? 0;
    },
    undoEnabled() {
      return this.configuredUndoLimit >= 0;
    },
    undoLimitDesc() {
      const format = (v) => (v < 0 ? 'Off' : v === 0 ? 'Unlimited' : v);
      return `${format(this.configuredUndoLimit)}/${format(this.undoLimit)}`;
    },
  },
  watch: {
    // 1. Single watcher that auto-saves when ANY setting changes (replaces saveState in template)
    settings: {
      deep: true,
      handler() {
        this.debouncedSaveState();
      },
    },
    olMapReady: {
      immediate: true,
      handler(ready) {
        if (ready && !this.mapElementsInitialised) {
          this.initialiseMapElements();
        }
      },
    },
    'settings.showRightHandTools'(show) {
      this.applyRightHandTools(show);
    },
    'settings.showOverviewMap'(newValue) {
      this.showOverviewMap(newValue);
    },
    showHints() {
      const { setHintsHeight } = useLayout();
      this.$nextTick(() => setHintsHeight());
    },
    configuredUndoLimit(val) {
      this.debouncedSetUndoSize(val < 0 ? -1 : val);
    },
  },
  mounted() {
    this.configuredUndoLimit = this.undoLimit;
    useSystemSettingStore().setComponent(this);
  },
  methods: {
    takeTour() {
      useTour().takeTour();
    },
    debouncedSaveState: debounce(function () {
      this.exportComponent?.saveState?.();
    }, 300),
    debouncedSetUndoSize: debounce(function (limit) {
      if (this.annotationsComponent?.drawinglogs) {
        this.annotationsComponent.drawinglogs.size = limit;
      }
    }, 500),
    initialiseMapElements() {
      this.applyRightHandTools(this.settings.showRightHandTools);
      this.mapElementsInitialised = true;
    },
    applyRightHandTools(show) {
      if (!this.mapComponent?.mapControls) {
        return;
      }

      const excluded = [
        'showOverviewMap',
        'fullScreen',
        'search',
        'mousePosition',
        'attribution',
      ];

      Object.keys(this.mapComponent.mapControls).forEach((key) => {
        if (!excluded.includes(key)) {
          this.mapComponent.enableControl(key, show);
        }
      });
    },
    /**
     * Toggles the visibility of the overview map control on the map.
     *
     * @param {boolean} show - Whether to display the overview map.
     * @returns {void}
     */
    showOverviewMap(show) {
      const map = this.mapComponent;
      if (!map) {
        return;
      }
      if (show) {
        map.getControl?.('overviewMap')?.setCollapsed(false);
      }
      map.enableControl?.('overviewMap', show);
    },
    enableUndo(enable) {
      this.configuredUndoLimit = enable
        ? this.undoLimit < 0
          ? 0
          : this.undoLimit
        : -1;
    },
    async reset() {
      if (
        window.confirm(
          'This will clear all of your selected layers and drawings. Are you sure?',
        )
      ) {
        useStateStore().resetState();
        await this.exportComponent.saveState?.();
        window.location.reload();
      }
    },

    async resetSettings() {
      if (window.confirm('Reset all customised settings to system default?')) {
        useSettingsStore().resetSettings();
        await this.exportComponent.saveState?.();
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
