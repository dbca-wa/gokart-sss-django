// stores/featureDetail.js

import { defineStore } from 'pinia';

export const useFeatureDetailStore = defineStore('featureDetail', {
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
