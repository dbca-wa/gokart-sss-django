<template>
  <div style="display: none">
    <select
      v-cloak
      id="menu-scale"
      ref="scaleSelect"
      class="map-control"
      @change="mapComponent.setScale($event.target.value)"
    >
      <option v-if="mapComponent" :value="mapComponent.scale" selected>
        {{ scaleString }}
      </option>

      <option v-for="(s, index) in fixedScales" :key="index" :value="s">
        {{ mapComponent ? mapComponent.getScaleString(s) : s }}
      </option>
    </select>
  </div>
</template>

<script>
import { fixedScales } from '@/config/appData';
import { useMapStore } from '@/stores/map';

export default {
  data() {
    return {
      scalesInitialised: false,
    };
  },
  computed: {
    // scale string for the current map zoom level
    olMapReady() {
      return useMapStore().olMapReady;
    },
    olMap() {
      return useMapStore().olMap;
    },
    mapComponent() {
      return useMapStore().component;
    },
    fixedScales() {
      return fixedScales;
    },
    scaleString() {
      if (!this.mapComponent) {
        return '';
      }
      return this.mapComponent.getScaleString(this.mapComponent.scale);
    },
  },
  watch: {
    olMapReady: {
      immediate: true,
      handler(ready) {
        if (ready && !this.scalesInitialised) {
          this.scalesInitialised = true;
          this.initialiseScales();
        }
      },
    },
  },
  methods: {
    initialiseScales() {
      this.olMap.on('postrender', () => {
        this.reset();
      });
    },
    reset() {
      const { scaleSelect } = this.$refs;
      const select = /** @type {HTMLSelectElement} */ (scaleSelect);

      if (select) {
        select.selectedIndex = 0;
      }
    },
  },
};
</script>
