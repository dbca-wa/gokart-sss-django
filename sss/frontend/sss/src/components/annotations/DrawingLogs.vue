<template>
  <a class="button drawinglog" :disabled="undoSteps == 0" @click="undo()"
    ><i class="fa fa-undo" aria-hidden="true"></i> Undo ({{ undoSteps }}/{{
      drawingLogs.length
    }})</a
  >
  <a class="button drawinglog" :disabled="redoSteps == 0" @click="redo()"
    ><i class="fa fa-repeat" aria-hidden="true"></i> Redo ({{ redoSteps }}/{{
      drawingLogs.length
    }})</a
  >
  <a
    class="button drawinglog"
    :disabled="drawingLogs.length == 0"
    @click="cleanLogs()"
    ><i class="fa fa-trash" aria-hidden="true"></i> Clean ({{
      drawingLogs.length
    }})</a
  >
</template>
<script>
import Interaction from 'ol/interaction/Interaction';

import Collection from 'ol/Collection';

import EventType from 'ol/events/EventType';

import GeoJSON from 'ol/format/GeoJSON';

const geojson = new GeoJSON();

import { useStateStore } from '@/stores/state';
import { useLoadingStore } from '@/stores/loading';
import { useAnnotationsStore } from '@/stores/annotations';
import { useSystemSettingStore } from '@/stores/systemSetting';
import { useSettingsStore } from '@/stores/settings';
import { useMapStore } from '@/stores/map';

export default {
  name: 'DrawingLogs',
  store: ['redoPointer', 'settings'],
  data: function () {
    return {
      logStatus: null,
      undoRedoMode: false,
      modifyingFeatures: [],
      modifyingFeatureIds: {},
      eventHandlers: {},
      eventListenerIds: {},
    };
  },
  computed: {
    annotationsReady() {
      return useAnnotationsStore().ready;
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
    settingsReady() {
      return useSettingsStore().ready;
    },
    settings: function () {
      return useSettingsStore().component;
    },
    loading: function () {
      return useLoadingStore();
    },
    systemSettingReady: function () {
      return useSystemSettingStore().ready;
    },
    systemSetting: function () {
      return useSystemSettingStore().component;
    },
    drawingLogsReady() {
      return this.mapReady && this.annotationsReady && this.settingsReady;
    },
    drawingLogs() {
      return useStateStore().drawingLogs;
    },
    redoPointer: {
      get() {
        return useStateStore().redoPointer;
      },
      set(value) {
        useStateStore().redoPointer = value;
      },
    },
    undoSteps: function () {
      return this.drawingLogs.length && this.redoPointer;
    },
    redoSteps: function () {
      return (
        this.drawingLogs.length && this.drawingLogs.length - this.redoPointer
      );
    },
    size: {
      get: function () {
        return this.settings.undoLimit;
      },
      set: function (val) {
        //Setting log size will not truncate log immediately
        //Log will be resized in the next addLog call.
        if (val < 0) {
          //want to disable drawing logs
          if (this.settings.undoLimit >= 0) {
            //currently, logs is enabled, turn it off
            this.off();
            this.systemSetting.saveState();
          }
        } else {
          //want to enable drawing logs
          if (this.settings.undoLimit < 0) {
            //currently, logs is disabled, turn it on
            this.on(val);
            this.systemSetting.saveState();
          } else if (this.settings.undoLimit !== val) {
            this.settings.undoLimit = val;
            this.systemSetting.saveState();
          }
        }
      },
    },
  },
  watch: {
    drawingLogsReady: {
      immediate: true,
      handler(ready) {
        if (ready) {
          this.initialiseDrawingLogs();
        }
      },
    },
  },
  mounted() {
    var vm = this;
    vm.logStatus = vm.loading.register('drawinglogs', 'Drawing Logs Component');
    vm.logStatus.phaseBegin('initialize', 20, 'Initialize');

    vm.eventHandlers['geometry:change'] = function (feature, featureId) {
      return function () {
        if (vm.undoRedoMode) {
          return;
        }
        if (featureId in vm.modifyingFeatureIds) {
          return;
        }
        vm.modifyingFeatureIds[featureId] = true;
        var tmpFeature = feature.clone();
        tmpFeature.setProperties({}, true);
        vm.modifyingFeatures.push(tmpFeature);
      };
    };
    vm.eventHandlers['text:propertychange'] = function (feature) {
      return function (ev) {
        if (
          vm.annotations.tool === vm.annotations.ui.editStyle &&
          ev.key === 'noteRevision'
        ) {
          var previousNote = feature['previousNote'];
          var note = feature.get('note');
          if (previousNote) {
            var changed = false;
            $.each(['colour', 'text'], function (index, key) {
              if (previousNote[key] !== note[key]) {
                changed = true;
                return false;
              }
            });
            if (changed) {
              var currentNote = {};
              $.each(note, function (key, value) {
                currentNote[key] = value;
              });
              vm.modifyFeaturesProperty(
                feature,
                'note',
                previousNote,
                currentNote,
              );
              feature['previousNote'] = currentNote;
            }
          }
        } else if (ev.key === 'note') {
          note = feature.get('note');
          feature.previousNote = {};
          $.each(note, function (key, value) {
            feature.previousNote[key] = value;
          });
        }
      };
    };
    vm.eventHandlers['vector:propertychange'] = function (feature) {
      return function (ev) {
        if (vm.undoRedoMode) {
          return;
        }
        if (
          vm.annotations.tool === vm.annotations.ui.editStyle &&
          (ev.key === 'colour' || ev.key === 'size')
        ) {
          vm.modifyFeaturesProperty(
            feature,
            ev.key,
            ev.oldValue,
            feature.get(ev.key),
          );
        }
      };
    };

    vm.eventHandlers['pointer:propertychange'] = function (feature) {
      return function (ev) {
        if (vm.undoRedoMode) {
          return;
        }
        if (
          vm.annotations.tool === vm.annotations.ui.editStyle &&
          (ev.key === 'colour' || ev.key === 'shape')
        ) {
          vm.modifyFeaturesProperty(
            feature,
            ev.key,
            ev.oldValue,
            feature.get(ev.key),
          );
        }
      };
    };

    vm.logStatus.phaseEnd('initialize');

    (vm,
      vm.logStatus.phaseBegin(
        'gk-postinit',
        60,
        "Listen 'gk-postinit' event",
        true,
        true,
      ));
  },
  methods: {
    initialiseDrawingLogs() {
      this.logStatus.phaseEnd('gk-postinit');
      this.logStatus.phaseBegin('attach_events', 20, 'Attach events');

      this.on(this.settings.undoLimit);

      this.logStatus.phaseEnd('attach_events');
    },
    on: function (limit) {
      limit = limit || 0;
      if (limit < 0) {
        //limit is less than 0, disable the feature
        this.off();
        return;
      }
      //Write logs for creating features(drawn features and imported features),removing features , moving features and modifying features.
      var vm = this;

      var attachChangeEventListener = function (feature) {
        var featureId = feature.get('id');
        feature.getGeometry()._changeListenerId =
          feature.getGeometry()._changeListenerId ||
          feature
            .getGeometry()
            .on(
              'change',
              vm.eventHandlers['geometry:change'](feature, featureId),
            );

        var tool = feature.get('toolName')
          ? vm.annotations.getTool(feature.get('toolName'))
          : false;
        if (!tool) {
          return;
        }
        if (tool === vm.annotations.ui.defaultText) {
          //for note feature, set the previous note data to current note data.
          //Previous note data is used to check whether note data is changed or not, if changed then record a modify log; otherwise, ignore
          var previousNote = {};
          var note = feature.get('note');
          if (note) {
            $.each(note, function (key, value) {
              previousNote[key] = value;
            });
            feature['previousNote'] = previousNote;
          }
          feature._propertyChangeListenerId =
            feature._propertyChangeListenerId ||
            feature.on(
              'propertychange',
              vm.eventHandlers['text:propertychange'](feature),
            );
        } else if (
          tool === vm.annotations.ui.defaultLine ||
          tool === vm.annotations.ui.defaultPolygon
        ) {
          feature._propertyChangeListenerId =
            feature._propertyChangeListenerId ||
            feature.on(
              'propertychange',
              vm.eventHandlers['vector:propertychange'](feature),
            );
        } else if (tool === vm.annotations.ui.defaultPoint) {
          feature._propertyChangeListenerId =
            feature._propertyChangeListenerId ||
            feature.on(
              'propertychange',
              vm.eventHandlers['pointer:propertychange'](feature),
            );
        }
      };
      //add event handlers for existing features
      vm.annotations.features.forEach(function (feature) {
        attachChangeEventListener(feature);
      });

      //add event listeners to record modifying logs
      vm.eventListenerIds['features:change'] =
        vm.eventListenerIds['features:change'] ||
        vm.annotations.features.on('add', function (ev) {
          attachChangeEventListener(ev.element);
        });

      //add event listeners to record logs
      vm.eventListenerIds['features:add'] =
        vm.eventListenerIds['features:add'] ||
        vm.annotations.features.on('add', function (ev) {
          if (vm.undoRedoMode) {
            return;
          }
          vm.addFeatures(ev.element);
        });

      vm.eventListenerIds['features:remove'] =
        vm.eventListenerIds['features:remove'] ||
        vm.annotations.features.on('remove', function (ev) {
          if (vm.undoRedoMode) {
            return;
          }
          vm.removeFeatures(ev.element);
        });

      vm.eventListenerIds['translateInter:translateend'] =
        vm.eventListenerIds['translateInter:translateend'] ||
        vm.annotations.ui.translateInter.on('translateend', function (ev) {
          if (vm.undoRedoMode) {
            return;
          }
          vm.modifyFeatures(ev.features);
        });

      vm.eventListenerIds['modifyInter:modifyend'] =
        vm.eventListenerIds['modifyInter:modifyend'] ||
        vm.annotations.ui.modifyInter.on('modifyend', function (ev) {
          if (vm.undoRedoMode) {
            return;
          }
          vm.modifyFeatures(ev.features);
        });

      //add control-z and control-r  for undo and redo
      vm._keyboardInter =
        vm._keyboardInter ||
        new Interaction({
          handleEvent: function (mapBrowserEvent) {
            var stopEvent = false;
            if (mapBrowserEvent.type === EventType.KEYDOWN) {
              var keyEvent = mapBrowserEvent.originalEvent;
              switch (keyEvent.keyCode) {
                case 90: // z
                  if (keyEvent.ctrlKey) {
                    vm.undo();
                    stopEvent = true;
                  }
                  break;
                case 89: // y
                  vm.redo();
                  stopEvent = true;
                  break;
                default:
                  break;
              }
            }
            // if we intercept a key combo, disable any browser behaviour
            if (stopEvent) {
              keyEvent.preventDefault();
            }
            return !stopEvent;
          },
        });
      vm.map.olMap.addInteraction(vm._keyboardInter);

      vm.settings.undoLimit = limit;
    },
    off: function () {
      var vm = this;
      //remove event listeners from existing features
      vm.annotations.features.forEach(function (feature) {
        if (feature.getGeometry()._changeListenerId) {
          feature
            .getGeometry()
            .unByKey(feature.getGeometry()._changeListenerId);
          delete feature.getGeometry()._changeListenerId;
        }
        if (feature._propertyChangeListenerId) {
          feature.unByKey(feature._propertyChangeListenerId);
          delete feature._propertyChangeListenerId;
        }
      });

      //remove event listeners from features collection
      if (vm.eventListenerIds['features:change']) {
        vm.annotations.features.unByKey(vm.eventListenerIds['features:change']);
        delete vm.eventListenerIds['features:change'];
      }

      if (vm.eventListenerIds['features:add']) {
        vm.annotations.features.unByKey(vm.eventListenerIds['features:add']);
        delete vm.eventListenerIds['features:add'];
      }

      if (vm.eventListenerIds['features:remove']) {
        vm.annotations.features.unByKey(vm.eventListenerIds['features:remove']);
        delete vm.eventListenerIds['features:remove'];
      }

      if (vm.eventListenerIds['translateInter:translateend']) {
        vm.annotations.ui.translateInter.unByKey(
          vm.eventListenerIds['translateInter:translateend'],
        );
        delete vm.eventListenerIds['translateInter:translateend'];
      }

      if (vm.eventListenerIds['modifyInter:modifyend']) {
        vm.annotations.ui.modifyInter.unByKey(
          vm.eventListenerIds['modifyInter:modifyend'],
        );
        delete vm.eventListenerIds['modifyInter:modifyend'];
      }

      if (vm._keyboardInter) {
        vm.map.olMap.removeInteraction(vm._keyboardInter);
      }

      vm.drawingLogs.splice(0, vm.drawingLogs.length);
      vm.redoPointer = 0;

      vm.settings.undoLimit = -1;
    },
    addFeatures: function (features) {
      if (features instanceof Collection) {
        features = features.getArray();
      } else if (!Array.isArray(features)) {
        features = [features];
      }

      this.addLog(['C', JSON.parse(geojson.writeFeatures(features))]);
    },
    removeFeatures: function (features) {
      if (features instanceof Collection) {
        features = features.getArray();
      } else if (!Array.isArray(features)) {
        features = [features];
      }
      this.addLog(['R', JSON.parse(geojson.writeFeatures(features))]);
    },
    modifyFeatures: function (features) {
      var vm = this;
      if (features instanceof Collection) {
        features = features.getArray();
      } else if (!Array.isArray(features)) {
        features = [features];
      }
      features = features.filter(function (f) {
        return f.get('id') in vm.modifyingFeatureIds;
      });
      if (features.length) {
        this.addLog([
          'U',
          JSON.parse(geojson.writeFeatures(this.modifyingFeatures)),
          JSON.parse(geojson.writeFeatures(features)),
        ]);
      }
      this.modifyingFeatures = [];
      this.modifyingFeatureIds = {};
    },
    modifyFeaturesProperty: function (features, property, oldValue, newValue) {
      if (features instanceof Collection) {
        features = features.getArray();
      } else if (!Array.isArray(features)) {
        features = [features];
      }
      this.addLog([
        'P',
        features.map(function (feature) {
          return feature.get('id');
        }),
        property,
        oldValue,
        newValue,
      ]);
    },
    addLog: function (log) {
      this.drawingLogs.splice(
        this.redoPointer,
        this.drawingLogs.length - this.redoPointer,
        log,
      );
      if (this.size > 0 && this.drawingLogs.length > this.size) {
        //truncate the log if log is exceed the log size.
        this.drawingLogs.splice(0, this.drawingLogs.length - this.size);
      }
      this.redoPointer = this.drawingLogs.length;
    },
    cleanLogs: function () {
      if (
        window.confirm(
          "This will clear all change logs, and you can't undo/redo previous drawings anymore. Are you sure?",
        )
      ) {
        this.annotations.setTool('Pan');
        this.drawingLogs.splice(0, this.drawingLogs.length);
        let allFeatures = this.annotations.features.getArray();
        for (let index = 0; index < allFeatures.length; index++) {
          if (index >= 0 && index < allFeatures.length) {
            this.annotations.features.removeAt(index);
            index--;
          }
        }
        this.redoPointer = 0;
        this.redoSteps = 0;
        this.drawingLogs.length = 0;
      }
    },
    undo: function () {
      var vm = this;
      vm.annotations.setTool('Pan');
      try {
        vm.undoRedoMode = true;
        if (vm.undoSteps <= 0) {
          return;
        }
        var undoIndex = vm.redoPointer - 1;
        if (vm.drawingLogs[undoIndex][0] === 'C') {
          //create feature log;
          //undo action will delete the feature
          var changedFeatures = geojson.readFeatures(
            vm.drawingLogs[undoIndex][1],
          );
          $.each(changedFeatures, function (i, feature) {
            var index = vm.annotations.selectedFeatures
              .getArray()
              .findIndex(function (f) {
                return f.get('id') === feature.get('id');
              });
            if (index >= 0) {
              vm.annotations.selectedFeatures.removeAt(index);
            }
            index = vm.annotations.features.getArray().findIndex(function (f) {
              return f.get('id') === feature.get('id');
            });
            if (index >= 0) {
              vm.annotations.features.removeAt(index);
            }
          });
        } else if (vm.drawingLogs[undoIndex][0] === 'R') {
          //Remove feature log;
          //undo action will add the feature
          changedFeatures = geojson.readFeatures(vm.drawingLogs[undoIndex][1]);
          $.each(changedFeatures, function (i, feature) {
            vm.annotations.initFeature(feature);
            vm.annotations.features.push(feature);
          });
        } else if (vm.drawingLogs[undoIndex][0] === 'U') {
          //Change geature geometry log;
          //undo action will replace the feature's geometry
          changedFeatures = geojson.readFeatures(vm.drawingLogs[undoIndex][1]);
          $.each(changedFeatures, function (i, feature) {
            var index = vm.annotations.features
              .getArray()
              .findIndex(function (f) {
                return f.get('id') === feature.get('id');
              });
            if (index >= 0) {
              var f = vm.annotations.features.item(index);
              var tool = f.get('toolName')
                ? vm.annotations.getTool(f.get('toolName'))
                : false;
              if (tool && tool.typeIcon) {
                delete f['typeIconStyle'];
                f.set('typeIconMetadata', undefined, true);
              }
              f.setGeometry(feature.getGeometry());
              f.getGeometry().on(
                'change',
                vm.eventHandlers['geometry:change'](f, feature.get('id')),
              );
              var modifiedFeatures = new Collection([f]);
              var event = {
                type: 'featuresmodified',
                features: modifiedFeatures,
                originalEvent: null,
              };
              vm.annotations.ui.modifyInter.dispatchEvent(event);
            }
          });
        } else if (vm.drawingLogs[undoIndex][0] === 'P') {
          //Change feature property log;
          //undo action will replace the feature's property
          var changedFeatureIds = vm.drawingLogs[undoIndex][1];
          $.each(changedFeatureIds, function (i, featureId) {
            var index = vm.annotations.features
              .getArray()
              .findIndex(function (f) {
                return f.get('id') === featureId;
              });
            if (index >= 0) {
              var f = vm.annotations.features.item(index);
              if (typeof vm.drawingLogs[undoIndex][3] === 'object') {
                f.set(
                  vm.drawingLogs[undoIndex][2],
                  $.extend(
                    f.get(vm.drawingLogs[undoIndex][2]),
                    vm.drawingLogs[undoIndex][3],
                  ),
                );
                f.changed();
                var tool = f.get('toolName')
                  ? vm.annotations.getTool(f.get('toolName'))
                  : false;
                if (tool && tool === vm.annotations.ui.defaultText) {
                  var note = f.get('note');
                  f.previousNote = {};
                  $.each(note, function (key, value) {
                    f.previousNote[key] = value;
                  });
                }
              } else {
                f.set(
                  vm.drawingLogs[undoIndex][2],
                  vm.drawingLogs[undoIndex][3],
                );
              }
            }
          });
        } else {
          alert('Not support');
          return;
        }
        vm.redoPointer = undoIndex;
      } finally {
        vm.undoRedoMode = false;
      }
    },
    redo: function () {
      var vm = this;
      vm.annotations.setTool('Pan');
      try {
        vm.undoRedoMode = true;
        if (vm.redoSteps <= 0) {
          return;
        }
        if (vm.drawingLogs[vm.redoPointer][0] === 'C') {
          //create feature log;
          //redo action will create the feature again
          var changedFeatures = geojson.readFeatures(
            vm.drawingLogs[vm.redoPointer][1],
          );
          $.each(changedFeatures, function (i, feature) {
            vm.annotations.initFeature(feature);
            vm.annotations.features.push(feature);
          });
        } else if (vm.drawingLogs[vm.redoPointer][0] === 'R') {
          //Remove feature log;
          //redo action will remove the feature again
          changedFeatures = geojson.readFeatures(
            vm.drawingLogs[vm.redoPointer][1],
          );
          $.each(changedFeatures, function (i, feature) {
            var index = vm.annotations.features
              .getArray()
              .findIndex(function (f) {
                return f.get('id') === feature.get('id');
              });
            if (index >= 0) {
              vm.annotations.features.removeAt(index);
            }
          });
        } else if (vm.drawingLogs[vm.redoPointer][0] === 'U') {
          //Change feature log;
          //redo action will replace the feature's geometry
          changedFeatures = geojson.readFeatures(
            vm.drawingLogs[vm.redoPointer][2],
          );
          $.each(changedFeatures, function (i, feature) {
            var index = vm.annotations.features
              .getArray()
              .findIndex(function (f) {
                return f.get('id') === feature.get('id');
              });
            if (index >= 0) {
              var f = vm.annotations.features.item(index);
              var tool = f.get('toolName')
                ? vm.annotations.getTool(f.get('toolName'))
                : false;
              if (tool && tool.typeIcon) {
                delete f['typeIconStyle'];
                f.set('typeIconMetadata', undefined, true);
              }
              f.setGeometry(feature.getGeometry());
              f.getGeometry().on(
                'change',
                vm.eventHandlers['geometry:change'](f, feature.get('id')),
              );

              var modifiedFeatures = new Collection([f]);
              var event = {
                type: 'featuresmodified',
                features: modifiedFeatures,
                originalEvent: null,
              };
              vm.annotations.ui.modifyInter.dispatchEvent(event);
            }
          });
        } else if (vm.drawingLogs[vm.redoPointer][0] === 'P') {
          //Change feature property log;
          //redo action will replace the feature's property
          var changedFeatureIds = vm.drawingLogs[vm.redoPointer][1];
          $.each(changedFeatureIds, function (i, featureId) {
            var index = vm.annotations.features
              .getArray()
              .findIndex(function (f) {
                return f.get('id') === featureId;
              });
            if (index >= 0) {
              var f = vm.annotations.features.item(index);
              if (typeof vm.drawingLogs[vm.redoPointer][4] === 'object') {
                f.set(
                  vm.drawingLogs[vm.redoPointer][2],
                  $.extend(
                    f.get(vm.drawingLogs[vm.redoPointer][2]),
                    vm.drawingLogs[vm.redoPointer][4],
                  ),
                );
                f.changed();
                var tool = f.get('toolName')
                  ? vm.annotations.getTool(f.get('toolName'))
                  : false;
                if (tool && tool === vm.annotations.ui.defaultText) {
                  var note = f.get('note');
                  f.previousNote = {};
                  $.each(note, function (key, value) {
                    f.previousNote[key] = value;
                  });
                }
              } else {
                f.set(
                  vm.drawingLogs[vm.redoPointer][2],
                  vm.drawingLogs[vm.redoPointer][4],
                );
              }
            }
          });
        } else {
          alert('Not support');
          return;
        }
        vm.redoPointer += 1;
      } finally {
        vm.undoRedoMode = false;
      }
    },
  },
};
</script>
<style>
.drawinglog {
  padding-left: 5px;
  padding-right: 5px;
}
</style>
