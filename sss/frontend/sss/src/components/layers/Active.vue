<template>
  <div v-cloak id="layers-active" class="tabs-panel is-active">
    <div
      id="layers-active-list-container"
      class="layers-flexibleframe scroller row"
    >
      <div class="columns">
        <div id="layers-active-list">
          <div
            v-for="(l, index) in olLayers"
            :key="index"
            class="row feature-row status-row"
            :class="layerRefreshProgress(l)"
            :data-id="l.get('id')"
            draggable="true"
            @click="layer = getLayer(l.get('id'))"
            @dragstart="onDragStart($event, l)"
            @dragover.prevent
            @drop.prevent="onDrop(l)"
            @dragend="onDragEnd"
          >
            <div class="small-9">
              <div class="layer-title">
                {{ l.get('name') || l.get('id') }} -
                {{ Math.round(l.getOpacity() * 100) }}%
              </div>
              <small v-if="layerRefreshStatus(l)" style="white-space: pre-wrap"
                >Updated: {{ layerRefreshStatus(l) }}</small
              >
            </div>
            <div class="small-3">
              <div class="text-right">
                <a
                  class="button small icon2x"
                  :class="{ success: !isHidden(l), warning: isHidden(l) }"
                  :title="isHidden(l) ? 'Show in map' : 'Hide in map'"
                  @click.stop="toggleHidden(l)"
                >
                  <i v-if="isHidden(l)" class="fa fa-eye-slash fa-2x"> </i>
                  <i v-if="!isHidden(l)" class="fa fa-eye fa-2x"> </i>
                </a>
                <a
                  class="button small icon2x alert remove-layer"
                  title="Remove from map"
                  @click="removeLayer(l)"
                >
                  <i class="fa fa-close fa-2x"> </i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div id="layer-config-container" class="row collapse scroller">
      <hr class="small-12" />
      <div id="layer-config" class="columns">
        <h4 v-if="layer && mapLayer()">{{ layer.name }}</h4>
        <div v-if="layerRefreshConfigable()" class="tool-slice row">
          <div class="columns small-3">
            <label class="tool-label"
              >Refresh:<br />{{ formattedLayerRefreshInterval }}</label
            >
          </div>
          <div class="columns small-8">
            <input
              v-if="layerRefreshIntervalConfigable()"
              v-model="layerRefreshInterval"
              class="layer-opacity"
              type="range"
              :min="layer.min_interval"
              :max="layer.max_interval"
              :step="layer.interval_step || 1"
            />
          </div>
          <div class="columns small-1">
            <a
              v-if="!layerRefreshStopped"
              title="Stop auto refresh"
              class="button tiny secondary float-right"
              @click="stopLayerRefresh()"
              ><i class="fa fa-stop"></i
            ></a>
            <a
              v-if="layerRefreshStopped"
              title="Start auto refresh"
              class="button tiny secondary float-right"
              @click="startLayerRefresh()"
              ><i class="fa fa-play"></i
            ></a>
          </div>
        </div>
        <div v-if="layer && mapLayer()" class="tool-slice row">
          <div class="columns small-3">
            <label class="tool-label"
              >Transparency:<br />{{ layerOpacity }}%</label
            >
          </div>
          <div class="columns small-9">
            <input
              v-model="layerOpacity"
              class="layer-opacity"
              type="range"
              min="0"
              max="100"
              step="1"
            />
          </div>
        </div>
        <div v-if="layer.timeline && mapLayer()" class="tool-slice row">
          <div class="columns small-3">
            <label class="tool-label">Timeline:</label>
          </div>
          <div class="columns small-9">
            <input
              v-model="sliderTimeline"
              type="range"
              :disabled="sliderMax < 0"
              :max="sliderMax"
              min="0"
              step="1"
              :title="`${layer.timeline.length} layers`"
            />
          </div>
          <div class="columns small-12">
            <label class="tool-label">{{ timelineTS }}</label>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia';
import { debounce } from 'lodash-es';

import { useMapStore } from '@/stores/map';
import { useActiveStore } from '@/stores/active';
import { useCatalogueStore } from '@/stores/catalogue';
import { useStateStore } from '@/stores/state';
import { useLayoutStore } from '@/stores/layout';

export default {
  data() {
    return {
      draggedLayer: null,
      sliderOpacity: 0,
      layer: {},
      layerRefreshStopped: false,
      refreshRevision: 1,
      allMapLayers: [],
      timeIndex: 0,
    };
  },
  // parts of the template to be computed live
  computed: {
    ...mapState(useLayoutStore, ['screenHeight', 'leftPanelHeadHeight']),

    ...mapState(useStateStore, ['activeMenu', 'activeSubmenu']),
    olMapReady() {
      return useMapStore().olMapReady;
    },
    olMap() {
      return useMapStore().olMap;
    },
    map() {
      return useMapStore().component;
    },
    catalogueReady() {
      return useCatalogueStore().ready;
    },
    catalogue() {
      return useCatalogueStore().component;
    },
    sliderTimeline: {
      get() {
        const mapLayer = this.mapLayer();
        return mapLayer ? mapLayer.get('timeIndex') || 0 : 0;
      },
      set(val) {
        this.mapLayer().set('timeIndex', val);
        this.refreshRevision += 1;
        this.timeIndex = val; // TODO: determine whether this is still needed
      },
    },
    olLayers() {
      const layers = [];
      for (let index = this.allMapLayers.length - 1; index >= 0; index--) {
        if (this.allMapLayers[index].dependentLayer === true) {
          continue;
        }
        layers.push(this.allMapLayers[index]);
      }
      return layers;
    },
    timelineTS() {
      const mapLayer = this.mapLayer();
      try {
        return (
          this.refreshRevision &&
          this.layer.timeline[mapLayer ? mapLayer.get('timeIndex') || 0 : 0][0]
        );
      } catch {
        return this.refreshRevision && '';
      }
    },
    sliderMax() {
      return this.layer.timeline.length - 1;
    },
    layerOpacity: {
      get() {
        return Math.round(this.mapLayer().getOpacity() * 100);
      },
      set(val) {
        this.mapLayer().setOpacity(val / 100);
      },
    },
    layerRefreshInterval: {
      get() {
        return this.refreshRevision && this.layer.refresh;
      },
      set(val) {
        const vm = this;
        this.refreshRevision += 1;
        vm.map.setRefreshInterval(vm.layer, val);
        if (vm.layerRefreshStopped) {
          return;
        }
        vm.layer.changeRefreshInterval =
          vm.layer.changeRefreshInterval ||
          debounce(() => {
            vm.mapLayer().stopAutoRefresh();
            vm.mapLayer().startAutoRefresh();
          }, 5000);

        vm.layer.changeRefreshInterval();
      },
    },
    formattedLayerRefreshInterval() {
      if (this.layerRefreshStopped) {
        return this.refreshRevision && 'Stopped';
      } else {
        let format = 'H\\hm\\ms\\s';
        if (this.layer.refresh < 60) {
          format = 's\\s';
        } else if (this.layer.refresh < 3600) {
          format = 'm\\ms\\s';
        }
        return (
          this.refreshRevision &&
          moment(new Date(this.layer.refresh * 1000))
            .utc()
            .format(format)
        );
      }
    },
  },
  watch: {
    olMapReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          // TODO: During functional testing make sure allMapLayers works as vue proxy object
          this.allMapLayers = this.olMap.getLayers().getArray();
        }
      },
    },
    layer() {
      if (this.layer) {
        this.layerRefreshStopped = this.layer.refresh
          ? this.layer.autoRefreshStopped || false
          : true;
      }
    },
  },
  mounted() {
    useActiveStore().setComponent(this);
  },
  // methods callable from inside the template
  methods: {
    adjustHeight() {
      if (this.activeMenu === 'layers' && this.activeSubmenu === 'active') {
        const height = this.screenHeight - this.leftPanelHeadHeight - 180;
        if (height > 65) {
          $('#layers-active-list-container').height(height);
          if ($('#layer-config-container').height() < 180) {
            $('#layer-config-container').height(180);
          }
        } else if (height <= -30) {
          $('#layers-active-list-container').height(
            this.screenHeight - this.leftPanelHeadHeight,
          );
          $('#layer-config-container').height(0);
        } else {
          $('#layers-active-list-container').height(65);
          $('#layer-config-container').height(
            this.screenHeight - this.leftPanelHeadHeight - 65,
          );
        }
      }
    },
    isHidden(layer) {
      return layer ? layer.getOpacity() === 0 : undefined;
    },
    toggleHidden(layer) {
      if (this.isHidden(layer)) {
        layer.setOpacity(1);
      } else {
        layer.setOpacity(0);
      }
    },
    stopLayerRefresh() {
      this.mapLayer().stopAutoRefresh();
      this.layer.autoRefreshStopped = true;
      this.layerRefreshStopped = true;
    },
    startLayerRefresh() {
      this.mapLayer().startAutoRefresh();
      this.layer.autoRefreshStopped = false;
      this.layerRefreshStopped = false;
    },
    layerRefreshConfigable(id) {
      const layer = id ? this.getLayer(id) : this.layer;
      return layer &&
        this.mapLayer(layer) &&
        (layer.type === 'WFSLayer' || layer.type === 'TileLayer') &&
        layer.refresh
        ? true
        : false;
    },
    layerRefreshIntervalConfigable(id) {
      const layer = id ? this.getLayer(id) : this.layer;
      return (layer.type === 'WFSLayer' || layer.type === 'TileLayer') &&
        layer.refresh &&
        layer.min_interval &&
        layer.max_interval
        ? true
        : false;
    },
    layerRefreshProgress(l) {
      return this.refreshRevision && (l.progress || '');
    },
    layerRefreshStatus(l) {
      return (this.refreshRevision && l && l.get('updated')) || '';
    },
    activeLayers() {
      const { catalogue } = this;
      const results = [];
      const success = this.olLayers.every((layer) => {
        // catlayer doesn't exist at startup, need to
        // persist relevant catalogue entries perhaps?
        const catLayer = catalogue.getLayer(layer);
        if (!catLayer) {
          return false;
        }
        const options = {
          id: layer.get('id'),
          //name: layer.get('name'),
          //type: catLayer.type,
          opacity: layer.getOpacity(),
        };
        results.push([layer.get('id'), options]);
        return true;
      });
      if (!success) {
        return false;
      }
      return results;
    },
    mapLayer(id) {
      if (!this.map) {
        return null;
      }
      return this.map.getMapLayer(id || this.layer);
    },
    getLayer(id) {
      if (id === 'hotspots:hotspot_centroids_two') {
        return this.catalogue.getLayer('hotspots:hotspot_centroids');
      }
      return this.catalogue.getLayer(id);
    },
    removeLayer(olLayer) {
      const { layer } = olLayer;
      if (this.layer === layer) {
        this.layer = {};
      }

      this.map.olMap.removeLayer(olLayer);
      this.map.olMap.dispatchEvent(
        this.map.createEvent(this.map, 'removeLayer', {
          mapLayer: olLayer,
          layer,
        }),
      );
    },
    // TODO: Complete and test the native HTML5 drag-and-drop replacement
    // for Dragula. Ensure OpenLayers layer ordering preserves reversed
    // display order, dependent layers, drop positioning, and
    // changeLayerOrder events. Verify touchscreen compatibility before
    // removing Dragula and its dependency.
    onDragStart(event, layer) {
      this.draggedLayer = layer;
      event.dataTransfer.effectAllowed = 'move';
    },
    onDrop(targetLayer) {
      const { draggedLayer } = this;

      if (!draggedLayer || draggedLayer === targetLayer) {
        return;
      }

      const layers = this.olMap.getLayers();
      const sourceIndex = layers.getArray().indexOf(draggedLayer);
      const targetIndex = layers.getArray().indexOf(targetLayer);

      if (sourceIndex < 0 || targetIndex < 0) {
        return;
      }

      layers.removeAt(sourceIndex);
      layers.insertAt(targetIndex, draggedLayer);

      this.olMap.dispatchEvent(
        this.map.createEvent(this.map, 'changeLayerOrder', {
          mapLayer: draggedLayer,
        }),
      );

      this.draggedLayer = null;
    },
    onDragEnd() {
      this.draggedLayer = null;
    },
  },
};
</script>
