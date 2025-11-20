<template>
  <div class="modal fade" :id="modalId" tabindex="-1" :aria-labelledby="`${modalId}Label`" aria-hidden="true" ref="modalElement">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header text-white" :class="headerClass">
          <h5 class="modal-title" :id="`${modalId}Label`">{{ title }}</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <p v-html="message.replace(/\n/g, '<br />')"></p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" :class="buttonClass" @click="closeModal">
            Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { Modal } from 'bootstrap'; 

const props = defineProps({
  modalId: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    default: 'Thông báo',
  },
  message: {
    type: String,
    default: 'Nội dung thông báo.',
  },
  type: {
    type: String,
    default: 'info', 
  },
});

const emit = defineEmits(['closed']);

const modalElement = ref(null);
let bsModal = null; 

onMounted(() => {
  bsModal = new Modal(modalElement.value);
});

onUnmounted(() => {
  if (bsModal) {
    bsModal.dispose(); 
  }
});

const show = () => {
  if (bsModal) {
    bsModal.show();
  }
};

const hide = () => {
  if (bsModal) {
    bsModal.hide();
  }
};

const closeModal = () => {
  emit('closed'); 
  hide();
};

defineExpose({
  show,
  hide,
});

const headerClass = computed(() => {
  return {
    'bg-success': props.type === 'success',
    'bg-danger': props.type === 'danger',
    'bg-warning text-dark': props.type === 'warning', 
    'bg-primary': props.type === 'info',
  };
});

const buttonClass = computed(() => {
  return {
    'btn-success': props.type === 'success',
    'btn-danger': props.type === 'danger',
    'btn-warning': props.type === 'warning',
    'btn-primary': props.type === 'info',
  };
});
</script>

<style scoped>
.btn-close-white {
    filter: invert(1) grayscale(100%) brightness(200%);
}
</style>