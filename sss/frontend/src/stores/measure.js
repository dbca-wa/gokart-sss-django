// stores/measure.js

import { defineStore } from 'pinia';

export const useMeasureStore = defineStore('measure', {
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
