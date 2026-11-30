<template>
  <div hidden />
</template>

<script>
// TODO: Does this need to be a component at all? Looks more like a service script
// Consider moving to something like services/featureDetail.js

import Interaction from 'ol/interaction/Interaction';

import { click } from 'ol/events/condition';

import env from '@/config/env';

import { getLayerUrl, getDetailLayerId, editResource } from '@/utils';

import featureInfoSvg from '@/assets/images/feature_info.svg';
import previousSvg from '@/assets/images/previous.svg';
import nextSvg from '@/assets/images/next.svg';

const icons = import.meta.glob('@/assets/images/*.svg', {
  eager: true,
  import: 'default',
});

import { useLoadingStore } from '@/stores/loading';
import { useAnnotationsStore } from '@/stores/annotations';
import { useCatalogueStore } from '@/stores/catalogue';
import { useWeatherOutlookStore } from '@/stores/weatherOutlook';
import { useActiveStore } from '@/stores/active';
import { useMapStore } from '@/stores/map';
import { useDialogueStore } from '@/stores/dialogue';
import { useFeatureDetailStore } from '@/stores/featureDetail';

export default {
  setup() {
    return {
      featureInfoSvg,
    };
  },
  data: function () {
    return {
      layer: {},
      layers: [],
      featureInfoLayer: null,
      showLayers: false,
      warning: false,
      featureProcessing: false,
    };
  },
  // parts of the template to be computed live
  computed: {
    loading: function () {
      return useLoadingStore();
    },
    annotations: function () {
      return useAnnotationsStore().component;
    },
    mapReady() {
      return useMapStore().ready;
    },
    map: function () {
      return useMapStore().component;
    },
    catalogueReady() {
      return useCatalogueStore().ready;
    },
    catalogue: function () {
      return useCatalogueStore().component;
    },
    featureDetailReady() {
      return this.mapReady && this.catalogueReady;
    },
    weatheroutlook: function () {
      return useWeatherOutlookStore().component;
    },
    activeReady() {
      return useActiveStore().ready;
    },
    active: function () {
      return useActiveStore().component;
    },
    dialog: function () {
      return useDialogueStore().component;
    },
    enabled: function () {
      return this.layers.length > 0;
    },
    isControlSelected: function () {
      if (this.annotations) {
        return (
          !this.warning && this.annotations.tool === this._featuredetailTool
        );
      } else {
        return false;
      }
    },
    tools: function () {
      return this.layers;
    },
  },
  watch: {
    // 'active.olLayers': function () {
    //   this.setFeatureInfoLayer();
    // },
    featureDetailReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseFeatureDetail();
        }
      },
    },
  },
  mounted() {
    var vm = this;
    vm.featureDetailStatus = vm.loading.register(
      'featuredetail',
      'Feature Detail Component',
    );

    vm.featureDetailStatus.phaseBegin(
      'gk-init',
      80,
      "Listen 'gk-init' event",
      true,
      true,
    );
    useFeatureDetailStore().setComponent(vm);
  },
  // methods callable from inside the template
  methods: {
    initialiseFeatureDetail() {
      const vm = this;
      vm.featureDetailStatus.phaseEnd('gk-init');

      vm.featureDetailStatus.phaseBegin(
        'initialize',
        20,
        'Initialize',
        true,
        false,
      );

      vm.catalogue.catalogue.forEach(function (layer) {
        if (
          layer.tags &&
          layer.tags.some(function (o) {
            return o.name === 'detail_link' || o.name === 'detail_dialog';
          })
        ) {
          const iconName = layer.id.replace(':', '-').toLowerCase() + '.svg';
          layer.icon = icons[`/src/assets/images/${iconName}`];
          layer.title = layer.name || layer.id;
          layer.toolid = 'feauterdetail-' + layer.id.replace(':', '-');
          vm.layers.splice(0, 0, layer);
        }
      });
      vm.featureInfoLayer = {
        id: null,
        icon: featureInfoSvg,
        title: 'Identity Tool',
        toolid: 'featuredetail-vectorlayer-top',
      };
      vm.layers.push(vm.featureInfoLayer);

      vm.setFeatureInfoLayer();
      vm.map.olMap.on('removeLayer', function () {
        vm.setFeatureInfoLayer();
      });
      vm.map.olMap.on('addLayer', function () {
        vm.setFeatureInfoLayer();
      });
      vm.map.olMap.on('changeLayerOrder', function () {
        vm.setFeatureInfoLayer();
      });

      if (vm.layers.length) {
        vm.layer = vm.layers[0];

        var featuredetailInter = new Interaction({
          handleEvent: function (browserEvent) {
            if (!click(browserEvent)) {
              return true;
            }
            if (vm.layer.id === null) {
              //no vector layer
              return;
            }
            var topLeft = vm.map.olMap.getCoordinateFromPixel(
              browserEvent.pixel.map(function (d) {
                return d - 10;
              }),
            );
            var bottomRight = vm.map.olMap.getCoordinateFromPixel(
              browserEvent.pixel.map(function (d) {
                return d + 10;
              }),
            );

            var bbox =
              '&bbox=' +
              bottomRight[1] +
              ',' +
              topLeft[0] +
              ',' +
              topLeft[1] +
              ',' +
              bottomRight[0] +
              ',urn:ogc:def:crs:EPSG:4326';
            var url;
            url = getLayerUrl(vm.layer.id, vm.env);
            if (
              vm.layer !== vm.featureInfoLayer &&
              vm.layer.tags &&
              vm.layer.tags.some(function (o) {
                return o.name === 'detail_link';
              })
            ) {
              url =
                url +
                '/wfs?service=wfs&version=2.0&request=GetFeature&count=1&outputFormat=application%2Fjson&typeNames=' +
                getDetailLayerId(vm.layer.id, env) +
                bbox;
            } else {
              url =
                url +
                '/wfs?service=wfs&version=2.0&request=GetFeature&outputFormat=application%2Fjson&typeNames=' +
                getDetailLayerId(vm.layer.id, env) +
                bbox;
            }
            var isOpen = $('#userdialog').is(':visible');
            if (!isOpen && !vm.featureProcessing) {
              vm.featureProcessing = true;
              $.ajax({
                url: url,
                dataType: 'json',
                success: function (response) {
                  if (response.totalFeatures < 1) {
                    vm.warning = true;
                    vm.featureProcessing = false;
                    return;
                  }

                  vm.warning = false;
                  if (
                    vm.layer.tags &&
                    vm.layer.tags.some(function (o) {
                      return o.name === 'detail_link';
                    })
                  ) {
                    if (response.features[0].properties['url']) {
                      editResource(
                        browserEvent,
                        null,
                        response.features[0].properties['url'],
                        vm.layer.id,
                        true,
                      );
                    }
                  } else {
                    var messages = [];
                    $.each(
                      response.features[0].properties,
                      function (key, value) {
                        if (['ogc_fid', 'md5_rowhash'].indexOf(key) >= 0) {
                          vm.featureProcessing = false;
                          return;
                        }
                        if (vm.dialog.isLink(value)) {
                          messages.push([
                            [key, 3, { class: 'detail_name' }],
                            [
                              value,
                              9,
                              {
                                type: 'link',
                                class: 'detail_value',
                                target: vm.layer.id + '.' + key,
                              },
                            ],
                          ]);
                        } else {
                          messages.push([
                            [key, 3, { class: 'detail_name' }],
                            [value, 9, { class: 'detail_value' }],
                          ]);
                        }
                      },
                    );
                    var footer = null;
                    var index = 1;
                    var moveFeature = function (forward) {
                      if (forward) {
                        if (index < response.totalFeatures) {
                          index += 1;
                        } else {
                          index = 1;
                        }
                      } else {
                        if (index > 1) {
                          index -= 1;
                        } else {
                          index = response.totalFeatures;
                        }
                      }
                      //show current feature's property
                      var propertyIndex = 0;
                      var vm = this;
                      $.each(
                        response.features[index - 1].properties,
                        function (key, value) {
                          if (['ogc_fid', 'md5_rowhash'].indexOf(key) >= 0) {
                            vm.featureProcessing = false;
                            return;
                          }
                          vm.messages[propertyIndex][1][0] = value;
                          propertyIndex += 1;
                        },
                      );
                      this.footer[0][2][0] =
                        index + '/' + response.totalFeatures;
                      this.rerend();
                    };
                    if (response.totalFeatures > 1) {
                      footer = [
                        [
                          ['', 4],
                          [
                            previousSvg,
                            1,
                            {
                              type: 'img',
                              style: 'text-align:center;',
                              title: 'Previous',
                              click: function () {
                                moveFeature.call(this, false);
                              },
                            },
                          ],
                          [
                            index + '/' + response.totalFeatures,
                            2,
                            {
                              style: 'text-align:center;',
                            },
                          ],
                          [
                            nextSvg,
                            1,
                            {
                              type: 'img',
                              style: 'text-align:center;',
                              title: 'Next',
                              click: function () {
                                moveFeature.call(this, true);
                              },
                            },
                          ],
                          ['', 4],
                        ],
                      ];
                    }
                    vm.dialog.show({
                      title: vm.layer.title,
                      messages: messages,
                      footer: footer,
                    });
                  }
                  vm.featureProcessing = false;
                },
                error: function (xhr, status, message) {
                  vm.warning = true;
                  vm.featureProcessing = false;
                  alert(xhr.status + ' : ' + (xhr.responseText || message));
                },
                xhrFields: {
                  withCredentials: true,
                },
              });
            }
            return false;
          },
        });

        vm._featuredetailTool = {
          name: 'FeatureDetail',
          keepSelection: true,
          interactions: [featuredetailInter],
        };

        vm.annotations.tools.push(vm._featuredetailTool);
      }

      vm.featureDetailStatus.phaseEnd('initialize');
    },
    toggleTool: function (enable) {
      this.warning = false;
      if (!this._featuredetailTool) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else if (
        enable === true &&
        this.annotations.tool === this._featuredetailTool
      ) {
        //already enabled
        return;
      } else if (
        enable === false &&
        this.annotations.tool !== this._featuredetailTool
      ) {
        //already disabled
        return;
      } else if (this.annotations.tool === this._featuredetailTool) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else {
        this.annotations.setTool(this._featuredetailTool);
        if (this.layer !== this.featureInfoLayer) {
          // show layer if not show;enable layer, if disabled
          var mapLayer = this.map.getMapLayer(this.layer);
          if (!mapLayer) {
            this.catalogue.onLayerChange(this.layer, true);
          } else if (this.active.isHidden(mapLayer)) {
            this.active.toggleHidden(mapLayer);
          }
        }
      }
    },
    selectTool: function (l) {
      if (this.layer === l) {
        return;
      }
      /*
        if (this.layer) {
            //remove the preivouse selected layer from map
            var mapLayer = this.map.getMapLayer(this.layer)
            if (mapLayer) {
              this.catalogue.onLayerChange(this.layer, false)
            }
        }
        */
      this.layer = l;
      this.warning = false;
      if (this.isControlSelected) {
        // enable resource bfrs layer, if disabled
        var mapLayer = this.map.getMapLayer(this.layer);
        if (!mapLayer) {
          this.catalogue.onLayerChange(this.layer, true);
        } else if (this.active.isHidden(mapLayer)) {
          this.active.toggleHidden(mapLayer);
        }
      }
    },
    isToolActivated: function () {
      return this.isControlSelected;
    },
    isToolWarning: function () {
      return this.warning;
    },
    setFeatureInfoLayer: function () {
      var vm = this;
      vm.featureInfoLayer['id'] = null;
      vm.featureInfoLayer['title'] = 'No Active Vector Layer';
      $.each(this.active.olLayers, function (index, layer) {
        layer = vm.active.getLayer(layer.get('id'));
        if (layer && layer.service_type && layer.service_type === 'WFS') {
          vm.featureInfoLayer['id'] = layer['id'];
          vm.featureInfoLayer['title'] = layer['title'];
          return false;
        }
        if (layer && layer.type && layer.type === 'WFSLayer') {
          vm.featureInfoLayer['id'] = layer['id'];
          vm.featureInfoLayer['title'] = layer['title'];
          return false;
        }
      });
    },
  },
};
</script>
