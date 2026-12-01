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

        <div v-for="status in statuses" :key="status.id" class="row component">
          <div class="small-9">
            {{ status.name }}
          </div>

          <div class="small-3 text-right">
            <i v-if="status.error" class="fa fa-times text-danger" />
            <i v-else-if="status.ready" class="fa fa-check text-success" />
            <i v-else class="fa fa-spinner fa-spin" />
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
    show() {
      return !this.allReady;
    },
    closable() {
      return this.allReady;
    },
  },
};
</script>

<style>
#loading-status-overlay {
  position: absolute;
  top: 0%;
  left: 0%;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0);
  opacity: 1;
  z-index: 2147483647;
}
#loading-status {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 600px;
  border-style: solid;
  padding: 10px 10px 10px 10px;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.3);
  opacity: 1;
}
#loading-status .application {
  font-size: 1.1em;
}
#loading-status .component {
  font-size: 1em;
  font-style: italic;
}
#loading-status .component .name {
  padding-left: 20px;
}
#loading-status .error {
  color: #ec5840;
  font-weight: bold;
}
#loading-status .close {
  color: black;
}
</style>
