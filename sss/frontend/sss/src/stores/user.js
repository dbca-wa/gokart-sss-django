// stores/user.js

import { defineStore } from 'pinia';

const USE_MOCK_USER = import.meta.env.VITE_USE_MOCK_USER === 'true';

export const useUserStore = defineStore('user', {
  state: () => ({
    ready: false,
    error: null,

    whoami: {
      email: null,
      username: null,
      isInternalDBCA: false,
      editLayer: false,
      editVehicle: null,
    },
  }),

  actions: {
    setWhoami(whoami) {
      this.whoami = whoami;
      this.ready = true;
      this.error = null;
    },

    setEditLayer(value) {
      this.whoami.editLayer = value;
    },

    loadMockUser() {
      this.setWhoami({
        email: 'oak@example.com',
        username: 'oak',
        isInternalDBCA: true,
        editLayer: true,
      });
    },

    async loadWhoami() {
      this.ready = false;
      this.error = null;

      try {
        if (USE_MOCK_USER) {
          this.loadMockUser();
          return;
        }

        const response = await fetch('/sso/auth', {
          method: 'GET',
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(`Failed to load user profile: ${response.status}`);
        }

        const whoami = await response.json();

        this.setWhoami(whoami);
      } catch (error) {
        this.error = error;
        throw error;
      }
    },
  },
});
