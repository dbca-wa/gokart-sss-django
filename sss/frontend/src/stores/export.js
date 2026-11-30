// stores/export.js

import { defineStore } from 'pinia';

export const useExportStore = defineStore('export', {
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
