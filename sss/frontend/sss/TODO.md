[ ] gk-init event strategy
[ ] gk-postinit event strategy
[ ] root store migration
[ ] Foundation integration
[ ] env configuration strategy
[ ] map control initialization
[ ] replace moment with dayjs
[ ] replace ajax with fetch
[ ] search for 'store: {' and make sure all legacy stores have a new equivalent
[ ] Load data required for initial mape async while map loads
[ ] Map loads first and is shown, other components show loading skeleton until they are available
[ ] Move all static config data out of components and into config/ 

Application Startup TODO:

Critical startup
 catalogue.loadRemoteCatalogue
 map.initLayers
 gk-init equivalent
 gk-postinit equivalent
 layers.setup()
 active.setup()
Layout
 reveal-responsive behaviour
 window resize handler
 map.updateSize()
Probably already handled elsewhere
 Foundation init
 SVG polyfill
 page title
 DPI calculation
Domain configuration
 fixedLayers
 annotation tool registration