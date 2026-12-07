// stores/dialogue.js

import { defineStore } from 'pinia';

export const useDialogueStore = defineStore('dialogue', {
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
