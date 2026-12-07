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
import gkSystemsetting from '@/components/settings/SystemSetting.vue';
import gkWeatheroutlook from '@/components/weather/WeatherOutlook.vue';
import { useAnnotationsStore } from '@/stores/annotations';
import { useInfoStore } from '@/stores/info';

export default {
  store: {
    activeMenu: 'activeMenu',
    activeSubmenu: 'activeSubmenu',
  },
  components: { gkSystemsetting, gkWeatheroutlook },
  data: function () {
    return {
      menu: null,
    };
  },
  computed: {
    info: function () {
      return useInfoStore().component;
    },
    annotations() {
      return useAnnotationsStore().component;
    },
  },
  mounted() {
    var vm = this;
    $('#settings-tabs').on('change.zf.tabs', function (_, selectedTab) {
      var menu = selectedTab.attr('menu');
      vm.info.hoverable.splice(0, vm.info.hoverable.length);
      vm.switchMenu(menu);
      vm.$root.menuChanged();
    });
  },
  methods: {
    setup: function () {
      this.annotations.setTool();
      this.switchMenu(this.menu);
    },
    teardown: function () {
      if (this.activeSubmenu && this.$root[this.activeSubmenu].teardown) {
        this.$root[this.activeSubmenu].teardown();
      }
    },
    switchMenu: function (menu) {
      menu = menu || 'systemsetting';
      if (this.activeSubmenu === menu || (!this.activeSubmenu && !menu)) {
        //new active submenu is equal to current active submenu, do nothing
        return;
      }
      if (this.activeSubmenu && this.$root[this.activeSubmenu].teardown) {
        this.$root[this.activeSubmenu].teardown();
      }
      this.activeSubmenu = menu;
      if (this.activeSubmenu && this.$root[this.activeSubmenu].setup) {
        this.$root[this.activeSubmenu].setup();
      }
      this.menu = menu;
    },
  },
};
</script>
