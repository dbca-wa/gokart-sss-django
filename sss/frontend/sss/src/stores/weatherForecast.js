// stores/weatherForecast.js

import { defineStore } from 'pinia';

export const useWeatherForecastStore = defineStore('weatherForecast', {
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
