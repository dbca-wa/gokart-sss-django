// stores/weatherOutlook.js

import { defineStore } from 'pinia';

export const useWeatherOutlookStore = defineStore('weatherOutlook', {
  state: () => ({
    component: null,
    ready: false,
  }),

  actions: {
    setComponent(component) {
      this.component = component;
      this.ready = true;
    },
  },
});
