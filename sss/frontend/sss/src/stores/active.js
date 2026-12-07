// stores/active.js

import { defineStore } from 'pinia';

export const useActiveStore = defineStore('active', {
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
