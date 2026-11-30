// stores/user.js

import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
  state: () => ({
    ready: false,
    whoami: {
      email: 'oak@example.com',
      username: 'oak',
      isInternalDBCA: true,
    },
  }),

  actions: {
    setWhoami(whoami) {
      this.whoami = whoami;
      this.ready = true;
    },

    loadMockUser() {
      this.whoami = {
        email: 'oak@example.com',
        username: 'oak',
        isInternalDBCA: true,
      };
      this.ready = true;
    },
  },
});
