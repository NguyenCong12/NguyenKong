<template>
  <div class="modal fade" :id="modalId" tabindex="-1" aria-labelledby="confirmationModalLabel" aria-hidden="true" ref="modalElement">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header bg-danger text-white">
          <h5 class="modal-title" id="confirmationModalLabel">{{ title }}</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <p>{{ message }}</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" @click="cancelAction">Hủy</button>
          <button type="button" class="btn btn-danger" @click="confirmAction">Xác nhận</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { Modal } from 'bootstrap'; 

const props = defineProps({
  modalId: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    default: 'Xác nhận hành động',
  },
  message: {
    type: String,
    default: 'Bạn có chắc chắn muốn thực hiện hành động này?',
  },
});

const emit = defineEmits(['confirmed', 'cancelled']);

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

const confirmAction = () => {
  emit('confirmed');
  hide();
};

const cancelAction = () => {
  emit('cancelled'); 
  hide();
};

defineExpose({
  show,
  hide,
});
</script>

<style scoped>
.btn-close-white {
    filter: invert(1) grayscale(100%) brightness(200%);
}
</style>