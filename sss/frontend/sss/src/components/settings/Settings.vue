<template>
  <div id="menu-tab-settings" class="tabs-panel">
    <div class="row collapse">
      <div class="columns">
        <ul id="settings-tabs" class="tabs" data-tabs>
          <li class="tabs-title is-active" menu="systemsetting">
            <a href="#systemsetting" aria-selected="true">System</a>
          </li>
          <li class="tabs-title" menu="weatheroutlook">
            <a href="#weatheroutlook" aria-selected="true">Weather Outlook</a>
          </li>
        </ul>
      </div>
    </div>
    <div id="settings-tab-panels" class="row collapse">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="settings-tabs">
          <gk-systemsetting ref="systemsetting"></gk-systemsetting>
          <gk-weatheroutlook ref="weatheroutlook"></gk-weatheroutlook>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapWritableState } from 'pinia';

import gkSystemsetting from '@/components/settings/SystemSetting.vue';
import gkWeatheroutlook from '@/components/weather/WeatherOutlook.vue';
import { useAnnotationsStore } from '@/stores/annotations';
import { useInfoStore } from '@/stores/info';
import { useStateStore } from '@/stores/state';

export default {
  components: { gkSystemsetting, gkWeatheroutlook },
  data() {
    return {
      menu: null,
    };
  },
  computed: {
    ...mapWritableState(useStateStore, ['activeSubmenu']),
    info() {
      return useInfoStore().component;
    },
    annotations() {
      return useAnnotationsStore().component;
    },
  },
  mounted() {
    $('#settings-tabs').on('change.zf.tabs.sssSettings', (_, selectedTab) => {
      const menu = selectedTab.attr('menu');

      this.info.hoverable.splice(0, this.info.hoverable.length);
      this.switchMenu(menu);

      // TODO: Verify that Pinia reactivity has replaced the legacy
      // menuRevision mechanism. Remove once menu switching is tested.
      // this.$root.menuChanged();
    });
  },
  beforeUnmount() {
    $('#settings-tabs').off('.sssSettings');
  },
  methods: {
    setup() {
      this.annotations.setTool();
      this.switchMenu(this.menu);
    },
    teardown() {
      // TODO: Verify whether any submenu teardown is required
      // when Settings.vue is functionally tested.
    },
    /**
     * Switches the active settings submenu.
     *
     * @param {string | null} menu - Submenu identifier.
     */
    switchMenu(menu) {
      const selectedMenu = menu || 'systemsetting';

      if (this.activeSubmenu === selectedMenu) {
        return;
      }

      this.activeSubmenu = selectedMenu;
      this.menu = selectedMenu;
    },
  },
};
</script>
