<template>
  <div v-if="show" id="loading-status-overlay">
    <div v-if="show" id="loading-status" class="scroller">
      <div id="loading-status-body">
        <div class="row">
          <div class="small-11">
            <h4>Status</h4>
          </div>
          <div class="small-1">
            <a v-show="closable" class="close" @click="close"
              ><i class="fa fa-close" aria-hidden="true"></i
            ></a>
          </div>
        </div>
        <div class="row application">
          <div class="small-7">
            <a class="name">{{ application }} </a>
          </div>
          <div class="small-5">
            <div v-for="(index, phase) in appStatus.phases" :key="index">
              <br v-if="index > 0" />
              <a v-if="!phaseStatus(phase).async" class="float-right"
                ><i class="fa fa-spinner" aria-hidden="true"></i
              ></a>
              <a v-if="phaseStatus(phase).async" class="float-right"
                ><i class="fa fa-pause" aria-hidden="true"></i
              ></a>
              <a class="action">{{ phaseStatus(phase).description }}</a>
              <a v-if="phase.failed" class="error"
                >({{ phaseStatus(phase).reason }})</a
              >
            </div>
            <a v-if="appStatus.isSucceed()" class="float-right">OK</a>
          </div>
        </div>
        <div
          v-for="status in components"
          :key="status.id"
          class="row component"
        >
          <div class="small-7">
            <a class="name">{{ status.name }} </a>
          </div>
          <div class="small-5">
            <div
              v-for="(index, phase) in phaseStatus(status.phases)"
              :key="index"
            >
              <a v-if="!phaseStatus(phase).async" class="float-right"
                ><i class="fa fa-spinner" aria-hidden="true"></i
              ></a>
              <a v-if="phaseStatus(phase).async" class="float-right"
                ><i class="fa fa-pause" aria-hidden="true"></i
              ></a>
              <a class="action">{{ phaseStatus(phase).description }}</a>
              <a v-if="phaseStatus(phase).failed" class="error"
                >({{ phaseStatus(phase).reason }})</a
              >
            </div>
            <a v-if="phaseStatus(status).isSucceed()" class="float-right">OK</a>
          </div>
        </div>
        <div v-if="hasError">
          <hr class="row" style="border-width: 4px" />
          <div id="error-list">
            <div v-for="error in errors" :key="error" class="row">
              <div class="small-12">
                <a class="error">{{ error }} </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  store: {
    screenHeight: 'layout.screenHeight',
  },
  props: {
    application: {
      type: String,
      required: true,
    },
  },
  data: function () {
    return {
      app: null,
      components: [],
      revision: 1,
      errors: [],
      Status: null,
    };
  },
  computed: {
    hasError: function () {
      return this.errors.length > 0;
    },
    show: function () {
      var isShow =
        this.revision &&
        (!this.appStatus.isReady() ||
          this.errors.length > 0 ||
          this.components.find(function (component) {
            return !component.isReady();
          }));
      return (isShow && true) || false;
    },
    closable: function () {
      return this.revision && this.app && this.app.isFinished();
    },
    appStatus: function () {
      if (!this.app) {
        this.register('app', this.application);
      }
      return this.revision && this.app;
    },
  },
  watch: {
    revision: function () {
      this.adjustHeight();
    },
  },
  mounted() {
    var vm = this;

    window.alert = function (msg) {
      console.warn('ALERT:', msg);
    };

    // TODO: make sure to bring this back from the dead if it's important
    // window.alert = (function () {
    //   let originAlert = window.alert;
    //   return function (msg) {
    //     if ($("#loading-status-overlay").length > 0) {
    //       console.error(msg);
    //     } else {
    //       originAlert(msg);
    //     }
    //   };
    // })();
    //vm.register("app",this.application)
    var loadingStatus = vm.register(
      'LoadingStatus',
      'Loading Status Component',
    );
    loadingStatus.phaseBegin('initialize', 100, 'Override console');
    vm._sequence = 0;

    // TODO: make sure to bring this back from the dead if it's important, it's annoying while debugging so I have disabled it

    // var addMessage = function (message) {
    //   if (message && message.length > 0) {
    //     vm.revision += 1;
    //     vm.errors.push(++vm._sequence + ' : ' + message);
    //   }
    // };
    // //override console.error
    // var getArguments = function (args, startIndex) {
    //   var result = [];
    //   startIndex =
    //     startIndex === null || startIndex === undefined ? 0 : startIndex;
    //   for (var i = startIndex; i < args.length; i++) {
    //     result.push(args[i]);
    //   }
    //   return result;
    // };

    // console.error = (function () {
    //   var originFunc = console.error;
    //   return function () {
    //     let message;
    //     if (arguments.length == 1) {
    //       if (typeof arguments[0] === "string") {
    //         message = arguments[0];
    //       } else {
    //         message = JSON.stringify(arguments[0]);
    //       }
    //     } else {
    //       message = JSON.stringify(getArguments(arguments));
    //     }
    //     addMessage(message);
    //     originFunc.apply(this, arguments);
    //   };
    // })();

    // console.assert = (function () {
    //   var originFunc = console.assert;
    //   return function () {
    //     if (!arguments[0]) {
    //       var message;
    //       if (arguments.length == 2) {
    //         if (typeof arguments[1] === "string") {
    //           message = arguments[1];
    //         } else {
    //           message = JSON.stringify(arguments[1]);
    //         }
    //       } else {
    //         message = JSON.stringify(getArguments(arguments, 1));
    //       }
    //       addMessage(message);
    //     }
    //     originFunc.apply(this, arguments);
    //   };
    // })();

    // TODO:
    // Legacy code replaced Vue.config.errorHandler during component
    // initialisation. In Vue 3 this should be configured centrally
    // in main.js via app.config.errorHandler once application startup
    // has been migrated.
    //customize vue error handler
    // Vue.config.errorHandler = (function () {
    //   var originFunc = Vue.config.errorHandler;
    //   return function (err, vm) {
    //     addMessage(err);
    //     return originFunc(err, vm);
    //   };
    // })();
    loadingStatus.phaseEnd('initialize');
  },
  methods: {
    adjustHeight: function () {
      if ($('#loading-status').length === 0 || this.screenHeight === 0) {
        //closed
        return;
      }
      var maxHeight = Math.floor(this.screenHeight * 0.95);
      var height = $('#loading-status').height();
      var bodyHeight = $('#loading-status-body').height();
      if (bodyHeight < 200) {
        bodyHeight = 200;
      }
      if (bodyHeight <= maxHeight) {
        if (height === bodyHeight) {
          //no need to change
          return;
        } else {
          height = bodyHeight;
        }
      } else {
        height = maxHeight;
      }
      $('#loading-status').height(height);
    },
    close: function () {
      ++this.revision;
      $('#loading-status-overlay').remove();
      $('#loading-status').remove();
    },
    phaseStatus: function (status) {
      return this.revision && status;
    },
    getStatus: function (componentId) {
      return this.components.find(function (o) {
        return o.id === componentId;
      });
    },
    register: function (componentId, componentName) {
      componentName = componentName || componentId;
      var vm = this;
      if (!vm.Status) {
        vm.Status = function (componentId, componentName) {
          if (componentId === 'app') {
            vm.app = this;
            vm.revision += 1;
          } else {
            var index = -1;
            for (var i = 0; i < vm.components.length; i++) {
              if (componentId === vm.components[i].id) {
                index = i;
                break;
              }
            }
            if (index > 0) {
              //already registered, replace
              vm.components[index] = this;
            } else {
              //not registered, add it
              vm.components.push(this);
            }
            vm.revision += 1;
          }
          this.id = componentId;
          this.name = componentName;
          this.completed = 0;
          this.processed = 0;
          this.processing = 0;
          this.phases = [];
          return this;
        };
        vm.Status.prototype._change = function () {
          if (vm.app === this) {
            //app status
            vm.revision += 1;
          } else {
            //component status
            vm.revision += 1;
            for (let i = 0; i < vm.components.length; i++) {
              if (this.id === vm.components[i].id) {
                // TODO: Legacy code used Vue.set() here to force reactivity.
                // Vue 3 no longer supports Vue.set(). Verify whether this
                // update is still required once the application is runnable.
                // vm.components[i] = vm.components[i];

                break;
              }
            }
          }
        };
        vm.Status.prototype.phaseBegin = function (
          name,
          weight,
          description,
          critical,
          async,
        ) {
          this.phases.push({
            name: name,
            weight: weight,
            description: description,
            critical:
              critical === null || critical === undefined ? true : critical,
            async: async || false,
          });
          this.processing += weight;
          this._change();
        };
        vm.Status.prototype.phaseEnd = function (name) {
          if (this.completed >= 100) return;
          var index = this.phases.findIndex(function (o) {
            return o.name === name;
          });
          if (index < 0) return;
          this.completed += this.phases[index].weight;
          this.processed += this.phases[index].weight;
          this.phases.splice(index, 1);
          this._change();
        };
        vm.Status.prototype.phaseFailed = function (name, reason) {
          if (this.completed >= 100) return;
          var phase = this.phases.find(function (o) {
            return o.name === name;
          });
          if (!phase) return;
          this.processed += phase.weight;
          phase['reason'] = reason;
          phase['failed'] = true;
          this._change();
        };
        vm.Status.prototype.failedPhases = function () {
          return this.phases.filter(function (o) {
            return o.failed;
          });
        };
        vm.Status.prototype.isSucceed = function () {
          return this.completed >= 100;
        };
        vm.Status.prototype.isFinished = function () {
          return this.processed >= 100;
        };
        vm.Status.prototype.isReady = function () {
          return (
            this.processing >= 100 &&
            this.phases.findIndex(function (o) {
              return o.failed && o.critical;
            }) < 0
          );
        };
        vm.Status.prototype.failedMessage = function () {
          var messages = '';
          $.each(this.failedPhases, function (index, p) {
            if (index > 0) {
              messages += '\r\n';
            }
            messages += p.reason;
          });
          return messages;
        };
      }
      return new vm.Status(componentId, componentName);
    },
  },
};
</script>

<style>
#loading-status-overlay {
  position: absolute;
  top: 0%;
  left: 0%;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0);
  opacity: 1;
  z-index: 2147483647;
}
#loading-status {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 600px;
  border-style: solid;
  padding: 10px 10px 10px 10px;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.3);
  opacity: 1;
}
#loading-status .application {
  font-size: 1.1em;
}
#loading-status .component {
  font-size: 1em;
  font-style: italic;
}
#loading-status .component .name {
  padding-left: 20px;
}
#loading-status .error {
  color: #ec5840;
  font-weight: bold;
}
#loading-status .close {
  color: black;
}
</style>
