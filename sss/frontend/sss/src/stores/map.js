import { markRaw } from 'vue';
import { defineStore } from 'pinia';

export const useMapStore = defineStore('map', {
  state: () => ({
    component: null,
    olMap: null,
    ready: false,
    error: '',
    olMapReady: false,
  }),

  actions: {
    setComponent(component) {
      this.component = markRaw(component);
      this.ready = true;
    },
    markFailed(error) {
      this.error = error;
    },
    setMap(olMap) {
      this.olMap = markRaw(olMap);
      this.olMapReady = true;
    },
  },
});
