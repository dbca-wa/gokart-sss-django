<template>
  <img :src="legendSvg" alt="Map legend" />
</template>
<script>
import { assetUrl } from '@/utils/assets';

const legendSvg = assetUrl('../../assets/images/legend.svg', import.meta.url);

import { useExportStore } from '@/stores/export';

export default {
  setup() {
    return {
      legendSvg,
    };
  },
  computed: {
    exportComponent() {
      return useExportStore().component;
    },
    legendInfo() {
      return useExportStore().component?.legendInfo();
    },
    title() {
      return useExportStore().component?.title;
    },
  },
};
</script>
