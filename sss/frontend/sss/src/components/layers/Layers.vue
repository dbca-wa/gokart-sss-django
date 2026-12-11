<template>
  <div id="menu-tab-layers" class="tabs-panel is-active">
    <div class="row collapse">
      <div class="columns">
        <ul id="layers-tabs" class="tabs" data-tabs>
          <li class="tabs-title is-active" menu="active">
            <a href="#layers-active" aria-selected="true">Active</a>
          </li>
          <li class="tabs-title" menu="catalogue">
            <a href="#layers-catalogue">Browse Layers</a>
          </li>
          <li class="tabs-title" menu="export">
            <a href="#layers-export">Save & Print</a>
          </li>
        </ul>
      </div>
    </div>
    <div id="layers-tab-panels" class="row collapse">
      <div class="columns">
        <div class="tabs-content vertical" data-tabs-content="layers-tabs">
          <gk-active ref="active"></gk-active>
          <gk-catalogue ref="catalogue"></gk-catalogue>
          <gk-export ref="export"></gk-export>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapWritableState } from 'pinia';

import gkActive from '@/components/layers/Active.vue';
import gkCatalogue from '@/components/layers/Catalogue.vue';
import gkExport from '@/components/layers/Export.vue';

import { useAnnotationsStore } from '@/stores/annotations';
import { useStateStore } from '@/stores/state';
import { useInfoStore } from '@/stores/info';
import { useLayersStore } from '@/stores/layers';

export default {
  components: { gkActive, gkCatalogue, gkExport },
  data() {
    return {
      menu: null,
      layersInitialised: false,
    };
  },
  computed: {
    ...mapWritableState(useStateStore, ['activeMenu', 'activeSubmenu']),
    info() {
      return useInfoStore().component;
    },
    state() {
      return useStateStore();
    },
    annotationsReady() {
      return useAnnotationsStore().ready;
    },
    annotationsComponent() {
      return useAnnotationsStore().component;
    },
  },
  watch: {
    annotationsReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseLayers();
        }
      },
    },
  },
  mounted() {
    $('#layers-tabs').on('change.zf.tabs.sssLayers', (_, selectedTab) => {
      const menu = selectedTab.attr('menu');

      this.info.hoverable.splice(0, this.info.hoverable.length);
      this.switchMenu(menu);

      // TODO replace legacy menuChanged/layout update
      // this.$root.menuChanged();
    });

    useLayersStore().setComponent(this);
  },
  beforeUnmount() {
    $('#layers-tabs').off('.sssLayers');
  },
  methods: {
    initialiseLayers() {
      if (this.layersInitialised) {
        return;
      }

      this.layersInitialised = true;

      // These two lines used to be in the setup() method on the component
      // and were called from the god object during initialisation.
      // TODO: Check that this is still the right place to call these methods.
      this.annotationsComponent.setTool();
      this.switchMenu(this.menu);
    },
    getSubmenuComponent(menu) {
      return this.$refs[menu];
    },
    /**
     * Switches the active layers submenu.
     *
     * @param {string | null} menu - Submenu identifier.
     */
    switchMenu(menu) {
      const selectedMenu = menu || 'active';

      if (this.activeSubmenu === selectedMenu) {
        return;
      }

      this.activeSubmenu = selectedMenu;

      // TODO: Verify submenu height adjustments during functional testing.
      /** @type {{ active?: { adjustHeight: () => void }, catalogue?: { adjustHeight: () => void } }} */
      const submenuRefs = this.$refs;

      if (selectedMenu === 'active' || selectedMenu === 'catalogue') {
        submenuRefs[selectedMenu]?.adjustHeight();
      }

      this.menu = selectedMenu;
    },
  },
};
</script>
