<template>
  <!-- TODO confirm correcting attribute name here has no unintended side effects <div istyle="display:none"> -->
  <div style="display: none">
    <input
      id="map-search"
      class="map-control"
      title="Search the map for any of the following. &#10;&#10;Places/Addresses, e.g.:&#10;- 17 Dick Perry Avenue, Kensington&#10;- Upper Swan, Western Australia&#10;&#10;Coordinates, e.g.:&#10;- 32.00858S 115.53978E&#10;- 115d 38m 58.0s E, 33d 20m 52.8s S&#10;- 115:38:58.0 E, 33:20:52.8 S&#10;- 115° 38′ 58.0″ E, 33° 20′ 52.8″ S&#10;&#10;Map Grid of Australia UTM coordinates, e.g.:&#10;- MGA 50 718776E 6190981N&#10;- MGA50 3816452&#10;&#10;Forestry Department/Pilbara grid references, e.g.:&#10;- FD ET 79&#10;- PIL AF50"
      placeholder="Search (places, °, MGA, FD)"
      @keyup.enter="runSearch"
    />
    <button
      id="map-search-button"
      class="map-control"
      type="button"
      @click="runSearch"
    >
      <i class="fa fa-search"></i>
    </button>
  </div>
</template>

<script>
import Feature from 'ol/Feature';
import Collection from 'ol/Collection';

import Point from 'ol/geom/Point';

import Control from 'ol/control/Control';

import Style from 'ol/style/Style';
import Text from 'ol/style/Text';
import Fill from 'ol/style/Fill';
import Stroke from 'ol/style/Stroke';
import Circle from 'ol/style/Circle';

import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';

import { containsCoordinate } from 'ol/extent';

import env from '@/config/env';
import { WA_BBOX, PERTH_COORDINATES } from '@/config/appData';

import { getLayerUrl } from '@/utils';

import { useMapStore } from '@/stores/map';
import { useAnnotationsStore } from '@/stores/annotations';
import { useWeatherOutlookStore } from '@/stores/weatherOutlook';
import { useWeatherForecastStore } from '@/stores/weatherForecast';
import { useSearchStore } from '@/stores/search';

export default {
  data() {
    return {
      style: null,
      features: null,
      source: null,
      overlay: null,
      searchInitialised: false,
      /** @type {((method: string, coords: number[], name: string) => boolean) | null} */
      setSearchPointFunction: null,
    };
  },
  computed: {
    mapComponent() {
      return useMapStore().component;
    },
    olMap() {
      return useMapStore().olMap;
    },
    olMapReady() {
      return useMapStore().olMapReady;
    },
    annotations() {
      return useAnnotationsStore().component;
    },
    weatherOutlook() {
      return useWeatherOutlookStore().component;
    },
    weatherForecast() {
      return useWeatherForecastStore().component;
    },
  },
  watch: {
    olMapReady: {
      handler(ready) {
        if (ready) {
          this.initialiseSearch();
        }
      },
    },
  },
  // TODO: During functional testing:
  // - Evaluate using markRaw() for OpenLayers objects (features, source,
  //   overlay) to prevent unwanted Vue reactivity/proxying.
  // - Test all supported search coordinate formats: decimal degrees,
  //   DMS, MGA/UTM, Forestry Department (FD), and Pilbara (PIL) grids.
  // - Verify coordinate normalization, map animation, and marker placement
  //   use the correct map projection.
  mounted() {
    this.style = function (feature) {
      return new Style({
        image: new Circle({
          radius: 5,
          fill: new Fill({
            color: 'rgb(255, 255, 255)',
          }),
          stroke: new Stroke({
            width: 2,
            color: 'rgb(114, 193, 0)',
          }),
        }),
        text: new Text({
          offsetX: 12,
          text: feature.get('name'),
          textAlign: 'left',
          font: '12px Helvetica,Roboto,Arial,sans-serif',
          stroke: new Stroke({
            color: '#fff',
            width: 4,
          }),
        }),
      });
    };

    this.features = new Collection();
    this.source = new VectorSource({
      features: this.features,
    });
    this.overlay = new VectorLayer({
      source: this.source,
      style: this.style,
    });
    useSearchStore().setComponent(this);
    if (this.olMapReady) {
      this.initialiseSearch();
    }
  },
  methods: {
    initialiseSearch() {
      if (
        this.searchInitialised ||
        !this.overlay ||
        !this.mapComponent?.mapControls ||
        !this.olMap
      ) {
        return;
      }

      this.mapComponent.mapControls.search = {
        enabled: false,
        controls: [
          new Control({
            element: $('#map-search').get(0),
            target: $('#external-controls').get(0),
          }),
          new Control({
            element: $('#map-search-button').get(0),
            target: $('#external-controls').get(0),
          }),
        ],
      };

      this.overlay.setMap(this.olMap);
      this.searchInitialised = true;
    },
    clearSearchPoint() {
      this.features.clear();
    },
    setSearchPointFunc(func) {
      this.setSearchPointFunction = func;
    },
    runSearch() {
      const vm = this;
      const { mapComponent } = this;
      $('#map-search, #map-search-button').removeClass('alert success');
      const query = $('#map-search').val();
      if (!query) {
        this.clearSearchPoint();
        return;
      }

      const victory = (searchMethod, coords, name, updateName) => {
        $('#map-search, #map-search-button').addClass('success');
        const coordinate =
          Array.isArray(coords) && Array.isArray(coords[0])
            ? coords[0]
            : coords;
        mapComponent.animate(coordinate);
        if (updateName) {
          $('#map-search').val(updateName);
        }
        if (
          vm.weatherOutlook &&
          vm.annotations.tool &&
          vm.annotations.tool?.name === 'WeatherOutlook'
        ) {
          //weather outlook tool is activated.
          vm.weatherOutlook.setPosition(coordinate);
        } else if (
          vm.weatherForecast &&
          vm.annotations.tool &&
          vm.annotations.tool?.name === 'WeatherForecast'
        ) {
          //weather forecast tool is activated.
          vm.weatherForecast.setPosition(coordinate);
        } else if (
          !vm.setSearchPointFunction ||
          !vm.setSearchPointFunction(searchMethod, coordinate, name)
        ) {
          vm.features.clear();
          vm.features.push(
            new Feature({
              geometry: new Point(coordinate),
              name,
            }),
          );
        }
      };

      const failure = () => {
        $('#map-search, #map-search-button').addClass('alert');
      };

      // check for EPSG:4326 coordinates
      const dms = mapComponent.parseDMSString(query);
      if (dms) {
        victory('DMS', dms, query);
        return;
      }

      // check for MGA coordinates
      const mga = mapComponent.parseMGAString(query);
      if (mga) {
        victory('MGA', mga.coords, mapComponent.getMGA(mga.coords));
        return;
      }

      // check for Grid Reference
      const gd = mapComponent.parseGridString(query);
      if (gd) {
        if (gd.gridType === 'FD') {
          this.queryFD(`${gd.gridNorth} ${gd.gridEast}`, victory, failure);
        } else {
          this.queryPIL(gd.gridNorth + gd.gridEast, victory, failure);
        }
        return;
      }

      // failing all that, ask mapbox
      this.queryGeocode(query, victory, failure);
    },
    queryFD(fdStr, victory, failure) {
      const layerId = env.fdGridPointsMappingLayer;
      $.ajax({
        url: `${getLayerUrl(layerId, env)}/wfs?${$.param({
          version: '1.1.0',
          service: 'WFS',
          request: 'GetFeature',
          outputFormat: 'application/json',
          srsname: 'EPSG:4326',
          typename: layerId,
          cql_filter: `(FDGRID = '${fdStr}')`,
        })}`,
        dataType: 'json',
        xhrFields: {
          withCredentials: true,
        },
        success(data) {
          if (data.features.length) {
            victory('FD', data.features[0].geometry.coordinates, `FD ${fdStr}`);
          } else {
            failure(`No Forest Department Grid reference found for ${fdStr}`);
          }
        },
      });
    },
    queryPIL(pilStr, victory, failure) {
      const layerId = env.pilbaraGrid10kmMappingLayer;
      $.ajax({
        url: `${getLayerUrl(layerId, env)}/wfs?${$.param({
          version: '1.1.0',
          service: 'WFS',
          request: 'GetFeature',
          outputFormat: 'application/json',
          srsname: 'EPSG:4326',
          typename: layerId,
          cql_filter: `(grid = '${pilStr}')`,
        })}`,
        dataType: 'json',
        xhrFields: {
          withCredentials: true,
        },
        success(data) {
          if (data.features.length) {
            victory(
              'PIL',
              data.features[0].geometry.coordinates,
              `PIL ${pilStr}`,
            );
          } else {
            failure(`No Pilbara Grid reference found for ${pilStr}`);
          }
        },
      });
    },
    queryGeocode(geoStr, victory, failure) {
      let center = this.mapComponent.getCenter();
      if (!containsCoordinate(WA_BBOX, center)) {
        center = PERTH_COORDINATES;
      }
      $.ajax({
        url: `/api/mapbox.json?${$.param({
          geo_str: encodeURIComponent(geoStr),
          country: 'au',
          //types: 'country,region,postcode,place,locality,address',
          proximity: `${center[0]},${center[1]}`,
        })}`,
        method: 'GET',
        dataType: 'json',
        success(data) {
          if (data.features.length) {
            const feature =
              data.features.find((candidate) =>
                containsCoordinate(WA_BBOX, candidate.center),
              ) ?? data.features[0];

            victory(
              'GEOCODE',
              feature.center,
              feature.text,
              feature.place_name,
            );
          } else {
            failure(`No location match found for ${geoStr}`);
          }
        },
      });
    },
  },
};
</script>

<style>
#map-search.alert,
#map-search-button.alert {
  background-color: rgba(125, 47, 34, 0.7);
}

#map-search:hover.alert,
#map-search-button:hover.alert {
  background-color: rgba(125, 47, 34, 0.9);
}

#map-search.success,
#map-search-button.success {
  background-color: rgba(53, 94, 26, 0.7);
}

#map-search:hover.success,
#map-search-button:hover.success {
  background-color: rgba(53, 94, 26, 0.9);
}
</style>
