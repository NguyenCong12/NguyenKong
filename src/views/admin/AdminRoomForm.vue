<template>
  <div class="container py-4">
    <h2 class="text-uppercase fw-bold mb-4">
      {{ isEditing ? 'Sửa Thông Tin Phòng Chiếu' : 'Thêm Phòng Chiếu Mới' }}
    </h2>

    <NotificationModal
      modalId="roomFormNotification"
      :title="notifState.title"
      :message="notifState.message"
      :type="notifState.type"
      ref="notificationModalRef"
    />

    <div class="card shadow">
      <div class="card-body">
        <div v-if="loading || loadingCinemas || loadingRooms" class="text-center py-5">
           <span class="spinner-border text-primary"></span> Đang tải dữ liệu...
        </div>

        <form v-else @submit.prevent="saveRoom" ref="formElement" novalidate>
          <div class="row mb-3">
            <div class="col-md-6">
              <label for="name" class="form-label">Tên Phòng <span class="text-danger">*</span></label>
              <input type="text"
                     id="name" 
                     class="form-control"
                     v-model.trim="roomForm.name"
                     required
                     placeholder="Ví dụ: Phòng 1 (IMAX)">
              <div v-if="formErrors.name" class="invalid-feedback d-block">{{ formErrors.name }}</div>
            </div>
            <div class="col-md-6">
              <label for="cinemaId" class="form-label">Thuộc Rạp <span class="text-danger">*</span></label>
              <select 
                id="cinemaId" 
                class="form-select"
                v-model="roomForm.cinemaId"
                required
                :disabled="loadingCinemas">
                <option value="">-- Chọn Rạp --</option>
                <option v-if="loadingCinemas" disabled>Đang tải rạp...</option>
                <option v-for="cinema in cinemas" :key="cinema.id" :value="cinema.id">{{ cinema.name }}</option>
              </select>
              <div v-if="formErrors.cinemaId" class="invalid-feedback d-block">{{ formErrors.cinemaId }}</div>
            </div>
          </div>
          
          <div class="d-flex justify-content-end gap-2 mt-4">
            <router-link :to="{ name: 'AdminRooms' }" class="btn btn-light">
              <i class="bi bi-arrow-left"></i> Trở về
            </router-link>
            <button type="button" class="btn btn-secondary" @click="resetForm" v-if="!isEditing">
              <i class="bi bi-arrow-counterclockwise"></i> Reset
            </button>
            <button type="submit" class="btn btn-success" :disabled="loading">
              <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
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

const API_ROOMS = 'http://localhost:3000/rooms'
const API_CINEMAS = 'http://localhost:3000/cinemas'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const loadingCinemas = ref(false)
const loadingRooms = ref(false) // Thêm state loading cho rooms
const isEditing = ref(false)
const roomId = ref(null)
const formElement = ref(null)

const cinemas = ref([]) 
const allRooms = ref([]) // Thêm: Dùng để kiểm tra trùng lặp

const notificationModalRef = ref(null)
const notifState = reactive({
  title: 'Thông báo',
  message: '',
  type: 'info'
})

const formErrors = reactive({
  name: '',
  cinemaId: ''
});

const showNotification = (type, title, message) => {
  notifState.type = type
  notifState.title = title
  notifState.message = message
  notificationModalRef.value?.show() 
}

const initialFormState = {
  name: '',
  cinemaId: ''
}

// Sửa lỗi gõ phím từ lần trước
const roomForm = reactive({ ...initialFormState }) 

const validateForm = () => {
    Object.keys(formErrors).forEach(key => formErrors[key] = '');
    let isValid = true;
    
    // Chuẩn hóa dữ liệu đầu vào
    const roomName = roomForm.name.trim().toLowerCase();
    const cinemaId = Number(roomForm.cinemaId);

    if (!roomName) {
        formErrors.name = 'Tên phòng là bắt buộc.';
        isValid = false;
    }
    if (!cinemaId || cinemaId === 0) {
        formErrors.cinemaId = 'Vui lòng chọn rạp cho phòng này.';
        isValid = false;
    }

    // --- LOGIC KIỂM TRA TRÙNG LẶP ---
    if (isValid) { // Chỉ kiểm tra nếu các trường trên đã OK
      const isDuplicate = allRooms.value.some(room => {
        
        // 1. Tên phòng có giống nhau không (không phân biệt hoa/thường)
        const nameMatch = room.name.trim().toLowerCase() === roomName;
        
        // 2. Có cùng ID rạp không
        const cinemaMatch = Number(room.cinemaId) === cinemaId;
        
        // 3. (Quan trọng) ID phòng có khác với phòng đang sửa không
        //    (Nếu là "Thêm mới", isEditing = false, isNotSelf sẽ luôn là true)
        //    (Nếu là "Sửa", nó phải kiểm tra khác ID của chính nó)
        const isNotSelf = isEditing.value ? room.id !== roomId.value : true;

        return nameMatch && cinemaMatch && isNotSelf;
      });

      if (isDuplicate) {
        formErrors.name = 'Tên phòng này đã tồn tại trong rạp bạn đã chọn.';
        isValid = false;
      }
    }
    // --- KẾT THÚC LOGIC KIỂM TRA ---

    const inputs = formElement.value?.querySelectorAll('.form-control, .form-select');
    inputs?.forEach(input => {
        const fieldName = input.id;
        if (fieldName && formErrors[fieldName]) {
            input.classList.add('is-invalid');
        } else if (fieldName) {
            input.classList.remove('is-invalid');
        }
    });

    return isValid;
};

const resetForm = () => {
  Object.assign(roomForm, initialFormState);
  Object.keys(formErrors).forEach(key => formErrors[key] = '');
  const inputs = formElement.value?.querySelectorAll('.is-invalid');
  inputs?.forEach(input => input.classList.remove('is-invalid'));
}

// Cập nhật: Tải cả rạp và phòng
const fetchDependencies = async () => {
  loadingCinemas.value = true;
  loadingRooms.value = true;
  try {
    const [cinemasRes, roomsRes] = await Promise.all([
      axios.get(API_CINEMAS),
      axios.get(API_ROOMS) // Tải tất cả các phòng
    ]);
    
    cinemas.value = cinemasRes.data.map(c => ({ ...c, id: Number(c.id) }));
    allRooms.value = roomsRes.data; // Lưu lại để kiểm tra

  } catch (error) {
    console.error('Lỗi khi tải dependencies:', error);
    showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu rạp hoặc phòng.');
  } finally {
    loadingCinemas.value = false;
    loadingRooms.value = false;
  }
}

const fetchRoomData = async (id) => {
  loading.value = true
  try {
    const response = await axios.get(`${API_ROOMS}/${id}`)
    Object.assign(roomForm, response.data)
    roomForm.cinemaId = Number(response.data.cinemaId); 
  } catch (error) {
    console.error('Lỗi khi tải dữ liệu phòng:', error)
    showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu phòng.')
    router.push({ name: 'AdminRooms' })
  } finally {
    loading.value = false
  }
}

const saveRoom = async () => {
  // Hàm validateForm giờ đã bao gồm kiểm tra trùng lặp
  const isValid = validateForm();
  if (!isValid) {
    showNotification('warning', 'Thiếu thông tin hoặc bị trùng', 'Vui lòng kiểm tra lại các trường có báo lỗi.');
    return;
  }

  loading.value = true
  const roomData = {
    ...roomForm,
    cinemaId: Number(roomForm.cinemaId) 
  }

  try {
    if (isEditing.value) {
      await axios.patch(`${API_ROOMS}/${roomId.value}`, roomData)
    } else {
      delete roomData.id; 
      await axios.post(API_ROOMS, roomData)
    }
    router.push({ name: 'AdminRooms', query: { message: 'save_success' } })
  } catch (error) {
    console.error('Lỗi khi lưu phòng:', error)
    showNotification('danger', 'Lỗi', `Lỗi: ${error.message}. Vui lòng kiểm tra server.`)
    loading.value = false
  }
}

onMounted(async () => {
  // Cập nhật: Tải tất cả dependencies
  await fetchDependencies(); 
  
  if (route.params.id) {
    isEditing.value = true
    roomId.value = route.params.id
    // Phải đợi fetchDependencies chạy xong
    await fetchRoomData(roomId.value)
  } else {
    isEditing.value = false
    resetForm()
  }
})
</script>

<style scoped>
.form-control.is-invalid, .form-select.is-invalid {
  border-color: #dc3545;
}
.invalid-feedback {
  font-size: 0.875em;
  color: #dc3545;
}
</style>