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
            @click="layer = getLayer(l.get('id'))"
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
import { debounce } from 'lodash-es';

import dragula from 'dragula';
import 'dragula/dist/dragula.css';

import { useMapStore } from '@/stores/map';
import { useActiveStore } from '@/stores/active';
import { useCatalogueStore } from '@/stores/catalogue';

export default {
  store: {
    screenHeight: 'layout.screenHeight',
    leftPanelHeadHeight: 'layout.leftPanelHeadHeight',
    activeMenu: 'activeMenu',
    activeSubmenu: 'activeSubmenu',
  },
  // variables
  data: function () {
    return {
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
    olMapReady() {
      return useMapStore().olMapReady;
    },
    olMap: function () {
      return useMapStore().olMap;
    },
    map: function () {
      return useMapStore().component;
    },
    catalogueReady: function () {
      return useCatalogueStore().ready;
    },
    catalogue: function () {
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
    olLayers: function () {
      var layers = [];
      for (var index = this.allMapLayers.length - 1; index >= 0; index--) {
        if (this.allMapLayers[index].dependentLayer === true) continue;
        layers.push(this.allMapLayers[index]);
      }
      return layers;
    },
    timelineTS: function () {
      var mapLayer = this.mapLayer();
      try {
        return (
          this.refreshRevision &&
          this.layer.timeline[mapLayer ? mapLayer.get('timeIndex') || 0 : 0][0]
        );
      } catch {
        return this.refreshRevision && '';
      }
    },
    sliderMax: function () {
      return this.layer.timeline.length - 1;
    },
    layerOpacity: {
      get: function () {
        return Math.round(this.mapLayer().getOpacity() * 100);
      },
      set: function (val) {
        this.mapLayer().setOpacity(val / 100);
      },
    },
    layerRefreshInterval: {
      get: function () {
        return this.refreshRevision && this.layer.refresh;
      },
      set: function (val) {
        var vm = this;
        this.refreshRevision += 1;
        vm.map.setRefreshInterval(vm.layer, val);
        if (vm.layerRefreshStopped) {
          return;
        }
        vm.layer.changeRefreshInterval =
          vm.layer.changeRefreshInterval ||
          debounce(function () {
            vm.mapLayer().stopAutoRefresh();
            vm.mapLayer().startAutoRefresh();
          }, 5000);

        vm.layer.changeRefreshInterval();
      },
    },
    formattedLayerRefreshInterval: function () {
      if (this.layerRefreshStopped) {
        return this.refreshRevision && 'Stopped';
      } else {
        var format = 'H\\hm\\ms\\s';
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
          this.allMapLayers = this.map.olMap.getLayers().getArray();
        }
      },
    },
    layer: function () {
      if (this.layer) {
        this.layerRefreshStopped = this.layer.refresh
          ? this.layer.autoRefreshStopped || false
          : true;
      }
    },
  },
  mounted() {
    useActiveStore().setComponent(this);

    dragula([document.querySelector('#layers-active-list')]).on(
      'drop',
      this.updateOrder,
    );
  },
  // methods callable from inside the template
  methods: {
    adjustHeight: function () {
      if (this.activeMenu === 'layers' && this.activeSubmenu === 'active') {
        var height = this.screenHeight - this.leftPanelHeadHeight - 180;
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
    setup: function () {
      this.adjustHeight();
    },
    isHidden: function (layer) {
      return layer ? layer.getOpacity() === 0 : undefined;
    },
    toggleHidden: function (layer) {
      if (this.isHidden(layer)) {
        layer.setOpacity(1);
      } else {
        layer.setOpacity(0);
      }
    },
    stopLayerRefresh: function () {
      this.mapLayer().stopAutoRefresh();
      this.layer.autoRefreshStopped = true;
      this.layerRefreshStopped = true;
    },
    startLayerRefresh: function () {
      this.mapLayer().startAutoRefresh();
      this.layer.autoRefreshStopped = false;
      this.layerRefreshStopped = false;
    },
    layerRefreshConfigable: function (id) {
      var layer = id ? this.getLayer(id) : this.layer;
      return layer &&
        this.mapLayer(layer) &&
        (layer.type === 'WFSLayer' || layer.type === 'TileLayer') &&
        layer.refresh
        ? true
        : false;
    },
    layerRefreshIntervalConfigable: function (id) {
      var layer = id ? this.getLayer(id) : this.layer;
      return (layer.type === 'WFSLayer' || layer.type === 'TileLayer') &&
        layer.refresh &&
        layer.min_interval &&
        layer.max_interval
        ? true
        : false;
    },
    layerRefreshProgress: function (l) {
      return this.refreshRevision && (l.progress || '');
    },
    layerRefreshStatus: function (l) {
      return (this.refreshRevision && l && l.get('updated')) || '';
    },
    activeLayers: function () {
      var catalogue = this.catalogue;
      var results = [];
      var success = this.olLayers.every(function (layer) {
        // catlayer doesn't exist at startup, need to
        // persist relevant catalogue entries perhaps?
        var catLayer = catalogue.getLayer(layer);
        if (!catLayer) {
          return false;
        }
        var options = {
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
    mapLayer: function (id) {
      if (!this.map) {
        return null;
      }
      return this.map.getMapLayer(id || this.layer);
    },
    getLayer: function (id) {
      if (id == 'hotspots:hotspot_centroids_two') {
        return this.catalogue.getLayer('hotspots:hotspot_centroids');
      }
      return this.catalogue.getLayer(id);
    },
    removeLayer: function (olLayer) {
      var layer = olLayer.layer;
      if (this.layer === layer) {
        this.layer = {};
      }

      this.map.olMap.removeLayer(olLayer);
      this.map.olMap.dispatchEvent(
        this.map.createEvent(this.map, 'removeLayer', {
          mapLayer: olLayer,
          layer: layer,
        }),
      );
    },
    // change order of OL layers based on "Map Layers" list order
    updateOrder: function (el) {
      var map = this.map;
      Array.prototype.slice
        .call(el.parentNode.children)
        .reverse()
        .forEach(function (row) {
          var mapLayer = map.getMapLayer(row.dataset.id);
          map.olMap.removeLayer(mapLayer);
          map.olMap.addLayer(mapLayer);

          map.olMap.dispatchEvent(
            map.createEvent(map, 'changeLayerOrder', { mapLayer: mapLayer }),
          );
        });
    },
  },
};
</script>
