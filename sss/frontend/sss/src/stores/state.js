// stores/state.js

import { defineStore } from 'pinia';

import env from '@/config/env';

export const useStateStore = defineStore('state', {
  state: () => ({
    tourVersion: null,
    touring: false,

    view: {
      center: [123.75, -24.966],
      scale: 4026092,
    },

    activeLayers: [
      [env.resourceTrackingLiveLayer, {}],
      [env.stateMapLayer, {}],
    ],
    fixedLayers: [],
    drawingLogs: [],
    redoPointer: 0,
    drawingSequence: 0,

    annotations: {
      type: 'FeatureCollection',
      features: [],
    },

    hints: [],
    showHints: false,

    activeMenu: null,
    activeSubmenu: null,

    saved: null,
  }),
  getters: {
    activeModule: (state) => state.activeSubmenu || state.activeMenu,
  },
  actions: {
    getPersistentState() {
      return JSON.parse(
        JSON.stringify({
          view: this.view,
          activeLayers: this.activeLayers,
          annotations: this.annotations,
          drawingLogs: this.drawingLogs,
          redoPointer: this.redoPointer,
          drawingSequence: this.drawingSequence,
        }),
      );
    },

    startTour(version) {
      this.tourVersion = version;
      this.touring = true;
    },

    stopTour() {
      this.touring = false;
    },

    resetState() {
      this.$reset();
    },

    setHints(hints) {
      this.hints = hints ?? null;
      this.showHints = false;

      const module = this.activeSubmenu || this.activeMenu;

      if (module && this[module]) {
        this.hints = hints;
      }
    },
  },
});
