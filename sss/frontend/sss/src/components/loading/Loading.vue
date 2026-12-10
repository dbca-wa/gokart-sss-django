<template>
  <div v-if="show" id="loading-status-overlay">
    <div id="loading-status" class="scroller">
      <div id="loading-status-body">
        <div class="row">
          <div class="small-11">
            <h4>Loading Application</h4>
          </div>
          <div class="small-1">
            <a v-if="closable" class="close" @click="close">
              <i class="fa fa-close" />
            </a>
          </div>
        </div>
        <div class="loading-progress">
          <div
            class="loading-progress-bar"
            :style="{ width: progress + '%' }"
          ></div>
        </div>
        <div class="loading-progress-text">
          {{ completed }} of {{ statuses.length }} components ready ({{
            progress
          }}%)
          <span v-if="initialisationFailed" class="initialisation-failed">
            Component Initialisation Failed
          </span>
        </div>
        <div v-for="status in statuses" :key="status.id" class="row component">
          <div class="small-9">
            {{ status.name }}
          </div>
          <div class="small-3 text-right">
            <span v-if="status.error" class="status-badge error"> Failed </span>
            <span v-else-if="status.ready" class="status-badge success">
              Ready
            </span>
            <span v-else class="status-badge loading"> Loading </span>
          </div>
          <div v-if="status.error" class="small-12 error">
            {{ status.error }}
          </div>
        </div>
        <div v-if="errors.length" id="error-list">
          <hr />
          <div v-for="error in errors" :key="error" class="row">
            <div class="small-12">
              <span class="error">
                {{ error }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useMapStore } from '@/stores/map';
import { useAnnotationsStore } from '@/stores/annotations';
import { useCatalogueStore } from '@/stores/catalogue';

export default {
  props: {
    application: {
      type: String,
      required: true,
    },
  },

  data() {
    return {
      closed: false,
      errors: [],
    };
  },

  computed: {
    annotations() {
      return useAnnotationsStore();
    },
    catalogue() {
      return useCatalogueStore();
    },
    map() {
      return useMapStore();
    },
    statuses() {
      return [
        {
          id: 'annotations',
          name: 'Annotations',
          ready: this.annotations.ready,
          error: this.annotations.error,
        },
        {
          id: 'catalogue',
          name: 'Catalogue',
          ready: this.catalogue.ready,
          error: this.catalogue.error,
        },
        {
          id: 'map',
          name: 'Map',
          ready: this.map.ready,
          error: this.map.error,
        },
      ];
    },
    allReady() {
      return this.statuses.every((status) => status.ready || status.error);
    },
    completed() {
      return this.statuses.filter((s) => s.ready || s.error).length;
    },
    progress() {
      const total = this.statuses.length;

      if (!total) {
        return 0;
      }

      return Math.round((this.completed / total) * 100);
    },
    initialisationFailed() {
      return this.statuses.some((status) => Boolean(status.error));
    },
    show() {
      return !this.allReady;
    },
    closable() {
      return this.allReady;
    },
  },
  methods: {
    close() {
      this.closed = true;
    },
  },
};
</script>

<style scoped>
#loading-status-overlay {
  position: absolute;
  inset: 0;

  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(3px);

  z-index: 2147483647;
}
#loading-status {
  position: absolute;
  top: 50%;
  left: 50%;

  width: 600px;
  max-width: 90vw;

  transform: translate(-50%, -50%);

  padding: 1.25rem;

  background: #fff;
  border: 0;
  border-radius: 12px;

  box-shadow:
    0 10px 25px rgba(0, 0, 0, 0.15),
    0 25px 50px rgba(0, 0, 0, 0.2);
}
#loading-status h4 {
  margin-bottom: 1rem;
  font-weight: 600;
  color: #1779ba; /* Foundation primary */
}
#loading-status .component {
  font-style: normal;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

#loading-status .component:last-child {
  border-bottom: none;
}
#loading-status .component .name {
  padding-left: 20px;
}
#loading-status .error {
  margin-top: 0.25rem;
  margin-left: 1rem;

  color: #ec5840;
  font-size: 0.9em;
  font-weight: normal;
  font-style: normal;

  word-break: break-word;
}
#loading-status .close {
  color: black;
}
.fa-spinner {
  color: #1779ba;
}
.fa-check {
  color: #3adb76;
}
.fa-times {
  color: #ec5840;
}
.loading-progress {
  height: 6px;
  background: #e6e6e6;
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 1rem;
}
.loading-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #1779ba, #3adb76);
  transition: width 0.3s ease;
}
.status-badge {
  display: inline-block;

  padding: 0.15rem 0.6rem;

  border-radius: 999px;

  font-size: 0.75rem;
  font-weight: 600;

  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.status-badge.loading {
  background: #e8f4fd;
  color: #1779ba;
}

.status-badge.success {
  background: #e8f7ee;
  color: #2f855a;
}

.status-badge.error {
  background: #fdeaea;
  color: #c53030;
}
.initialisation-failed {
  display: inline-block;

  margin-left: 0.5rem;
  padding: 0.2rem 0.6rem;

  background: #fff4e5;
  color: #b45309;

  border-radius: 999px;

  font-size: 0.75rem;
  font-weight: 600;
}
</style>
