<template>
  <form
    id="get_weatherforecast"
    name="weatherforecast"
    action="/weatherforecast"
    method="post"
    target="weatherforecast"
  >
    <input id="weatherforecast_data" type="hidden" name="data" />
  </form>
</template>

<script>
import { mapState } from 'pinia';

import Feature from 'ol/Feature';
import Collection from 'ol/Collection';

import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';

import Style from 'ol/style/Style';
import Icon from 'ol/style/Icon';

import Draw from 'ol/interaction/Draw';

import Point from 'ol/geom/Point';

import { submitForm } from '@/utils';

import env from '@/config/env';

import weatherForecastSvg from '@/assets/images/weather-forecast.svg';
import pinSvg from '@/assets/images/pin.svg';

import { useLoadingStore } from '@/stores/loading';
import { useMapStore } from '@/stores/map';
import { useAnnotationsStore } from '@/stores/annotations';
import { useWeatherForecastStore } from '@/stores/weatherForecast';
import { useUserStore } from '@/stores/user';

export default {
  setup() {
    return {
      weatherForecastSvg,
      pinSvg,
    };
  },
  data() {
    return {
      weatherforecastTool: null,
      overlay: null,
      features: null,
      style: null,
      source: null,
      forecastTool: {},
      forecastTools: [
        {
          toolid: 'incident-weather-forecast',
          title: 'Incident Weather Forecast',
          icon: weatherForecastSvg,
        },
      ],
    };
  },
  // parts of the template to be computed live
  computed: {
    ...mapState(useUserStore, {
      whoami: (store) => store.whoami,
    }),
    loading() {
      return useLoadingStore();
    },
    mapReady() {
      return useMapStore().ready;
    },
    map() {
      return useMapStore()?.component;
    },
    annotationsReady() {
      return useAnnotationsStore().ready;
    },
    annotations() {
      return useAnnotationsStore()?.component;
    },
    isControlSelected() {
      if (this.annotations) {
        return this.annotations.tool === this.weatherforecastTool;
      } else {
        return false;
      }
    },
    tools() {
      return this.whoami.isInternalDBCA ? this.forecastTools : [];
    },
  },
  watch: {
    annotationsReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseWeatherForecast();
        }
      },
    },
    isControlSelected(newValue) {
      if (newValue) {
        this.overlay.setMap(this.map.olMap);
      } else {
        this.overlay.setMap(null);
      }
    },
  },
  mounted() {
    useWeatherForecastStore().setComponent(this);
  },
  // methods callable from inside the template
  methods: {
    initialiseWeatherForecast() {
      const vm = this;
      vm.features = new Collection();
      vm.features.on('add', (event) => {
        vm.getWeatherForecast(event.element.getGeometry().getCoordinates());
      });
      vm.style = new Style({
        image: new Icon({
          src: pinSvg,
          anchorOrigin: 'bottom-left',
          anchorXUnits: 'pixels',
          anchorYUnits: 'pixels',
          anchor: [8, 0],
        }),
      });
      vm.source = new VectorSource({
        features: vm.features,
      });
      vm.overlay = new VectorLayer({
        source: vm.source,
        style: vm.style,
      });

      //initialize the overlay and interactions
      const weatherforecastInter = new Draw({
        source: vm.source,
        type: 'Point',
        style: vm.style,
      });

      weatherforecastInter.on('drawend', () => {
        vm.features.clear();
      });

      vm.weatherforecastTool = {
        name: 'WeatherForecast',
        keepSelection: true,
        interactions: [weatherforecastInter],
      };

      vm.annotations.tools.push(this.weatherforecastTool);
    },
    /**
     * @param {boolean} enable
     */
    toggleTool(enable) {
      if (!this.weatherforecastTool) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else if (
        enable === true &&
        this.annotations.tool === this.weatherforecastTool
      ) {
        //already enabled
      } else if (
        enable === false &&
        this.annotations.tool !== this.weatherforecastTool
      ) {
        //already disabled
      } else if (this.annotations.tool === this.weatherforecastTool) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else {
        this.annotations.setTool(this.weatherforecastTool);
      }
    },
    selectTool(tool) {
      if (this.forecastTool === tool) {
        return;
      }
      this.forecastTool = tool;
    },
    isToolActivated() {
      return this.isControlSelected;
    },
    /**
     * @param {import("ol/coordinate").Coordinate} coordinate
     */
    setPosition(coordinate) {
      this.features.clear();
      this.features.push(new Feature({ geometry: new Point(coordinate) }));
    },
    submitWeatherForecast(coordinate, position) {
      const requestData = {
        point: coordinate,
        position,
        forecast_url: env.weatherForecastUrl,
      };

      $('#weatherforecast_data').val(JSON.stringify(requestData));

      submitForm(
        'get_weatherforecast',
        {
          width: Math.min(screen.width, 1890),
          height: Math.min(screen.height, 1060),
        },
        true,
      );
    },
    /**
     * @param {any} coordinate
     */
    getWeatherForecast(coordinate) {
      this.map.getPosition(coordinate, (position) => {
        this.submitWeatherForecast(coordinate, position);
      });
    },
  },
};
</script>
