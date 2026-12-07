// stores/systemSetting.js

import { defineStore } from 'pinia';

export const useSystemSettingStore = defineStore('systemSetting', {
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
