<template>
  <div class="container py-4">
    <h2 class="text-uppercase fw-bold mb-4">
      {{ isEditing ? 'Sửa Thông Tin Rạp' : 'Thêm Rạp Mới' }}
    </h2>

    <NotificationModal
      modalId="cinemaFormNotification"
      :title="notifState.title"
      :message="notifState.message"
      :type="notifState.type"
      ref="notificationModalRef"
    />

    <div class="card shadow">
      <div class="card-body">
        <div v-if="(loading && isEditing) || loadingAllCinemas" class="text-center py-5">
          <span class="spinner-border text-primary"></span> Đang tải dữ liệu...
        </div>

        <form v-else @submit.prevent="saveCinema" ref="formElement" novalidate>
          <div class="row mb-3">
            <div class="col-md-6">
              <label for="name" class="form-label">Tên Rạp <span class="text-danger">*</span></label>
              <input type="text"
                     id="name" 
                     class="form-control"
                     v-model.trim="cinemaForm.name"
                     required
                     :disabled="loadingAllCinemas"
                     placeholder="Ví dụ: CGV Vincom Bà Triệu">
              <div v-if="formErrors.name" class="invalid-feedback d-block">{{ formErrors.name }}</div>
            </div>
            <div class="col-md-6">
              <label for="location" class="form-label">Địa chỉ <span class="text-danger">*</span></label>
              <input type="text"
                     id="location" 
                     class="form-control"
                     v-model.trim="cinemaForm.location"
                     required
                     placeholder="Ví dụ: 191 Bà Triệu, Hai Bà Trưng, Hà Nội">
                <div v-if="formErrors.location" class="invalid-feedback d-block">{{ formErrors.location }}</div>
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-12">
                <label for="description" class="form-label">Mô tả <span class="text-danger">*</span></label>
                <textarea class="form-control"
                          id="description" 
                          v-model.trim="cinemaForm.description"
                          rows="3"
                          required
                          placeholder="Thêm mô tả về rạp..."></textarea>
                <div v-if="formErrors.description" class="invalid-feedback d-block">{{ formErrors.description }}</div>
            </div>
          </div>

          <div class="d-flex justify-content-end gap-2 mt-4">
            <router-link :to="{ name: 'AdminCinemas' }" class="btn btn-light">
              <i class="bi bi-arrow-left"></i> Trở về
            </router-link>
            <button type="button" class="btn btn-secondary" @click="resetForm" v-if="!isEditing">
              <i class="bi bi-arrow-counterclockwise"></i> Reset
            </button>
            <button type="submit" class="btn btn-success" :disabled="loading || loadingAllCinemas">
              <span v-if="loading || loadingAllCinemas" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-save"></i>
              {{ isEditing ? 'Cập nhật' : 'Thêm mới' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'
import { useRoute, useRouter } from 'vue-router'
import NotificationModal from '@/components/NotificationModal.vue'

const API_URL = 'http://localhost:3000/cinemas'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const isEditing = ref(false)
const cinemaId = ref(null)
const formElement = ref(null)

// --- THÊM MỚI ---
const allCinemas = ref([])
const loadingAllCinemas = ref(false)
// --- KẾT THÚC THÊM MỚI ---

const notificationModalRef = ref(null)
const notifState = reactive({
  title: 'Thông báo',
  message: '',
  type: 'info'
})

const formErrors = reactive({
  name: '',
  location: '',
  // hotline: '', // Đã xóa
  description: ''
});

const showNotification = (type, title, message) => {
  notifState.type = type
  notifState.title = title
  notifState.message = message
  notificationModalRef.value.show()
}

const initialFormState = {
  name: '',
  location: '',
  // hotline: '', // Đã xóa
  description: ''
}

const cinemaForm = reactive({ ...initialFormState })

// --- THÊM MỚI ---
const fetchAllCinemas = async () => {
  loadingAllCinemas.value = true;
  try {
    const response = await axios.get(API_URL);
    allCinemas.value = response.data;
  } catch (error) {
    console.error('Lỗi khi tải danh sách rạp:', error);
    showNotification('danger', 'Lỗi', 'Không thể tải danh sách rạp để kiểm tra trùng lặp.');
  } finally {
    loadingAllCinemas.value = false;
  }
};
// --- KẾT THÚC THÊM MỚI ---

const validateForm = () => {
    Object.keys(formErrors).forEach(key => formErrors[key] = '');
    let isValid = true;

    // --- CẬP NHẬT LOGIC KIỂM TRA TÊN ---
    const formName = cinemaForm.name.trim().toLowerCase();
    if (!formName) {
        formErrors.name = 'Tên rạp là bắt buộc.';
        isValid = false;
    } else {
      // Kiểm tra trùng lặp
      const isDuplicate = allCinemas.value.some(cinema => {
        const nameMatch = cinema.name.trim().toLowerCase() === formName;
        const isNotSelf = isEditing.value ? cinema.id !== cinemaId.value : true;
        return nameMatch && isNotSelf;
      });

      if (isDuplicate) {
        formErrors.name = 'Tên rạp này đã tồn tại. Vui lòng chọn tên khác.';
        isValid = false;
      }
    }
    // --- KẾT THÚC CẬP NHẬT ---

    if (!cinemaForm.location.trim()) {
        formErrors.location = 'Địa chỉ là bắt buộc.';
        isValid = false;
    }

    // --- ĐÃ XÓA LOGIC VALIDATE HOTLINE ---

    if (!cinemaForm.description.trim()) {
        formErrors.description = 'Mô tả là bắt buộc.';
        isValid = false;
    } else if (cinemaForm.description.length > 500) {
        formErrors.description = 'Mô tả không được vượt quá 500 ký tự.';
        isValid = false;
    }

    const inputs = formElement.value?.querySelectorAll('.form-control, .form-select');
    inputs?.forEach(input => {
        const fieldName = input.id || input.name;
         if (fieldName && formErrors[fieldName]) {
             input.classList.add('is-invalid');
         } else if (fieldName) {
             input.classList.remove('is-invalid');
         }
    });

    return isValid;
};

const resetForm = () => {
  Object.assign(cinemaForm, initialFormState);
  Object.keys(formErrors).forEach(key => formErrors[key] = '');
  const inputs = formElement.value?.querySelectorAll('.is-invalid');
  inputs?.forEach(input => input.classList.remove('is-invalid'));
}

const fetchCinemaData = async (id) => {
  loading.value = true
  try {
    const response = await axios.get(`${API_URL}/${id}`)
    Object.assign(cinemaForm, response.data)
  } catch (error) {
    console.error('Lỗi khi tải dữ liệu rạp:', error)
    showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu rạp.')
    router.push({ name: 'AdminCinemas' })
  } finally {
    loading.value = false
  }
}

const saveCinema = async () => {
  const isValid = validateForm();
  if (!isValid) {
    showNotification('warning', 'Thiếu hoặc sai thông tin', 'Vui lòng kiểm tra lại các trường có báo lỗi.');
    return;
  }

  loading.value = true
  
  // Đảm bảo các trường đã xóa không bị gửi đi
  const { roomCount, hotline, ...cinemaData } = cinemaForm;

  try {
    if (isEditing.value) {
      await axios.patch(`${API_URL}/${cinemaId.value}`, cinemaData)
    } else {
      delete cinemaData.id;
      await axios.post(API_URL, cinemaData)
    }
    router.push({ name: 'AdminCinemas', query: { message: 'save_success' } })
  } catch (error) {
    console.error('Lỗi khi lưu rạp:', error)
    showNotification('danger', 'Lỗi', `Lỗi: ${error.message}. Vui lòng kiểm tra server.`)
    loading.value = false
  }
}

onMounted(async () => {
  // Luôn tải danh sách rạp trước
  await fetchAllCinemas(); 

  if (route.params.id) {
    isEditing.value = true
    cinemaId.value = route.params.id
    await fetchCinemaData(cinemaId.value) // Tải dữ liệu rạp cụ thể để sửa
  } else {
    isEditing.value = false
    resetForm()
  }
})
</script>

<style scoped>
.form-control.is-invalid {
  border-color: #dc3545;
}
.invalid-feedback {
  font-size: 0.875em;
  color: #dc3545;
}
</style>