// weatherOutlookDefaults.js

export const DEFAULT_OUTLOOK_COLUMNS = {
  'weather-outlook-default': [
    {
      workspace: 'bom',
      id: 'IDW71034_WA_WxIcon_SFC_ICON',
    },
    {
      workspace: 'bom',
      id: 'IDW71000_WA_T_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDW71001_WA_Td_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDW71018_WA_RH_SFC',
    },
    {
      group: '10m Wind',
      datasources: [
        {
          workspace: 'bom',
          id: 'IDW71089_WA_Wind_Dir_SFC',
        },
        {
          workspace: 'bom',
          id: 'IDW71071_WA_WindMagKmh_SFC',
        },
        {
          workspace: 'bom',
          id: 'IDW71072_WA_WindGustKmh_SFC',
        },
      ],
    },
    {
      workspace: 'bom',
      id: 'IDW71127_WA_DF_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDW71139_WA_Curing_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDZ10135_AUS_AFDRS_fbi_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDZ10134_AUS_AFDRS_fdr_SFC_HTML',
    },
  ],
  'weather-outlook-customized': [
    {
      workspace: 'bom',
      id: 'IDW71034_WA_WxIcon_SFC_ICON',
    },
    {
      workspace: 'bom',
      id: 'IDW71000_WA_T_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDW71001_WA_Td_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDW71018_WA_RH_SFC',
    },
    {
      group: '10m Wind',
      datasources: [
        {
          workspace: 'bom',
          id: 'IDW71089_WA_Wind_Dir_SFC',
        },
        {
          workspace: 'bom',
          id: 'IDW71071_WA_WindMagKmh_SFC',
        },
        {
          workspace: 'bom',
          id: 'IDW71072_WA_WindGustKmh_SFC',
        },
      ],
    },
    {
      workspace: 'bom',
      id: 'IDW71127_WA_DF_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDW71139_WA_Curing_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDZ10135_AUS_AFDRS_fbi_SFC',
    },
    {
      workspace: 'bom',
      id: 'IDZ10134_AUS_AFDRS_fdr_SFC_HTML',
    },
  ],
  default: [
    {
      workspace: 'bom',
      id: 'IDW71000_WA_T_SFC',
      options: {
        title: 'air_temperature',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71001_WA_Td_SFC',
      options: {
        title: 'dewpoint_temperature',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71018_WA_RH_SFC',
      options: {
        title: 'relative_humidity',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71089_WA_Wind_Dir_SFC',
      options: {
        title: 'wind_direction',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71071_WA_WindMagKmh_SFC',
      options: {
        title: 'wind_speed',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71072_WA_WindGustKmh_SFC',
      options: {
        title: 'wind_gust_speed',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71111_WA_Wind_Dir_1500mAMSL',
      options: {
        title: 'wind_direction_850hpa',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71110_WA_WindMagKmh_1500mAMSL',
      options: {
        title: 'wind_speed_850hpa',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71117_WA_FFDI_SFC',
      options: {
        title: 'forest_fire_danger_index',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71122_WA_GFDI_SFC',
      options: {
        title: 'grassland_fire_danger_index',
      },
    },
    {
      workspace: 'bom',
      id: 'IDZ10134_AUS_AFDRS_fdr_SFC_NOHTML',
      options: {
        title: 'FDR',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71127_WA_DF_SFC',
      options: {
        title: 'DF',
      },
    },
    {
      workspace: 'bom',
      id: 'IDW71139_WA_Curing_SFC',
      options: {
        title: 'Curing',
      },
    },
    {
      workspace: 'bom',
      id: 'IDZ10135_AUS_AFDRS_fbi_SFC',
      options: {
        title: 'FBI',
      },
    },
  ],
};

export function getDefaultOutlookColumns(toolid) {
  return structuredClone(
    DEFAULT_OUTLOOK_COLUMNS[toolid] ?? DEFAULT_OUTLOOK_COLUMNS.default,
  );
}
