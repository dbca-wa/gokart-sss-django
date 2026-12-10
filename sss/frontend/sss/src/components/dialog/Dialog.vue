<template>
  <div
    id="userdialog"
    :class="[classes, 'reveal']"
    data-reveal
    data-close-on-click="false"
  >
    <h3 v-show="title">{{ title }}</h3>
    <div style="max-height: 600px" class="scroller">
      <div v-for="(line, lineIndex) in messages" :key="lineIndex" class="row">
        <div
          v-for="(message, messageIndex) in line"
          :key="messageIndex"
          :class="[`small-${message[1]}`, 'columns', messageClass(message)]"
          :style="messageAttr(message, 'style')"
        >
          <div
            v-if="messageType(message) === 'show'"
            style="white-space: pre-wrap"
          >
            {{ message[0] }}
          </div>
          <a
            v-if="messageType(message) === 'link'"
            :href="message[0]"
            :target="messageAttr(message, 'target')"
            @click.stop.prevent="editResource($event)"
            >{{ message[0] }}</a
          >
          <button
            v-if="messageType(message) === 'button'"
            :id="`userdialog-button-${message[0]}`"
            :disabled="messageAttr(message, 'disabled')"
            @click.stop.prevent="processEvent(message, 'click')"
          >
            {{ messageAttr('title') }}
          </button>
          <img
            v-if="messageType(message) === 'img'"
            :src="message[0]"
            @click.stop.prevent="processEvent(message, 'click')"
          />
          <input
            v-if="['radio', 'checkbox'].includes(messageType(message))"
            :type="message[2].type"
            :name="messageAttr(message, 'name')"
            :value="message[0]"
            :disabled="messageAttr(message, 'disabled', false)"
            :checked="isChecked(message)"
            @click.stop="processEvent(message, 'click', $event)"
          />
          <input
            v-if="messageType(message) === 'text'"
            type="text"
            :name="messageAttr(message, 'name')"
            :disabled="messageAttr(message, 'disabled')"
            :value="getValue(message)"
          />
        </div>
      </div>

      <div v-if="isProgressBar" class="row align-center">
        <div class="small-2 columns small-centered">Total: {{ tasks }}</div>

        <div class="small-2 columns small-centered">
          Succeed: {{ succeedTasks }}
        </div>

        <div class="small-2 columns small-centered">
          Succeed: {{ mergedTasks }}
        </div>

        <div class="small-2 columns small-centered">
          Warning: {{ warningTasks }}
        </div>

        <div class="small-2 columns small-centered">
          Failed: {{ failedTasks }}
        </div>

        <div class="small-2 columns small-centered">
          Ignore: {{ ignoredTasks }}
        </div>

        <div class="small-12 columns small-centered">
          <div
            class="progress"
            role="progressbar"
            tabindex="0"
            :aria-valuenow="completedTasks"
            aria-valuemin="0"
            :aria-valuemax="tasks"
          >
            <div class="progress-meter" :style="fillstyle"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-for="(line, lineIndex) in footer" :key="lineIndex" class="row">
      <br />
      <div
        v-for="(message, messageIndex) in revision && line"
        :key="messageIndex"
        :class="[`small-${message[1]}`, 'columns', messageClass(message)]"
        :style="messageAttr(message, 'style')"
      >
        <button
          v-if="messageType(message) === 'button'"
          :id="`userdialog-button-${message[0]}`"
          :disabled="messageAttr(message, 'disabled')"
          class="button"
          style="cursor: pointer"
          @click.stop.prevent="processEvent(message, 'click')"
        >
          {{ messageAttr(message, 'title') }}
        </button>
        <img
          v-if="messageType(message) === 'img'"
          :src="message[0]"
          style="cursor: pointer"
          @click.stop.prevent="processEvent(message, 'click')"
        />
        <div
          v-if="messageType(message) === 'show'"
          style="white-space: pre-wrap"
        >
          {{ message[0] }}
        </div>
        <a
          v-if="messageType(message) === 'link'"
          :href="message[0]"
          :target="messageAttr(message, 'target')"
          @click.stop.prevent="editResource($event)"
          >{{ message[0] }}</a
        >
        <input
          v-if="['radio', 'checkbox'].includes(messageType(message))"
          :type="message[2]['type']"
          :name="messageAttr(message, 'name')"
          :value="message[0]"
          :disabled="messageAttr(message, 'disabled', false)"
          :checked="isChecked(message)"
          @click.stop="processEvent(message, 'click', $event)"
        />
        <input
          v-if="messageType(message) === 'text'"
          type="text"
          :name="messageAttr(message, 'name')"
          :disabled="messageAttr(message, 'disabled')"
          :value="getValue(message)"
        />
      </div>
    </div>

    <button
      class="close-button"
      data-close
      aria-label="Close modal"
      type="button"
    >
      <span aria-hidden="true">&times;</span>
    </button>
  </div>
</template>

<script>
import { editResource, getHeight } from '@/utils';

import { useLoadingStore } from '@/stores/loading';

export default {
  data () {
    return {
      classes: 'small',
      title: '',
      dialogStatus: null,
      messagesList: [],
      footerList: [],
      defaultOption: null,
      option: null,
      initData: null,
      tasks: null,
      succeedTasks: null,
      mergedTasks: null,
      failedTasks: null,
      warningTasks: null,
      ignoredTasks: null,
      callback: null,
      value: null,
      defaultValue: null,
      targetWindow: null,
      revision: 1,
    };
  },
  computed: {
    loading () {
      return useLoadingStore();
    },
    hasFooter () {
      return this.footer.length > 0;
    },
    isProgressBar () {
      return this.tasks > 0;
    },
    completedTasks () {
      return (
        this.succeedTasks +
        this.failedTasks +
        this.warningTasks +
        this.ignoredTasks
      );
    },
    fillstyle () {
      return `width:${  (this.completedTasks / this.tasks) * 100  }%`;
    },
    messages () {
      return this.revision && this.messagesList;
    },
    footer () {
      return this.revision && this.footerList;
    },
  },
  mounted() {
    const vm = this;
    this.messagesList = [];
    this.footerList = [];
    this.dialogStatus = this.loading.register('dialog', 'Dialog Component');
    this.dialogStatus.phaseBegin('initialize', 100, 'Initialize');

    $('#userdialog').on('open.zf.reveal', () => {
      $('#userdialog').css(
        'top',
        `${Math.floor(
          ($('#userdialog').parent().height() - getHeight($('#userdialog'))) /
            2,
        )  }px`,
      );
    });

    $('#userdialog').on('closed.zf.reveal', () => {
      vm.messagesList.splice(0, vm.messagesList.length);
      vm.footerList.splice(0, vm.footerList.length);
      vm.revision += 1;
      if (vm.callback) {
        const value =
          vm.option === null || vm.option === undefined
            ? vm.defaultOption
            : vm.option;
        if (value !== null && value !== undefined) {
          vm.callback(value, vm.getData());
        }
        vm.callback = null;
      }
    });

    this.dialogStatus.phaseEnd('initialize');
  },
  methods: {
    //options
    //title: dialog title
    //body:
    // 1. string.
    // 2. array of string
    // 3. array of array of string or [message(string), columns,type(link, radio, checkbox,input,text(default),img,button), {element properies,event handlers,classes}  ]
    //footer:
    // 1. string.
    // 2. array of string
    // 3. array of array of string or [message(string), columns,type(link, radio, checkbox,input,text(default),img,button), {element properies,event handlers,classes}  ]
    //defaultOption: used if user close the dialog
    //callback: called if user click one button or have a defaultOption
    editResource (event) {
      editResource(event);
    },
    show (options) {
      if (options === undefined) {
        $('#userdialog').foundation('open');
        return;
      }
      const vm = this;
      this.classes = options.classes || 'small';
      this.title = options.title || '';
      this.messagesList.splice(0, this.messagesList.length);
      if (Array.isArray(options.messages)) {
        $.each(options.messages, (index, line) => {
          vm.addMessage(line);
        });
      } else {
        this.messagesList.push([[options.messages, 12]]);
      }
      if (Array.isArray(options.footer)) {
        $.each(options.footer, (index, line) => {
          vm.addMessage(line, vm.footerList);
        });
      } else {
        this.footerList.push([[options.footer, 12]]);
      }
      this.callback = options.callback;
      this.defaultOption =
        options.defaultOption === undefined ? null : options.defaultOption;
      this.option = null;
      this.tasks = options.tasks;
      this.succeedTasks = this.isProgressBar ? 0 : null;
      this.failedTasks = this.isProgressBar ? 0 : null;
      this.warningTasks = this.isProgressBar ? 0 : null;
      this.ignoredTasks = this.isProgressBar ? 0 : null;
      this.mergedTasks = this.isProgressBar ? 0 : null;
      this.initData = options.initData || null;
      const {initFunc} = options;
      this.revision += 1;

      this.$nextTick(() => {
        if (initFunc) {
          initFunc();
        }
        $('#userdialog').foundation('open');
      });
    },
    close (button) {
      if (button && button[2]['is_valid']) {
        if (button[2]['is_valid'](button, this.getData()) === false) {
          return;
        }
      }
      this.option =
        button && button[0] !== undefined ? button[0] : this.defaultOption;
      $('#userdialog').foundation('close');
    },
    rerend () {
      const messages = this.messagesList;
      this.messagesList = [];
      const footerTemp = this.footerList;
      this.footerList = [];
      this.revision += 1;
      const vm = this;
      this.$nextTick(() => {
        vm.messagesList = messages;
        vm.footerList = footerTemp;
        vm.revision += 1;
      });
    },
    //messages is optional, default is this.messages
    addMessage (message, messages) {
      messages = messages || this.messagesList;
      const messageLine = [];
      messages.push(messageLine);
      if (Array.isArray(message)) {
        $.each(message, (index, column) => {
          if (Array.isArray(column)) {
            messageLine.push(column);
          } else {
            messageLine.push([column, 12]);
          }
        });
      } else {
        messageLine.push([message, 12]);
      }
    },
    addSucceedTask () {
      this.succeedTasks += 1;
    },
    addWarningTask () {
      this.warningTasks += 1;
    },
    addFailedTask () {
      this.failedTasks += 1;
    },
    addIgnoredTask () {
      this.ignoredTasks += 1;
    },
    addMergedTask () {
      this.mergedTasks += 1;
    },
    addTasks (newTasks) {
      this.tasks += newTasks;
    },
    isLink (msg) {
      this._linkRe = this._linkRe || /^\s*https?:\/\/.+/i;
      return this._linkRe.test(msg);
    },
    messageAttr (msg, attr, defaultValue) {
      return msg[2] && msg[2][attr] ? msg[2][attr] : defaultValue;
    },
    messageClass (msg) {
      return this.messageAttr(msg, 'class', '');
    },
    messageType (msg) {
      return this.messageAttr(msg, 'type', 'show');
    },
    messageName (msg) {
      return this.messageAttr(msg, 'name', '');
    },
    getValue (msg) {
      if (this.initData && this.messageName(msg) in this.initData) {
        return this.initData[this.messageName(msg)];
      } else {
        return msg[0];
      }
    },
    isChecked (msg) {
      if (this.initData && this.messageName(msg) in this.initData) {
        const value = this.initData[this.messageName(msg)];
        if (Array.isArray(value)) {
          return value.indexOf(msg[0]);
        } else {
          return value === msg[0];
        }
      } else {
        return this.messageAttr(msg, 'checked', false);
      }
    },
    getData () {
      const result = {};
      $('#userdialog input').each(function () {
        if ($(this).prop('disabled')) {
          //is disabled,ignore
          
        } else if ($(this).val().trim().length === 0) {
          //is empty,ignore
          
        } else if (
          ['radio', 'checkbox'].includes($(this).prop('type').toLowerCase()) &&
          !$(this).prop('checked')
        ) {
          //is not checked
        } else if (!($(this).prop('name') in result)) {
          // is not in results
          result[$(this).prop('name')] = $(this).val().trim();
        } else if (typeof result[$(this).prop('name')] === 'string') {
          //is string value, change it to array
          result[$(this).prop('name')] = [
            result[$(this).prop('name')],
            $(this).val().trim(),
          ];
        } else {
          //is array value, append the new value
          result[$(this).prop('name')].push($(this).val().trim());
        }
      });
      return result;
    },
    processEvent (message, eventKey, ev) {
      const eventHandler = this.messageAttr(message, eventKey);
      if (!eventHandler) {
        
      } else if (eventHandler === 'close') {
        this.close(message);
      } else {
        eventHandler.call(this, ev, message);
      }
    },
  },
};
</script>

<style>
#userdialog .button {
  padding-left: 15px;
  padding-right: 15px;
  margin-left: 30px;
  margin-right: 30px;
}
#userdialog .small-centered {
  text-align: center;
}
#userdialog .detail_name {
  font-weight: bold;
  text-align: right;
  padding-right: 5px;
  background: white;
}
#userdialog .detail_value {
  text-align: left;
  padding-left: 5px;
}
#userdialog .header {
  text-align: left;
  font-weight: bold;
}
</style>
