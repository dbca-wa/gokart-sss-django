<template>
  <div
    id="active-layer-legends"
    class="reveal"
    data-reveal
    data-v-offset="0px"
    data-overlay="false"
    data-close-on-esc="false"
    data-close-on-click="false"
  >
    <!-- TODO: replace interact.js stuff<h4
      id="legend-title"
      @mouseenter="enableMove(true)"
      @mouseout="enableMove(false)"
    >-->
    <h4 id="legend-title">
      Legends ({{ displayLegendLayers.length }}/{{ legendLayers.length }})
    </h4>
    <div id="active-layer-legend-list">
      <template v-for="(l, index) in displayLegendLayers" :key="index">
        <div class="layer-row layer-legend-row row">
          <div class="small-11">
            <h6 class="layer-title">{{ l.name || l.id }}</h6>
          </div>
          <div class="small-1">
            <a class="button tiny secondary" title="Hide" @click="hideLegend(l)"
              ><i class="fa fa-eye-slash"></i
            ></a>
          </div>
          <div class="small-12">
            <img
              :src="l.legend"
              class="cat-legend"
              crossOrigin="use-credentials"
              @error="loadLegendFailed(l)"
            />
          </div>
        </div>
      </template>
    </div>
    <button
      :class="{ disabled: disableShowall }"
      :disabled="disableShowall"
      type="button"
      class="showall-button"
      title="Show All"
      @click="showAll()"
    >
      <i class="fa fa-eye"></i>
    </button>
    <button
      :class="{ disabled: disablePrint }"
      :disabled="disablePrint"
      type="button"
      class="print-button"
      title="Print"
      @click="printLegends()"
    >
      <i class="fa fa-print"></i>
    </button>
    <button
      class="close-button"
      data-close
      aria-label="Close modal"
      type="button"
      title="Close"
    >
      <span aria-hidden="true">&times;</span>
    </button>
  </div>
</template>
<script>
import { saveAs } from 'file-saver';

import { jsPDF } from 'jspdf';

import Foundation from 'foundation-sites';

import { MM_PER_INCH, DEFAULT_DPI } from '@/config/appData';

import { useCatalogueStore } from '@/stores/catalogue';
import { useActiveStore } from '@/stores/active';
import { useExportStore } from '@/stores/export';

export default {
  data() {
    return {
      legendLayers: [],
      filteredLegendLayers: null,
      hiddenLayers: {},
      position: 'right-top',
      panelCoordinates: null,
      legendsPanel: null,
      /** @type {(() => void) | null} */
      unwatchActiveLayers: null,
    };
  },
  computed: {
    dpmm() {
      return DEFAULT_DPI / MM_PER_INCH;
    },
    catalogue() {
      return useCatalogueStore().component;
    },
    active() {
      return useActiveStore().component;
    },
    exportComponent() {
      return useExportStore().component;
    },
    displayLegendLayers() {
      return this.filteredLegendLayers || this.legendLayers;
    },
    disableShowall() {
      return this.filteredLegendLayers ? false : true;
    },
    disablePrint() {
      return this.displayLegendLayers.length === 0;
    },
    loadFinished() {
      let finished = true;

      $('#active-layer-legend-list')
        .find('img')
        .each((index, img) => {
          if (!img.naturalWidth || !img.naturalHeight) {
            finished = false;
            return false;
          }
        });

      return finished;
    },
  },
  mounted() {
    this.panelCoordinates = null;
    this.legendsPanel = new Foundation.Reveal($('#active-layer-legends'));
    $('#active-layer-legends').on('open.zf.reveal', () => {
      if (this.panelCoordinates === null) {
        this.panelCoordinates = [null, null, null, null];
        this.setPosition(
          null,
          parseInt($(document.body).css('width')),
          0,
          null,
        );
      } else {
        this.setPosition(
          this.panelCoordinates[0],
          this.panelCoordinates[1],
          this.panelCoordinates[2],
          this.panelCoordinates[3],
        );
      }
    });

    // TODO: Legacy component used interact.js for drag/resize.
    // Component currently appears unused and interact.js has not
    // yet been migrated.

    // vm._interact = interact($("#active-layer-legends").get(0), {})
    //   .resizable({
    //     edges: {
    //       top: true,
    //       left: true,
    //       bottom: true,
    //       right: false,
    //     },
    //     preserveAspectRatio: false,
    //     onmove: function (event) {
    //       var target = event.target;

    //       // update the element's style
    //       target.style.width = event.rect.width + "px";
    //       target.style.height = event.rect.height + "px";
    //       vm.setPosition(
    //         event.rect.left,
    //         event.rect.right,
    //         event.rect.top,
    //         event.rect.bottom,
    //       );
    //     },
    //   })
    //   .draggable({
    //     intertia: true,
    //     restrict: {
    //       restriction: document.body,
    //       endOnly: true,
    //       elementRect: { top: 0, left: 0, bottom: 1, right: 1 },
    //     },
    //     autoScroll: true,
    //     onmove: function (event) {
    //       // keep the dragged position in the data-x/data-y attributes
    //       //console.log("x0 = " + event.x0 +",y0= " + event.y0 + ",clientX0=" + event.clientX0 + ",clientY0=" + event.clientY0 + ",dx=" + event.dx + ",dy=" + event.dy)
    //       vm.panelCoordinates[0] = vm.panelCoordinates[0] + event.dx;
    //       vm.panelCoordinates[1] = vm.panelCoordinates[1] + event.dx;
    //       vm.panelCoordinates[2] = vm.panelCoordinates[2] + event.dy;
    //       vm.panelCoordinates[3] = vm.panelCoordinates[3] + event.dy;
    //       //vm.setPosition(vm.panelCoordinates[0] + event.dx,vm.panelCoordinates[1] + event.dx ,vm.panelCoordinates[2] + event.dy,vm.panelCoordinates[3] + event.dy)
    //       vm.setPosition(
    //         vm.panelCoordinates[0],
    //         vm.panelCoordinates[1],
    //         vm.panelCoordinates[2],
    //         vm.panelCoordinates[3],
    //       );
    //     },
    //     onend: function () {
    //       //vm._interact.draggable(false)
    //     },
    //   });
    // vm._interact.draggable(false);
  },
  methods: {
    enableMove() {
      //enableMove(enable) {
      // TODO: Restore drag/resize functionality when replacing interact.js.
      // this._interact.draggable(enable);
    },
    showAll() {
      this.hiddenLayers = {};
      this.filteredLegendLayers = null;
    },
    hideLegend(l) {
      if (this.hiddenLayers[l.id]) {
        return;
      }
      this.hiddenLayers[l.id] = true;
      if (this.filteredLegendLayers === null) {
        const vm = this;
        this.filteredLegendLayers = this.legendLayers.filter((layer) => {
          return !vm.hiddenLayers[layer.id];
        });
      } else {
        this.filteredLegendLayers.splice(
          this.filteredLegendLayers.indexOf(l),
          1,
        );
      }
    },
    //return true if changed, otherwise return false
    syncLegendLayers() {
      const vm = this;
      const { catalogue } = vm;
      let results = [];
      vm.active.olLayers.every((layer) => {
        const catLayer = catalogue.getLayer(layer);
        if (catLayer) {
          if (
            catLayer.legend &&
            (catLayer.loadLegendFailed === undefined ||
              !catLayer.loadLegendFailed)
          ) {
            results.push(catLayer);
          }
          return true;
        } else {
          return false;
        }
      });
      if (results.length === vm.legendLayers.length) {
        results = results.reverse();
        let changed = false;
        for (let i = 0; i < results.length; i++) {
          if (results[i].id !== vm.legendLayers[i].id) {
            changed = true;
            break;
          }
        }
        if (!changed) {
          return false;
        }
      } else {
        results = results.reverse();
      }
      vm.legendLayers = results;
      if (
        vm.legendLayers.find((layer) => {
          return vm.hiddenLayers[layer.id];
        })
      ) {
        vm.filteredLegendLayers = vm.legendLayers.filter((layer) => {
          return !vm.hiddenLayers[layer.id];
        });
      } else {
        vm.filteredLegendLayers = null;
      }
      return true;
    },
    toggleLegends() {
      const vm = this;
      if (vm.legendsPanel.isActive) {
        vm.legendsPanel.close();
        vm.unwatchActiveLayers();
        vm.unwatchActiveLayers = null;
        return;
      }
      if (!vm.unwatchActiveLayers) {
        this.syncLegendLayers();
        vm.unwatchActiveLayers = this.active.$watch('olLayers', () => {
          vm.syncLegendLayers();
        });
      }
      vm.legendsPanel.open();
    },
    loadLegendFailed(layer) {
      const legendIndex = this.legendLayers.indexOf(layer);

      if (legendIndex >= 0) {
        this.legendLayers.splice(legendIndex, 1);
      }

      layer.loadLegendFailed = true;

      if (this.filteredLegendLayers) {
        const filteredIndex = this.filteredLegendLayers.indexOf(layer);

        if (filteredIndex >= 0) {
          this.filteredLegendLayers.splice(filteredIndex, 1);
        }
      }
    },
    getImageDataURL(img, format = 'image/jpeg') {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      $(document.body).append($(canvas));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      return canvas.toDataURL(format, 1);
    },
    printLegends() {
      const vm = this;
      this.getLegendBlob(false, false, (blobData) => {
        const filename = `${vm.exportComponent.finalTitle.replace(' ', '_')}.legend.pdf`;
        saveAs(blobData, filename);
      });
    },
    getLegendBlob(printAll, sync, callback) {
      const vm = this;
      const shouldPrintAll = printAll || false;
      const shouldSync = sync || false;
      let hiddenLayers = null;
      let filteredLegendLayers = null;
      let nextTick = false;
      if (!vm.legendsPanel.isActive) {
        //legend panel is not active, data is outdated.
        nextTick = vm.syncLegendLayers();
        //$("#active-layer-legends").css("zIndex",-999)
        //vm.legendsPanel.open()
      }
      if (shouldPrintAll && vm.filteredLegendLayers !== null) {
        //show all legends for printing
        ({ hiddenLayers, filteredLegendLayers } = vm);
        vm.showAll();
        nextTick = true;
      }
      const printFunc = function () {
        try {
          if ($('#active-layer-legend-list .layer-legend-row').length === 0) {
            //no legend;
            callback(null);
            return;
          }
          const paperSize = vm.exportComponent.paperSizes['A4'];
          const style = {
            top: 20,
            bottom: 20,
            left: 20,
            right: 20,
            width: paperSize[1],
            height: paperSize[0],
            fontHeight: 10,
            padding: 5,
            font: 'helvetica',
            fontType: 'bold',
            fontSize: 10,
            textColor: [0, 0, 0],
            lineWidth: 1,
            lineColor: [77, 77, 77],
          };
          const getImageSize = function (img, textHeight) {
            let width;
            let height;
            const maxImageSize = [
              style.width - style.left - style.right,
              style.height - style.top - style.bottom - textHeight,
            ];
            const imgSize = [
              Math.floor(img.naturalWidth / vm.dpmm),
              Math.floor(img.naturalHeight / vm.dpmm),
            ];

            if (imgSize[0] / imgSize[1] > maxImageSize[0] / maxImageSize[1]) {
              if (imgSize[0] <= maxImageSize[0]) {
                [width, height] = imgSize;
              } else {
                [width] = maxImageSize;
                height = (imgSize[1] * width) / imgSize[0];
              }
            } else if (imgSize[1] <= maxImageSize[1]) {
              [width, height] = imgSize;
            } else {
              [, height] = maxImageSize;
              width = (imgSize[0] * height) / imgSize[1];
            }
            return [width, height];
          };
          const doc = new jsPDF();
          doc.setFontSize(style.fontSize);
          doc.setFont(style.font, style.fontType);
          doc.setTextColor(
            style.textColor[0],
            style.textColor[1],
            style.textColor[2],
          );
          doc.setLineWidth(style.lineWidth);
          doc.setDrawColor(
            style.lineColor[0],
            style.lineColor[1],
            style.lineColor[2],
          );
          let { top } = style;
          $('#active-layer-legend-list .layer-legend-row').each(
            (index, element) => {
              const imgElement = $(element).find('img').get(0);
              const imageSize = getImageSize(imgElement, style.fontHeight);
              if (
                top !== style.top &&
                top +
                  style.fontHeight +
                  imageSize[1] +
                  style.bottom +
                  2 * style.padding +
                  style.lineWidth >
                  style.height
              ) {
                doc.addPage();
                ({ top } = style);
              } else if (top !== style.top) {
                top += style.padding;
                doc.setLineWidth(style.lineWidth);
                doc.line(style.left, top, style.width - style.right, top);
                top += style.lineWidth;
                top += style.padding;
              }
              doc.text($(element).find('.layer-title').text(), style.left, top);
              top += style.fontHeight;
              doc.addImage(
                vm.getImageDataURL(imgElement, 'image/jpeg'),
                'JPEG',
                style.left,
                top,
                imageSize[0],
                imageSize[1],
              );
              top += imageSize[1];
            },
          );
          callback(doc.output('blob'));
        } finally {
          if (hiddenLayers) {
            vm.hiddenLayers = hiddenLayers;
            vm.filteredLegendLayers = filteredLegendLayers;
          }
        }
      };
      let syncedFunc = null;
      syncedFunc = function () {
        if (!shouldSync) {
          printFunc();
        } else if (vm.loadFinished) {
          //wait 2 seconds to let browser draw the image.
          setTimeout(printFunc, 2000);
        } else {
          setTimeout(syncedFunc, 500);
        }
      };

      if (nextTick) {
        vm.$nextTick(syncedFunc);
      } else {
        syncedFunc();
      }
    },
    setPosition(left, right, top, bottom) {
      if (left === null) {
        this.panelCoordinates[0] =
          right - parseInt($('#active-layer-legends').css('width'));
      } else {
        this.panelCoordinates[0] = left;
      }
      if (right === null) {
        this.panelCoordinates[1] =
          left + parseInt($('#active-layer-legends').css('width'));
      } else {
        this.panelCoordinates[1] = right;
      }
      if (top === null) {
        this.panelCoordinates[2] =
          bottom - parseInt($('#active-layer-legends').css('height'));
      } else {
        this.panelCoordinates[2] = top;
      }
      if (bottom === null) {
        this.panelCoordinates[3] =
          top + parseInt($('#active-layer-legends').css('height'));
      } else {
        this.panelCoordinates[3] = bottom;
      }
      $('#active-layer-legends').get(0).style.left =
        `${this.panelCoordinates[0]}px`;
      $('#active-layer-legends').get(0).style.right =
        `${this.panelCoordinates[1]}px`;
      $('#active-layer-legends').get(0).style.top =
        `${this.panelCoordinates[2]}px`;
      $('#active-layer-legends').get(0).style.bottom =
        `${this.panelCoordinates[3]}px`;
    },
  },
};
</script>
<style>
#active-layer-legends {
  height: 99%;
}
#legend-title {
  cursor: move;
}
#active-layer-legends-list {
  height: 99%;
}
#active-layer-legends .disabled {
  color: #8a8a8a;
}
#active-layer-legends button {
  color: #2199e8;
}
#active-layer-legends .showall-button {
  right: 4.5rem;
  font-size: 1.3em;
  position: absolute;
  top: 1rem;
}
#active-layer-legends .print-button {
  right: 2.5rem;
  font-size: 1.3em;
  position: absolute;
  top: 1rem;
}
.layer-legend-row {
  padding-bottom: 50px;
}
</style>
