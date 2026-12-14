import { createApp } from 'vue';
import { createPinia } from 'pinia';
import $ from 'jquery';
import moment from 'moment-timezone';

import 'foundation-sites';

import App from './App.vue';

import 'ol/ol.css';
import 'font-awesome/css/font-awesome.min.css';
import '@/assets/css/foundation-flex.css';
import '@/assets/css/style.css';

globalThis.$ = $;
globalThis.jQuery = $;
globalThis.moment = moment;

// expose Foundation for legacy code if needed
globalThis.Foundation = window.Foundation;

// When developing, override window.alert to log a stack trace to the console for easier debugging
if (import.meta.env.DEV) {
  window.alert = (...args) => {
    console.trace('ALERT', ...args);
  };
}

const app = createApp(App);

app.use(createPinia());

app.mount('#app');

app.config.errorHandler = (err) => {
  console.error(err);

  // TODO integrate with Loading component's addMessage logic
};

$(document).foundation();
