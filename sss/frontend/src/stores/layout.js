import { defineStore } from 'pinia';
import { debounce } from 'lodash-es';

export const useLayoutStore = defineStore('layout', {
  state: () => ({
    initialized: false,

    screenHeight: 0,
    screenWidth: 0,

    leftPanelHeadHeight: 90,
    hintsHeight: 0,
  }),

  actions: {
    updateDimensions() {
      this.screenHeight = window.innerHeight;
      this.screenWidth = window.innerWidth;
    },

    initialise() {
      if (this.initialized) {
        return;
      }

      this.initialized = true;

      this.updateDimensions();

      window.addEventListener(
        'resize',
        debounce(() => {
          this.updateDimensions();
        }, 200),
      );
    },
  },
});
