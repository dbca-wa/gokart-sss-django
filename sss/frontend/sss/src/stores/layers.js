// stores/layers.js

import { defineStore } from 'pinia';

export const useLayersStore = defineStore('layers', {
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
