import { defineStore } from 'pinia';
import { markRaw } from 'vue';

export const useSystemSettingStore = defineStore('systemSetting', {
  state: () => ({
    component: null,
    ready: false,
  }),

  actions: {
    /**
     * Registers the component instance with the store and flags it as ready.
     *
     * @param {object} component - The Vue component instance (passed via `this`).
     * @returns {void}
     */
    setComponent(component) {
      this.component = markRaw(component);
      this.ready = true;
    },
  },
});
