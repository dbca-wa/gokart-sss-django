<template>
  <div v-cloak id="layers-catalogue" class="tabs-panel">
    <div id="catalogue-filter-container" class="row">
      <div class="columns">
        <div class="row collapse">
          <div class="small-6 columns">
            <select v-model="search" name="select">
              <option value="" selected>All layers</option>
              <option
                v-for="(filter, index) in catalogueFilters"
                :key="index"
                :value="filter[0]"
              >
                {{ filter[1] }}
              </option>
              <option :value="search">Custom search</option>
            </select>
          </div>
          <div class="small-6 columns">
            <input
              id="find-layer"
              v-model="search"
              type="search"
              placeholder="Find a layer"
              autocomplete="off"
            />
          </div>
        </div>
        <div v-show="search.length > 0 && search !== 'basemap'" class="row">
          <div class="columns text-right">
            <label for="switchBaseLayers" class="side-label">Toggle all</label>
          </div>
          <div class="small-2 text-right">
            <div class="switch tiny" title="Toggle all filtered layers">
              <input
                id="ctlgswall"
                class="switch-input"
                title="Toggle all filtered layers"
                type="checkbox"
                @change="toggleAll($event.target.checked, $event)"
              />
              <label class="switch-paddle" for="ctlgswall">
                <span class="show-for-sr">Toggle all</span>
              </label>
            </div>
          </div>
        </div>
        <div v-show="search === 'basemap'" class="row">
          <div class="switch tiny">
            <input
              id="switchBaseLayers"
              v-model="swapBaseLayers"
              class="switch-input"
              type="checkbox"
            />
            <label class="switch-paddle" for="switchBaseLayers">
              <span class="show-for-sr">Switch out base layers</span>
            </label>
          </div>
          <label for="switchBaseLayers" class="side-label"
            >Switch out base layers automatically</label
          >
        </div>
      </div>
    </div>
    <div
      id="catalogue-list-container"
      class="layers-flexibleframe scroller row collapse"
    >
      <div class="columns">
        <div id="layers-catalogue-list">
          <!-- 
          TODO: The below has been replaced by a   
          <div
            v-for="(l, index) in catalogue.getArray()  | orderBy 'name'"
            class="row layer-row"
            @mouseover="preview(l)"
            v-if="
              l.name.toLowerCase().indexOf(search.toLowerCase()) !== -1 ||
              l.id.toLowerCase().indexOf(search.toLowerCase()) !== -1 ||
              containsTag(l.tags, search.toLowerCase())
            "
            :key="index"
            @mouseleave="preview(false)"
            style="margin-left: 0px; margin-right: 0px"
          >             -->
          <div
            v-for="(l, index) in filteredLayers"
            :key="index"
            class="row layer-row"
            style="margin-left: 0px; margin-right: 0px"
            @mouseover="preview(l)"
            @mouseleave="preview(false)"
          >
            <div class="small-10">
              <a
                v-if="editable(l)"
                title="Edit catalogue entry"
                :href="
                  isKBLayer(l)
                    ? `/admin/sss/catalogue/${l.systemid}/change/`
                    : `${env.catalogueAdminService}/admin/catalogue/record/${l.systemid}/change/`
                "
                :target="env.catalogueAdminService"
                class="button tiny secondary float-right short"
                @click.stop.prevent="editResource($event)"
                ><i class="fa fa-pencil"></i
              ></a>
              <div class="layer-title">{{ l.name || l.id }}</div>
            </div>
            <div class="small-2">
              <div class="text-right">
                <div
                  class="switch tiny"
                  :title="
                    getMapLayer(l) === undefined
                      ? 'Add to map'
                      : 'Remove from map'
                  "
                  @click.stop
                >
                  <input
                    id="ctlgsw{{ $index }}"
                    class="switch-input ctlgsw"
                    :checked="getMapLayer(l) !== undefined"
                    type="checkbox"
                    @change="onLayerChange(l, $event.target.checked, $event)"
                  />
                  <label class="switch-paddle" for="ctlgsw{{ $index }}">
                    <span class="show-for-sr">Toggle layer</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div ref="layerdetails" class="hide">
          <div class="layerdetails row" style="z-index: 2">
            <div class="columns small-12">
              <h5>{{ layer.name }}</h5>
              <img v-if="layer.legend" :src="layer.legend" class="cat-legend" />
              <p>{{ layer.abstract }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { debounce } from 'lodash-es';

import Collection from 'ol/Collection';

import View from 'ol/View';

import OverviewMap from 'ol/control/OverviewMap';

import env from '@/config/env';

import { useTour } from '@/composables/useTour';

import {
  getLayerId,
  getIndependentLayerId,
  checkPermission,
  editResource,
} from '@/utils';

import { useCatalogueStore } from '@/stores/catalogue';
import { useLoadingStore } from '@/stores/loading';
import { useMapStore } from '@/stores/map';
import { useActiveStore } from '@/stores/active';

// TODO: Discard if unused (looks unused)
// Vue.filter("lessThan", function (value, length) {
//   return value.length < length;
// });

export default {
  store: {
    screenHeight: 'layout.screenHeight',
    leftPanelHeadHeight: 'layout.leftPanelHeadHeight',
    activeMenu: 'activeMenu',
    activeSubmenu: 'activeSubmenu',
    whoami: 'whoami',
  },
  data: function () {
    return {
      layer: {},
      catalogue: new Collection(),
      swapBaseLayers: true,
      search: '',
      searchAttrs: ['name'],
      overview: false,
      layerDetails: false,
    };
  },
  computed: {
    catalogueFilters() {
      return useCatalogueStore().filters;
    },
    filteredLayers() {
      const search = this.search.toLowerCase();

      return [...this.catalogue.getArray()]
        .sort((a, b) => a.name.localeCompare(b.name))
        .filter((l) => {
          return (
            l.name.toLowerCase().includes(search) ||
            l.id.toLowerCase().includes(search) ||
            this.containsTag(l.tags, search)
          );
        });
    },
    mapReady() {
      return useMapStore().ready;
    },
    olMapReady() {
      return useMapStore().olMapReady;
    },
    map: function () {
      return useMapStore().component;
    },
    active() {
      return useActiveStore().component;
    },
    loading: function () {
      return useLoadingStore();
    },
  },
  watch: {
    mapReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseMapEvents();
        }
      },
    },
    olMapReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseCatalog();
        }
      },
    },
    search: function () {
      this.adjustHeight();
    },
  },
  mounted() {
    var vm = this;
    var catalogueStatus = vm.loading.register(
      'catalogue',
      'Catalogue Component',
    );
    this.catalogue.on('add', function (event) {
      var l = event.element;
      // console.log ("MY L.TYPE");
      // console.log(l.type + ":" + l.identifier);
      l.id = l.id || l.identifier;
      l.name = l.name || l.title;
      l.type = l.type || 'TileLayer';

      if (l.type === 'TileLayer') {
        if (l.legend) {
          if (!l.legend.toLowerCase().startsWith('http')) {
            l.legend = vm.env.catalogueAdminService + l.legend;
          }
        } else {
          l.legend =
            l.service_type === 'WFS'
              ? vm.env.legendSrc + getLayerId(l.id)
              : null;
        }
      }
      l.mapLayerId = l.mapLayerId || l.id;
      if (l.dependentLayers) {
        $.each(l.dependentLayers, function (index, layer) {
          layer.mapLayerId = layer.mapLayerId || layer.id;
        });
      }

      if (l.refresh) {
        vm.map.setRefreshInterval(l, l.refresh);
      }
    });
    catalogueStatus.phaseBegin(
      'gk-init',
      80,
      "Listen 'gk-init' event",
      true,
      true,
    );
    useCatalogueStore().setComponent(vm);
  },
  methods: {
    getLayerId,
    getIndependentLayerId,
    checkPermission,
    editResource,
    initialiseCatalog() {
      const vm = this;
      try {
        vm.catalogue.loadRemoteCatalogue(
          function () {
            //add default layers
            var failedPhase;
            try {
              vm.loading.app.phaseEnd('load_catalogue');

              vm.loading.app.phaseBegin(
                'init_map_layers',
                10,
                'Initialize map layers',
              );
              failedPhase = 'init_map_layers';
              vm.map.initLayers(vm.fixedLayers, vm.store.activeLayers);
              vm.loading.app.phaseEnd('init_map_layers');

              // tell other components map is ready - wait for whoami to be
              // populated first so components that gate on is_internal_dbca
              // (e.g. the IWF weather forecast icon) are always visible when
              // the user is entitled, regardless of network timing.
              vm.loading.app.phaseBegin(
                'gk-init',
                15,
                "Broadcast 'go-init' event",
              );
              failedPhase = 'gk-init';
              $.when(vm._whoamiDeferred).always(function () {
                try {
                  vm.$broadcast('gk-init');
                  vm.loading.app.phaseEnd('gk-init');

                  // after catalogue load trigger a tour
                  vm.loading.app.phaseBegin(
                    'gk-postinit',
                    15,
                    "Broadcast 'go-init' event",
                  );
                  failedPhase = 'gk-postinit';
                  vm.$broadcast('gk-postinit');
                  vm.loading.app.phaseEnd('gk-postinit');

                  vm.loading.app.phaseBegin(
                    'post_init',
                    10,
                    'Post initialization',
                  );
                  failedPhase = 'post-init';
                  vm.store.layout.screenHeight = $(window).height();
                  vm.store.layout.screenWidth = $(window).width();
                  $(window).resize(
                    debounce(function () {
                      if ($(window).height() !== vm.store.layout.screenHeight) {
                        vm.store.layout.screenHeight = $(window).height();
                      }
                      if ($(window).width() !== vm.store.layout.screenWidth) {
                        vm.store.layout.screenWidth = $(window).width();
                      }
                    }, 200),
                  );
                  $('#menu-tab-layers-label').trigger('click');
                  vm.store.activeMenu = 'layers';
                  vm.layers.setup();
                  $('#layers-active-label').trigger('click');
                  vm.store.activeSubmenu = 'active';
                  vm.active.setup();

                  vm.loading.app.phaseEnd('post_init');

                  // If the user has already taken the tour this will not do anything, otherwise it will start the tour.
                  const tour = useTour({
                    settings: this.settings,
                    exporter: this.export,
                    state: this.state,
                  });

                  tour.takeTour();
                } catch (err) {
                  vm.loading.app.phaseFailed(failedPhase, err);
                  throw err;
                }
              });
            } catch (err) {
              //some exception happens
              vm.loading.app.phaseFailed(failedPhase, err);
              throw err;
            }
          },
          function (reason) {
            vm.loading.app.phaseEnd('load_catalogue');
            alert(reason);
          },
        );
      } catch (err) {
        //some exception happens
        vm.loading.app.failed(err);
        throw err;
      }
    },
    initialiseMapEvents() {
      const vm = this;
      vm.catalogueStatus.phaseEnd('gk-init');

      vm.catalogueStatus.phaseBegin(
        'initialize',
        20,
        'Initialize',
        true,
        false,
      );
      $(vm.map.olMap.getTargetElement()).on(
        'mouseleave',
        '.ol-previewmap',
        function () {
          vm.preview(false);
        },
      );
      vm.catalogueStatus.phaseEnd('initialize');
    },
    editable: function (layer) {
      return layer.systemid && this.whoami.editLayer;
    },
    adjustHeight: function () {
      if (this.activeMenu === 'layers' && this.activeSubmenu === 'catalogue') {
        $('#catalogue-list-container').height(
          this.screenHeight -
            this.leftPanelHeadHeight -
            $('#catalogue-filter-container').height(),
        );
      }
    },
    setup: function () {
      this.adjustHeight();
    },
    preview: function (l) {
      if (
        !l ||
        !l.mapLayerId ||
        !l.mapLayerId.includes('resource_tracking_history')
      ) {
        if (this.layer === l) {
          return;
        }
        if (this.layer.preview) {
          this.layer.preview.setMap(null);
        }
        if (!l) {
          this.layer = {};
          return;
        }
        if (!l.preview) {
          l.preview = new OverviewMap({
            className: 'ol-overviewmap ol-previewmap',
            layers: [
              this.map['create' + l.type](
                $.extend({}, l, { refresh: 0, previewLayer: true }),
              ),
            ],
            collapsed: false,
            collapsible: false,
            minRatio: 1,
            maxRatio: 1,
            view: new View({
              projection: 'EPSG:4326',
            }),
          });
        }
        let previewMap =
          l.preview.element.getElementsByClassName('ol-overviewmap-map');
        if (previewMap.length > 0) {
          previewMap[0].style.width = '100%';
          previewMap[0].style.height = '100%';
          previewMap[0].style.border = '0';
          previewMap[0].style.margin = '0';
        }
        l.preview.setMap(this.map.olMap);
        var previewEl = $(l.preview.getOverviewMap().getViewport());
        this.layer = l;
        if (!previewEl.find('.layerdetails').length > 0) {
          this.$nextTick(function () {
            previewEl.prepend(this.$refs.layerdetails.innerHTML);
          });
        }
        let stopeventElement = document.getElementsByClassName(
          'ol-overlaycontainer-stopevent',
        );
        if (stopeventElement.length > 0) {
          stopeventElement[0].style.zIndex = '';
        }
      }
    },
    toggleAll: function (checked) {
      var switches = $(this.$el).find('input.ctlgsw');
      switches.attr('checked', !checked).trigger('click');
    },

    // helper function to simulate a <label> style click on a row
    onToggle: function (index) {
      $(this.$el)
        .find('#ctlgsw' + index)
        .trigger('click');
    },

    // toggle a layer in the Layer Catalogue
    //return true if layer's state is changed; otherwise return false
    onLayerChange: function (layer, checked, event) {
      // console.log("onLayerChange");
      // console.log(layer);

      var vm = this;
      var active = this.active;
      var map = this.map;
      // if layer matches state, return
      if (checked === (map.getMapLayer(layer) !== undefined)) {
        return false;
      }

      // make the layer match the state
      if (checked) {
        if (
          layer &&
          layer.mapLayerId &&
          layer.mapLayerId.includes('resource_tracking_history') &&
          layer.cql_filter === false
        ) {
          alert('Please add a resource to view the history.');
          event.target.checked = false;
          return;
        } else {
          var olLayer = map['create' + layer.type](layer);
          olLayer.setOpacity(layer.opacity || 1);
          if (layer.base) {
            // "Switch out base layers automatically" is enabled, remove
            // all other layers with the "base" option set.
            if (this.swapBaseLayers) {
              active.olLayers.forEach(function (mapLayer) {
                if (vm.getLayer(mapLayer)) {
                  if (mapLayer.get('dependentLayer')) return;
                  if (vm.getLayer(mapLayer).base) {
                    active.removeLayer(mapLayer);
                  }
                }
              });
            }
            // add new base layer to bottom
            map.olMap.getLayers().insertAt(0, olLayer);
          } else {
            map.olMap.addLayer(olLayer);
          }
          this.map.olMap.dispatchEvent(
            this.map.createEvent(this.map, 'addLayer', { mapLayer: olLayer }),
          );
        }
      } else {
        active.removeLayer(map.getMapLayer(layer));
      }
      return true;
    },
    isKBLayer(l) {
      const id = (l.id || '').toLowerCase().trim();
      return id.startsWith('kaartdijin-boodja');
    },

    containsTag(tags, search) {
      for (let tag of tags) {
        if (tag.name.toLowerCase().includes(search)) {
          return true;
        }
      }
      return false;
    },

    // helper to populate the catalogue from a remote service
    loadRemoteCatalogue: function (callback, failedCallback) {
      var vm = this;
      var req = new window.XMLHttpRequest();
      req.withCredentials = true;
      req.onload = function () {
        var checkingLayer = null;
        var layers = [];

        JSON.parse(this.responseText).forEach(function (l) {
          // console.log("JSON LAYERS");
          // console.log(l);
          // overwrite layers in the catalogue with the same identifier
          //let i = 0;
          if (vm.getLayer(l.identifier)) {
            vm.catalogue.remove(vm.getLayer(l.identifier));
            // TODO: The line below was setting a variablt that was then never used
            // i += 1;
          }
          l.systemid = l.id;
          l.id = getIndependentLayerId(l.identifier, env);
          // add the base flag for layers tagged 'basemap'
          l.base = l.tags.some(function (t) {
            return t.name === 'basemap';
          });
          // set the opacity to 50% for layers tagged 'overlaymap'
          if (
            l.tags.some(function (t) {
              return t.name === 'overlaymap';
            })
          ) {
            l.opacity = 0.5;
          }
          // set the live map refresh interval
          if (
            l.tags.some(function (t) {
              return t.name === 'livemap_10min';
            })
          ) {
            l.refresh = 600;
          }
          if (
            l.tags.some(function (t) {
              return t.name === 'livemap_2min';
            })
          ) {
            l.refresh = 120;
          }
          if (!checkingLayer) {
            checkingLayer = l;
          }
          layers.push(l);
        });

        if (checkingLayer) {
          checkPermission(
            vm.env.catalogueAdminService +
              '/admin/catalogue/record/' +
              checkingLayer.systemid +
              '/change/',
            'GET',
            function (allowed) {
              vm.whoami.editLayer = allowed;
              vm.catalogue.extend(layers);
              /*var my_array = vm.catalogue.getArray()
                var arrayLength = my_array.length;
                for (var i = 0; i < arrayLength; i++) {
                alert(my_array[i]['name'] + ", "  + my_array[i]['id']  + ", "  +  my_array[i]['title'] )}*/
              callback();
            },
          );
        } else {
          vm.whoami.editLayer = false;
          vm.catalogue.extend(layers);
          callback();
        }
      };

      req.onerror = function () {
        var msg =
          "Couldn't load layer catalogue!" +
          (req.statusText ? ' (' + req.statusText + ')' : '');
        if (failedCallback) {
          failedCallback(msg);
        } else {
          console.error(msg);
        }
      };
      req.open('GET', '/api/cataloguev2.json');

      req.send();
    },
    getLayer: function (id) {
      // handle openlayers layers as well as raw ids
      if (id && id.get) {
        id = id.get('id');
      }
      console.log(this.catalogue.getArray());
      return this.catalogue.getArray().find(function (layer) {
        return layer.mapLayerId === id;
      });
    },
    getMapLayer: function (id) {
      return this.map.getMapLayer(id);
    },
  },
};
</script>

<style>
.short.button {
  margin: 0px;
}

/* hide preview on tablets and mobile */
@media screen and (max-width: 60em) {
  .ol-previewmap {
    display: none;
  }
}

.ol-previewmap {
  width: 424px;
  height: 100vh;
  z-index: 1;
}

.ol-previewmap .ol-overviewmap-map {
  width: 100%;
  height: 100%;
  border: 0px;
  margin: 0px;
}

div.ol-previewmap.ol-uncollapsible {
  background-color: rgba(51, 61, 70, 0.9);
}

.ol-previewmap .ol-overviewmap-map .ol-overviewmap-box {
  display: none;
}

.cat-legend {
  max-height: 50vh;
}

#cat-loading {
  padding: 0.5em;
  font-style: italic;
  text-align: center;
}

.layerdetails {
  position: absolute;
  background-color: rgba(39, 48, 55, 0.7);
  width: 100%;
  padding-bottom: 0.5em;
}

.layerdetails p {
  white-space: pre-wrap;
  font-size: 12px;
}
</style>
