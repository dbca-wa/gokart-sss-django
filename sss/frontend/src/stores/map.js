import { defineStore } from 'pinia';

export const useMapStore = defineStore('map', {
  state: () => ({
    component: null,
    olMap: null,
    ready: false,
    olMapReady: false,
  }),

  actions: {
    setComponent(component) {
      this.component = component;
      this.ready = true;
    },
    setMap(olMap) {
      this.olMap = olMap;
      this.olMapReady = true;
    },
  },
});
