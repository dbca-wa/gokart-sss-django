// stores/search.js

import { defineStore } from 'pinia';

export const useSearchStore = defineStore('search', {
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
