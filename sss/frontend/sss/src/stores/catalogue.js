// stores/catalogue.js

import { defineStore } from 'pinia';

export const useCatalogueStore = defineStore('catalogue', {
  state: () => ({
    component: null,
    ready: false,
    error: '';
    filters: [
      ['basemap', 'Base Imagery'],
      ['boundaries', 'Admin Boundaries'],
      ['communications', 'Communications'],
      ['fire', 'Fire Operations'],
      ['meteorology', 'Meteorology'],
      ['vegetation', 'Vegetation'],
      ['tenure', 'Tenure and Land Use'],
      ['infrastructure', 'Infrastructure'],
      ['grid', 'Grid Systems'],
      ['resources', 'Resource Tracking'],
    ],
  }),
  actions: {
    setComponent(component) {
      this.component = component;
      this.ready = true;
    },
    markFailed(error) {
      this.error = error;
    },
  },
});
