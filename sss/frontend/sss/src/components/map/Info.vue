<template>
  <div v-show="features" v-cloak id="info" :style="css">
    <!--div class="row collapse">
      <div class="columns title">
        <h5>{{ featuresLength }} {{ featuresLength | pluralize 'feature' }} <small>{{ coordinate }}</small></h5>
      </div>
      <button class="close-button float-right" aria-label="Dismiss info" type="button" v-on:click="features = false"><span aria-hidden="true">&times;</span></button>
    </div-->
    <div class="row">
      <div class="columns content">
        <div
          v-for="f in features"
          :key="f[0].get('id')"
          class="row feature-row"
          :class="{ 'feature-selected': selected(f[0]) }"
        >
          <div class="feature-title">
            <img
              v-if="featureInfo(f[0], f[1]).img"
              class="feature-icon"
              :src="featureInfo(f[0], f[1]).img"
            />
            <svg v-if="featureInfo(f[0], f[1]).svg" class="feature-icon">
              <use v-bind="{ 'xlink:href': featureInfo(f[0], f[1]).svg }"></use>
            </svg>
            <i
              v-if="featureInfo(f[0], f[1]).icon"
              class="feature-icon"
              :class="featureInfo(f[0], f[1]).icon"
              aria-hidden="true"
            ></i>
            {{ featureInfo(f[0], f[1]).name }}
            <i v-if="featureInfo(f[0], f[1]).comments"
              ><small>{{ featureInfo(f[0], f[1]).comments }}</small></i
            >
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { toStringXY } from 'ol/coordinate';

import { useMapStore } from '@/stores/map';
import { useLoadingStore } from '@/stores/loading';
import { useCatalogueStore } from '@/stores/catalogue';
import { useAnnotationsStore } from '@/stores/annotations';
import { useInfoStore } from '@/stores/info';

export default {
  store: {
    hoverInfo: 'settings.hoverInfo',
  },
  data: function () {
    return {
      infoStatus: null,
      features: false,
      hoverable: [],
      coordinate: '',
      offset: 0,
      pixel: [0, 0],
    };
  },
  // parts of the template to be computed live
  computed: {
    mapReady() {
      return useMapStore().ready;
    },
    map() {
      return useMapStore()?.component;
    },
    catalogue: function () {
      return useCatalogueStore().component;
    },
    annotations: function () {
      return useAnnotationsStore().component;
    },
    loading: function () {
      return useLoadingStore();
    },
    featuresLength: function () {
      return Object.keys(this.features).length;
    },
    // info panel should be positioned near the mouse in the quadrant furthest away from the viewport edges
    css: function () {
      if (!this.map) {
        return {
          display: 'none',
        };
      }
      var css = {
        left: this.pixel[0] + this.offset + 'px',
        top: this.pixel[1] + this.offset + 'px',
        bottom: this.map.height - this.pixel[1] + this.offset + 'px',
        right: this.map.width - this.pixel[0] + this.offset + 'px',
        display: 'none',
      };
      if (this.pixel[0] < this.map.width / 2) {
        delete css.right;
      } else {
        delete css.left;
      }
      if (this.pixel[1] < this.map.height / 2) {
        delete css.bottom;
      } else {
        delete css.top;
      }
      if (this.pixel[0] > 0 && this.enabled) {
        delete css.display;
      }
      return css;
    },
    enabled: function () {
      return this.hoverInfo && this.annotations.tool.name === 'Pan';
    },
  },
  watch: {
    mapReady: {
      immediate: true,
      handler(ready) {
        if (ready && !this._trackingInitialized) {
          this.initialiseInfo();
        }
      },
    },
  },
  mounted() {
    var vm = this;
    vm.infoStatus = vm.loading.register('info', 'Info Component');
    vm.infoStatus.phaseBegin(
      'gk-init',
      80,
      "Listen 'gk-init' event",
      true,
      true,
    );
    useInfoStore().setComponent(vm);
  },
  // methods callable from inside the template
  methods: {
    initialiseInfo() {
      this.infoStatus.phaseEnd('gk-init');
      this.infoStatus.phaseBegin('initialize', 20, 'Initialize', true, false);

      // display hover popups
      this.map.olMap.on('pointermove', this.onPointerMove);

      this.infoStatus.phaseEnd('initialize');
    },
    // update the panel content
    onPointerMove: function (event) {
      var vm = this;
      if (event.dragging || !this.enabled) {
        return;
      }
      if (!vm.hoverable || vm.hoverable.length === 0) {
        return;
      }

      var pixel = this.map.olMap.getEventPixel(event.originalEvent);
      var features = [];
      this.map.olMap.forEachFeatureAtPixel(pixel, function (f, layer) {
        if (vm.hoverable.indexOf(layer) >= 0) {
          features.push([f, layer]);
        }
      });
      if (features.length > 0) {
        this.features = features;
        this.coordinate = toStringXY(
          this.map.olMap.getCoordinateFromPixel(pixel),
          3,
        );
        this.pixel = pixel;
      } else {
        // hide when no features
        this.pixel.$set(0, 0);
        this.features = false;
      }
    },
    selected: function (f) {
      return this.annotations.selectedFeatures.getArray().indexOf(f) > -1;
    },
    featureInfo: function (feature, mapLayer) {
      if (this._feature === feature) {
        return this._featureInfo;
      }
      var layer = mapLayer ? this.catalogue.getLayer(mapLayer.get('id')) : null;
      if (layer && layer.getFeatureInfo) {
        this._featureInfo = layer.getFeatureInfo(feature);
      } else {
        this._featureInfo = {
          name: feature.getId(),
          img: false,
          svg: false,
          icon: false,
          comments: false,
        };
      }

      this._feature = feature;
      return this._featureInfo;
    },
  },
};
</script>

<style>
.feature-icon {
  width: 24px;
  height: 24px;
}
</style>
