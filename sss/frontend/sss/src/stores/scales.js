import { defineStore } from 'pinia';

/**
 * @typedef {Object} ScalesComponent
 * @property {string} scaleString
 */

export const useScalesStore = defineStore('scales', {
  state: () => ({
    component: /** @type {ScalesComponent | null} */ (null),
    ready: false,
  }),

  actions: {
    setComponent(component) {
      this.component = component;
      this.ready = true;
    },
  },
});
