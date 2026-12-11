export default {
  departmentName: 'Department of Biodiversity, Conservation and Attractions',
  parksWildlifeServiceName: 'DBCA Parks and Wildlife Service',
  authUrl: '/api/account.json',
  appType: window.location.protocol === 'file:' ? 'cordova' : 'webapp',
  bfrsProxyUrl: '',
  envType: 'PROD',
  cswService: '/api/catalogue.json',
  catalogueAdminService: 'https://csw.dbca.wa.gov.au',

  kmiService: '/geoproxy/kmi-proxy/geoserver',
  kbService: '/geoproxy/kb-proxy/geoserver',
  kmiApiService: 'https://kmi-api.dbca.wa.gov.au',
  legendSrc:
    '/geoproxy/kmi-proxy/geoserver/gwc/service/wms?REQUEST=GetLegendGraphic&VERSION=1.0.0&FORMAT=image/png&legend_options=fontName:Times%20New%20Roman;fontAntiAliasing:true;fontSize:14;bgColor:0xFFFFEE;dpi:120;labelMargin:10&LAYER=',

  hotspotService: '',

  // gokartService: 'https://sss.dbca.wa.gov.au',
  gokartService: 'http://localhost:5173/',
  resourceTrackingService: 'https://resourcetracking.dbca.wa.gov.au',
  bfrsService: 'https://bfrs.dbca.wa.gov.au',
  staticService: 'https://static.dbca.wa.gov.au',

  s3Service: 'https://sss-maps.dbca.wa.gov.au',
  weatherForecastUrl: 'https://incidentweatherforecast.service.bom.gov.au',
  weatherForecastUser: 'bureau-request',
  weatherForecastPassword: '0e?Z?bw#CA+{,*q{',
  resourceTrackingLiveLayer:
    'kaartdijin-boodja-private:resource_tracking_live_uat',
  stateMapLayer: 'kaartdijin-boodja-private:SMB_Mosaic_2023',
  resourceTrackingHistoryLayer:
    'kaartdijin-boodja-private:resource_tracking_history',
  appMapping: {},
  layerMapping: {
    'dpaw:bushfirelist_latest': 'kaartdijin-boodja-private:bushfirelist_latest',
    'dpaw:bushfire_latest': 'kaartdijin-boodja-private:bushfire_latest',
    'dpaw:bushfire_final_fireboundary_latest':
      'kaartdijin-boodja-private:bushfire_final_fireboundary_latest',
    'dpaw:bushfire_fireboundary_latest':
      'kaartdijin-boodja-private:bushfire_fireboundary_latest',
    'dpaw:bushfire': 'kaartdijin-boodja-private:bushfire',
    'dpaw:bushfire_fireboundary':
      'kaartdijin-boodja-private:bushfire_fireboundary',
    'dpaw:resource_tracking_live':
      'kaartdijin-boodja-private:resource_tracking_live',
    'dpaw:resource_tracking_history':
      'kaartdijin-boodja-private:resource_tracking_history',
  },
  overviewLayer: 'kaartdijin-boodja-public:mapbox-streets-public',
  hotspotsUrl: '/geoproxy/hotspots-proxy/geoserver',
  bushfireListLayer: 'kaartdijin-boodja-private:bushfirelist_latest',
  bushfireLatestLayer: 'kaartdijin-boodja-private:bushfire_latest',
  bushfireFinalFireBoundaryLatestLayer:
    'kaartdijin-boodja-private:bushfire_final_fireboundary_latest',
  bushfireFireBoundaryLatestLayer:
    'kaartdijin-boodja-private:bushfire_fireboundary_latest',
  bushfireLayer: 'kaartdijin-boodja-private:bushfire',
  bushfireFireBoundaryLayer: 'kaartdijin-boodja-private:bushfire_fireboundary',
  regionLayer: 'kaartdijin-boodja-public:CPT_DBCA_REGIONS',
  districtLayer: 'kaartdijin-boodja-public:CPT_DBCA_DISTRICTS',
  legislatedLandsAndWatersLayer:
    'kaartdijin-boodja-public:CPT_DBCA_LEGISLATED_TENURE',
  stateForestPlantationDistributionLayer:
    'kaartdijin-boodja-private:CPT_FMS_PLANTNS_ANNUAL_RPT',
  deptInterestLandsAndWatersLayer:
    'kaartdijin-boodja-private:CPT_DBCA_LANDS_OF_INTEREST',
  otherTenuresLayer: 'kaartdijin-boodja-private:CPT_CADASTRE_BUSHFIRE_RPT',
  saNtStatePolygonsBurntAreaLayer:
    'kaartdijin-boodja-private:SA_NT_State_polygons_BFArea_WGS84',
  plantationAnnualReportLayer:
    'kaartdijin-boodja-private:CPT_FPC_ANNUAL_REPORT_VW',
  fdGridPointsLayer: 'kaartdijin-boodja-private:fd_grid_points',
  pilbaraGrid1kmLayer: 'kaartdijin-boodja-private:pilbara_grid_1km',
  fdGridPointsMappingLayer: 'kaartdijin-boodja-private:FD_Grid_Points_mapping',
  pilbaraGrid10kmMappingLayer: 'kaartdijin-boodja-private:pilbara_grid_10km',
  townsitePointsLayer: 'kaartdijin-boodja-public:Townsites_point',
  sssVersion: '2.01',
};
