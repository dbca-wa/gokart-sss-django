import { defineStore } from 'pinia';

/**
 * @typedef {Object} ExportComponent
 * @property {string} title
 * @property {string} finalTitle
 * @property {Record<string, number[]>} paperSizes
 * @property {() => unknown} legendInfo
 * @property {() => Promise<void>} saveState
 * @property {(features: import('ol/Feature').default[], name: string, format?: string) => void} exportVector
 * @property {(file: File, callback: (features: import('ol/Feature').default[], fileFormat: string) => void, failedCallback?: (error: any) => void, crsValidation?: boolean) => void} importVector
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
