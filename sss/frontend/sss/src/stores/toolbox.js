// stores/toolbox.js

import { defineStore } from 'pinia';

export const useToolboxStore = defineStore('toolbox', {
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
