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

import { useLoadingStore } from '@/stores/loading';
import { useAnnotationsStore } from '@/stores/annotations';
import { useCatalogueStore } from '@/stores/catalogue';
import { useWeatherOutlookStore } from '@/stores/weatherOutlook';
import { useActiveStore } from '@/stores/active';
import { useMapStore } from '@/stores/map';
import { useDialogueStore } from '@/stores/dialogue';
import { useFeatureDetailStore } from '@/stores/featureDetail';

/**
 * @typedef {object} DialogInstance
 * @property {Array<Array<Array<unknown>>>} messages
 * @property {Array<Array<Array<unknown>>>} footer
 * @property {() => void} rerend
 */

export default {
  data() {
    return {
      layer: {},
      layers: [],
      featureInfoLayer: null,
      showLayers: false,
      warning: false,
      featureProcessing: false,
      featureDetailStatus: null,
      featureDetailTool: null,
    };
  },
  // parts of the template to be computed live
  computed: {
    loading() {
      return useLoadingStore();
    },
    annotations() {
      return useAnnotationsStore().component;
    },
    mapReady() {
      return useMapStore().ready;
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
    featureDetailReady() {
      return this.mapReady && this.catalogueReady;
    },
    weatheroutlook() {
      return useWeatherOutlookStore().component;
    },
    activeReady() {
      return useActiveStore().ready;
    },
    active() {
      return useActiveStore().component;
    },
    dialog() {
      return useDialogueStore().component;
    },
    enabled() {
      return this.layers.length > 0;
    },
    isControlSelected() {
      if (this.annotations) {
        return (
          !this.warning && this.annotations.tool === this.featureDetailTool
        );
      } else {
        return false;
      }
    },
    tools() {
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
    const vm = this;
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

      const icons = import.meta.glob('@/assets/images/*.svg', {
        eager: true,
        import: 'default',
      });

      vm.catalogue.catalogue.forEach((layer) => {
        if (
          layer.tags &&
          layer.tags.some((o) => {
            return o.name === 'detail_link' || o.name === 'detail_dialog';
          })
        ) {
          const iconName = `${layer.id.replace(':', '-').toLowerCase()}.svg`;

          layer.icon = icons[`/src/assets/images/${iconName}`];
          layer.title = layer.name || layer.id;
          layer.toolid = `featuredetail-${layer.id.replace(':', '-')}`;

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
      vm.map.olMap.on('removeLayer', () => {
        vm.setFeatureInfoLayer();
      });
      vm.map.olMap.on('addLayer', () => {
        vm.setFeatureInfoLayer();
      });
      vm.map.olMap.on('changeLayerOrder', () => {
        vm.setFeatureInfoLayer();
      });

      if (vm.layers.length) {
        [vm.layer] = vm.layers;

        const featuredetailInter = new Interaction({
          handleEvent(browserEvent) {
            if (!click(browserEvent)) {
              return true;
            }
            if (vm.layer.id === null) {
              //no vector layer
              return true;
            }
            const topLeft = vm.map.olMap.getCoordinateFromPixel(
              browserEvent.pixel.map((d) => {
                return d - 10;
              }),
            );
            const bottomRight = vm.map.olMap.getCoordinateFromPixel(
              browserEvent.pixel.map((d) => {
                return d + 10;
              }),
            );

            const bbox = `&bbox=${bottomRight[1]},${topLeft[0]},${topLeft[1]},${
              bottomRight[0]
            },urn:ogc:def:crs:EPSG:4326`;
            let url;
            url = getLayerUrl(vm.layer.id, env);
            if (
              vm.layer !== vm.featureInfoLayer &&
              vm.layer.tags &&
              vm.layer.tags.some((o) => {
                return o.name === 'detail_link';
              })
            ) {
              url = `${
                url
              }/wfs?service=wfs&version=2.0&request=GetFeature&count=1&outputFormat=application%2Fjson&typeNames=${getDetailLayerId(
                vm.layer.id,
                env,
              )}${bbox}`;
            } else {
              url = `${
                url
              }/wfs?service=wfs&version=2.0&request=GetFeature&outputFormat=application%2Fjson&typeNames=${getDetailLayerId(
                vm.layer.id,
                env,
              )}${bbox}`;
            }
            const isOpen = $('#userdialog').is(':visible');
            if (!isOpen && !vm.featureProcessing) {
              vm.featureProcessing = true;
              $.ajax({
                url,
                dataType: 'json',
                success(response) {
                  if (response.totalFeatures < 1) {
                    vm.warning = true;
                    vm.featureProcessing = false;
                    return;
                  }

                  vm.warning = false;
                  if (
                    vm.layer.tags &&
                    vm.layer.tags.some((o) => {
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
                    const messages = [];
                    for (const [key, value] of Object.entries(
                      response.features[0].properties,
                    )) {
                      if (['ogc_fid', 'md5_rowhash'].includes(key)) {
                        continue;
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
                              target: `${vm.layer.id}.${key}`,
                            },
                          ],
                        ]);
                      } else {
                        messages.push([
                          [key, 3, { class: 'detail_name' }],
                          [value, 9, { class: 'detail_value' }],
                        ]);
                      }
                    }
                    let footer = null;
                    let index = 1;
                    /**
                     * @this {DialogInstance}
                     * @param {boolean} forward
                     */
                    const moveFeature = function (forward) {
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
                      let propertyIndex = 0;

                      for (const [key, value] of Object.entries(
                        response.features[index - 1].properties,
                      )) {
                        if (['ogc_fid', 'md5_rowhash'].includes(key)) {
                          continue;
                        }
                        // TODO: Verify that all returned features have identical property keys
                        // and ordering. Navigation currently updates values by array index.
                        this.messages[propertyIndex][1][0] = value;
                        propertyIndex += 1;
                      }

                      this.footer[0][2][0] = `${index}/${response.totalFeatures}`;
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
                              click() {
                                moveFeature.call(this, false);
                              },
                            },
                          ],
                          [
                            `${index}/${response.totalFeatures}`,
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
                              click() {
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
                      messages,
                      footer,
                    });
                  }
                  vm.featureProcessing = false;
                },
                error(xhr, status, message) {
                  vm.warning = true;
                  vm.featureProcessing = false;
                  alert(`${xhr.status} : ${xhr.responseText || message}`);
                },
                xhrFields: {
                  withCredentials: true,
                },
              });
            }
            return false;
          },
        });

        vm.featureDetailTool = {
          name: 'FeatureDetail',
          keepSelection: true,
          interactions: [featuredetailInter],
        };

        vm.annotations.tools.push(vm.featureDetailTool);
      }

      vm.featureDetailStatus.phaseEnd('initialize');
    },
    toggleTool(enable) {
      this.warning = false;
      if (!this.featureDetailTool) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else if (
        enable === true &&
        this.annotations.tool === this.featureDetailTool
      ) {
        //already enabled
      } else if (
        enable === false &&
        this.annotations.tool !== this.featureDetailTool
      ) {
        //already disabled
      } else if (this.annotations.tool === this.featureDetailTool) {
        this.annotations.setTool(this.annotations.currentTool, true);
      } else {
        this.annotations.setTool(this.featureDetailTool);
        if (this.layer !== this.featureInfoLayer) {
          // show layer if not show;enable layer, if disabled
          const mapLayer = this.map.getMapLayer(this.layer);
          if (!mapLayer) {
            this.catalogue.onLayerChange(this.layer, true);
          } else if (this.active.isHidden(mapLayer)) {
            this.active.toggleHidden(mapLayer);
          }
        }
      }
    },
    selectTool(l) {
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
        const mapLayer = this.map.getMapLayer(this.layer);
        if (!mapLayer) {
          this.catalogue.onLayerChange(this.layer, true);
        } else if (this.active.isHidden(mapLayer)) {
          this.active.toggleHidden(mapLayer);
        }
      }
    },
    isToolActivated() {
      return this.isControlSelected;
    },
    isToolWarning() {
      return this.warning;
    },
    setFeatureInfoLayer() {
      const vm = this;
      vm.featureInfoLayer['id'] = null;
      vm.featureInfoLayer['title'] = 'No Active Vector Layer';
      $.each(this.active.olLayers, (index, layer) => {
        const activeLayer = vm.active.getLayer(layer.get('id'));
        if (
          activeLayer &&
          activeLayer.service_type &&
          activeLayer.service_type === 'WFS'
        ) {
          vm.featureInfoLayer['id'] = activeLayer['id'];
          vm.featureInfoLayer['title'] = activeLayer['title'];
          return false;
        }
        if (
          activeLayer &&
          activeLayer.type &&
          activeLayer.type === 'WFSLayer'
        ) {
          vm.featureInfoLayer['id'] = activeLayer['id'];
          vm.featureInfoLayer['title'] = activeLayer['title'];
          return false;
        }
      });
    },
  },
};
</script>
