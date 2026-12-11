import { defineStore } from 'pinia';

export const useAnnotationsStore = defineStore('annotations', {
  state: () => ({
    component: null,
    ready: false,
    error: '',
  }),
  getters: {
    // TODO: Move the active annotation tool from Annotations.vue component
    // state into Pinia. Update hoverInfoSwitchable to derive its value
    // directly from store state instead of the registered component instance.
    hoverInfoSwitchable: (state) => state.component?.tool?.name === 'Pan',
  },
  actions: {
    setComponent(component) {
      this.component = component;
      this.ready = true;
    },
    markFailed(error) {
      this.error = error;
    },
  },
});
