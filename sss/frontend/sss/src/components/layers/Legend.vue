<template>
  <img :src="legendSvg" alt="Map legend" />
</template>
<script>
import legendSvg from '../../assets/images/legend.svg';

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
