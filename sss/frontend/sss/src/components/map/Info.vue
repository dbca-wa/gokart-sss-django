<template>
  <div v-show="features" v-cloak id="info" :style="css">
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
import { mapState } from 'pinia';

import { toStringXY } from 'ol/coordinate';
import { unByKey } from 'ol/Observable';

import { useMapStore } from '@/stores/map';
import { useLoadingStore } from '@/stores/loading';
import { useCatalogueStore } from '@/stores/catalogue';
import { useAnnotationsStore } from '@/stores/annotations';
import { useInfoStore } from '@/stores/info';
import { useSettingsStore } from '@/stores/settings';

export default {
  data() {
    return {
      infoInitialised: false,
      pointerMoveListener: null,
      infoStatus: null,
      features:
        /** @type {Array<[import('ol/Feature').default, any]> | false} */ (
          false
        ),
      cachedFeature: null,
      cachedFeatureInfo: null,
      hoverable: [],
      coordinate: '',
      offset: 0,
      pixel: [0, 0],
    };
  },
  // parts of the template to be computed live
  computed: {
    ...mapState(useSettingsStore, {
      hoverInfo: (store) => store.settings.hoverInfo,
    }),
    olMapReady() {
      return useMapStore().olMapReady;
    },
    olMap() {
      return useMapStore().olMap;
    },
    mapComponent() {
      return useMapStore().component;
    },
    catalogue() {
      return useCatalogueStore().component;
    },
    annotations() {
      return useAnnotationsStore().component;
    },
    loading() {
      return useLoadingStore();
    },
    // info panel should be positioned near the mouse in the quadrant furthest away from the viewport edges
    css() {
      if (!this.mapComponent) {
        return {
          display: 'none',
        };
      }
      const css = {
        left: `${this.pixel[0] + this.offset}px`,
        top: `${this.pixel[1] + this.offset}px`,
        bottom: `${this.mapComponent.height - this.pixel[1] + this.offset}px`,
        right: `${this.mapComponent.width - this.pixel[0] + this.offset}px`,
        display: 'none',
      };
      if (this.pixel[0] < this.mapComponent.width / 2) {
        delete css.right;
      } else {
        delete css.left;
      }
      if (this.pixel[1] < this.mapComponent.height / 2) {
        delete css.bottom;
      } else {
        delete css.top;
      }
      if (this.pixel[0] > 0 && this.enabled) {
        delete css.display;
      }
      return css;
    },
    enabled() {
      return this.hoverInfo && this.annotations?.tool?.name === 'Pan';
    },
  },
  watch: {
    olMapReady: {
      immediate: true,
      handler(ready) {
        if (ready && !this.infoInitialised) {
          this.initialiseInfo();
        }
      },
    },
  },
  mounted() {
    const vm = this;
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
  beforeUnmount() {
    if (this.pointerMoveListener) {
      unByKey(this.pointerMoveListener);
    }
  },
  // methods callable from inside the template
  methods: {
    initialiseInfo() {
      this.pointerMoveListener = this.olMap.on(
        'pointermove',
        this.onPointerMove,
      );
      this.infoInitialised = true;
    },
    // update the panel content
    onPointerMove(event) {
      const vm = this;
      if (event.dragging || !this.enabled) {
        return;
      }
      if (!vm.hoverable || vm.hoverable.length === 0) {
        return;
      }

      const pixel = this.olMap.getEventPixel(event.originalEvent);
      const features = [];
      this.mapComponent.olMap.forEachFeatureAtPixel(pixel, (f, layer) => {
        if (vm.hoverable.includes(layer)) {
          features.push([f, layer]);
        }
      });
      if (features.length > 0) {
        this.features = features;
        this.coordinate = toStringXY(
          this.olMap.getCoordinateFromPixel(pixel),
          3,
        );
        this.pixel = pixel;
      } else {
        // hide when no features
        this.pixel = [0, 0];
        this.features = false;
      }
    },
    selected(f) {
      return this.annotations.selectedFeatures.getArray().includes(f);
    },
    featureInfo(feature, mapLayer) {
      if (this.cachedFeature === feature) {
        return this.cachedFeatureInfo;
      }

      const layer = mapLayer
        ? this.catalogue.getLayer(mapLayer.get('id'))
        : null;

      if (layer?.getFeatureInfo) {
        this.cachedFeatureInfo = layer.getFeatureInfo(feature);
      } else {
        this.cachedFeatureInfo = {
          name: feature.getId(),
          img: false,
          svg: false,
          icon: false,
          comments: false,
        };
      }

      this.cachedFeature = feature;

      return this.cachedFeatureInfo;
    },
  },
};
</script>

<style scoped>
.feature-icon {
  width: 24px;
  height: 24px;
}
</style>
