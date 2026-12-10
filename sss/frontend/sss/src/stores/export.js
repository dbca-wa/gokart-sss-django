import { defineStore } from 'pinia';

/**
 * @typedef {Object} ExportComponent
 * @property {string} title
 * @property {() => unknown} legendInfo
 * @property {() => Promise<void>} saveState
 */

export const useExportStore = defineStore('export', {
  state: () => ({
    component: /** @type {ExportComponent | null} */ (null),
    ready: false,
  }),

  actions: {
    setComponent(component) {
      this.component = component;
      this.ready = true;
    },
  },
});
