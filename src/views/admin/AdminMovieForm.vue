<template>
<div class="container py-4">
<h2 class="text-uppercase fw-bold mb-4">
{{ isEditing ? 'Sửa Phim' : 'Thêm Phim Mới' }}
</h2>

<NotificationModal
modalId="movieFormNotification"
:title="notifState.title"
:message="notifState.message"
:type="notifState.type"
ref="notificationModalRef"
/>

<div class="card shadow">
<div class="card-body">
   <div v-if="(loading && isEditing) || loadingAllMovies" class="text-center py-5">
  <span class="spinner-border text-primary"></span> Đang tải dữ liệu...
 </div>

 <form v-else @submit.prevent="saveMovie" ref="formElement" novalidate> 

 <div class="row mb-3">
 <div class="col-md-6">
 <label for="title" class="form-label">Tên phim <span class="text-danger">*</span></label>
 <input type="text"
  id="title"
  class="form-control"
  :class="{ 'is-invalid': formErrors.title }"
  v-model.trim="movieForm.title"
  required
  placeholder="Tên phim"
      :disabled="loadingAllMovies">  <div v-if="formErrors.title" class="invalid-feedback d-block">{{ formErrors.title }}</div>
 </div>
 <div class="col-md-6">
 <label for="posterFile" class="form-label">Poster phim (Tải lên) <span class="text-danger">*</span></label>
 <input type="file"
  class="form-control"
  :class="{ 'is-invalid': formErrors.poster }"
  id="posterFile"
  @change="handleFileChange"
  accept="image/*"
  :disabled="isUploading">
 <div v-if="formErrors.poster" class="invalid-feedback d-block">{{ formErrors.poster }}</div>
 <small v-if="!isEditing && selectedFileName" class="text-muted d-block mt-1">Đã chọn: {{ selectedFileName }}</small>
 <small v-if="isEditing && movieForm.poster" class="text-muted d-block mt-1">Poster hiện tại: <a :href="movieForm.poster" target="_blank">Xem ảnh</a> (Chọn file mới để thay thế)</small>
 </div>
 </div>

 <div class="row mb-3">
 <div class="col-md-4">
 <label for="genre" class="form-label">Thể loại <span class="text-danger">*</span></label>
 <input type="text"
  id="genre"
  class="form-control"
  :class="{ 'is-invalid': formErrors.genre }"
  v-model.trim="movieForm.genre"
  required
  placeholder="Hành động, Viễn tưởng">
 <div v-if="formErrors.genre" class="invalid-feedback d-block">{{ formErrors.genre }}</div>
 </div>
 <div class="col-md-4">
 <label for="duration" class="form-label">Thời lượng (phút) <span class="text-danger">*</span></label>
 <input type="number"
  id="duration"
  class="form-control"
  :class="{ 'is-invalid': formErrors.duration }"
  v-model.number="movieForm.duration"
  required
  min="1" 
  placeholder="120">
 <div v-if="formErrors.duration" class="invalid-feedback d-block">{{ formErrors.duration }}</div>
 </div>
 <div class="col-md-4">
 <label for="rating" class="form-label">Phân loại (Rating) <span class="text-danger">*</span></label>
 <select class="form-select"
  id="rating"
  :class="{ 'is-invalid': formErrors.rating }"
  v-model="movieForm.rating"
  required>
  <option value="">-- Chọn phân loại --</option>
  <option value="P">P (Phổ biến)</option>
  <option value="K">K (Dưới 13 có GS)</option>
  <option value="C13">C13 (Trên 13)</option>
  <option value="C16">C16 (Trên 16)</option>
  <option value="C18">C18 (Trên 18)</option>
 </select>
 <div v-if="formErrors.rating" class="invalid-feedback d-block">{{ formErrors.rating }}</div>
 </div>
 </div>

 <div class="row mb-3">
 <div class="col-md-4">
 <label for="release_date" class="form-label">Ngày khởi chiếu <span class="text-danger">*</span></label>
 <input type="date"
  id="release_date"
  class="form-control"
  :class="{ 'is-invalid': formErrors.release_date }"
  v-model="movieForm.release_date"
  required>
 <div v-if="formErrors.release_date" class="invalid-feedback d-block">{{ formErrors.release_date }}</div>
 </div>
 <div class="col-md-4">
 <label for="country" class="form-label">Quốc gia</label>
 <input type="text"
  id="country"
  class="form-control"
  v-model.trim="movieForm.country"
  placeholder="Mỹ, Việt Nam">
 </div>
 <div class="col-md-4">
 <label for="status" class="form-label">Trạng thái <span class="text-danger">*</span></label>
 <select class="form-select"
  id="status"
  :class="{ 'is-invalid': formErrors.status }"
  v-model="movieForm.status"
  required>
  <option value="Đang chiếu">Đang chiếu</option>
  <option value="Sắp chiếu">Sắp chiếu</option>
  <option value="Ngừng chiếu">Ngừng chiếu</option>
 </select>
 <div v-if="formErrors.status" class="invalid-feedback d-block">{{ formErrors.status }}</div>
 </div>
 </div>
  
  <div class="row mb-3">
 <div class="col-md-6">
 <label for="price" class="form-label">Giá Vé Cơ Bản (VNĐ) <span class="text-danger">*</span></label>
 <input type="number"
  id="price" 
  class="form-control"
  :class="{ 'is-invalid': formErrors.price }"
  v-model.number="movieForm.price"
  required
  min="10000"
  placeholder="Ví dụ: 120000">
 <div v-if="formErrors.price" class="invalid-feedback d-block">{{ formErrors.price }}</div>
 </div>
 <div class="col-md-6">
 <label for="director" class="form-label">Đạo diễn</label>
  <input type="text"
  id="director"
  class="form-control"
v-model.trim="movieForm.director"
  placeholder="Kim Sung Hoon">
 <div v-if="formErrors.director" class="invalid-feedback d-block">{{ formErrors.director }}</div>
 </div>
 </div>

 <div class="row mb-3">
 <div class="col-12">
 <label for="actorsInput" class="form-label">Diễn viên (Cách nhau bằng dấu phẩy)</label>
 <input type="text"
  id="actorsInput"
  class="form-control"
  v-model="movieForm.actorsInput"
  placeholder="Diễn viên 1, Diễn viên 2">
 </div>
 </div>

 <div class="row mb-3">
 <div class="col-md-3 text-center">
 <label class="form-label d-block">Xem trước Poster <span class="text-danger">*</span></label>
 <div v-if="isUploading">
  <span class="spinner-border spinner-border-sm me-2"></span> Đang tải...
 </div>
 <img v-else-if="imagePreviewUrl || movieForm.poster" :src="imagePreviewUrl || movieForm.poster" alt="Preview" class="img-thumbnail"
  style="width: 120px; height: 180px; object-fit: cover;">
 <div v-else class="text-muted p-4 border rounded" :class="{ 'border-danger': formErrors.poster }">Không có ảnh</div>
 <div v-if="formErrors.poster" class="invalid-feedback d-block text-center mt-1">{{ formErrors.poster }}</div>
 </div>
 <div class="col-md-9">
 <label for="synopsis" class="form-label">Nội dung (Synopsis)</label>
 <textarea class="form-control"
   id="synopsis"
   v-model.trim="movieForm.synopsis"
   rows="6"
   placeholder="Nhập nội dung phim..."></textarea>
 </div>
 </div>

 <div class="d-flex justify-content-end gap-2 mt-4">
 <router-link :to="{ name: 'AdminMovies' }" class="btn btn-light">
 <i class="bi bi-arrow-left"></i> Trở về
 </router-link>
 <button type="button" class="btn btn-secondary" @click="resetForm" v-if="!isEditing">
 <i class="bi bi-arrow-counterclockwise"></i> Reset
 </button>
    <button type="submit" class="btn btn-success" :disabled="loading || isUploading || loadingAllMovies">
 <span v-if="loading || isUploading || loadingAllMovies" class="spinner-border spinner-border-sm me-2"></span>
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

const API_URL = 'http://localhost:3000/movie'
const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dgjcvckru/image/upload"; 
const CLOUDINARY_PRESET = "Movie_ASM"; 

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const isUploading = ref(false)
const isEditing = ref(false)
const movieId = ref(null)
const formElement = ref(null) 

// --- [THÊM MỚI] ---
const loadingAllMovies = ref(false) // State cho việc tải danh sách phim
const allMovies = ref([]) // Nơi lưu trữ danh sách phim
// --- [HẾT THÊM MỚI] ---

const notificationModalRef = ref(null)
const notifState = reactive({
title: 'Thông báo',
message: '',
type: 'info'
})

const formErrors = reactive({
title: '',
poster: '',
genre: '',
duration: '',
rating: '',
release_date: '',
status: '',
country: '',
director: '',
actorsInput: '',
synopsis: '',
price: '' 
});
const selectedFile = ref(null);
const selectedFileName = ref('');
const imagePreviewUrl = ref(''); 

const showNotification = (type, title, message, duration = 0) => {
notifState.type = type
notifState.title = title
notifState.message = message
notificationModalRef.value.show()
if (duration > 0) {
setTimeout(() => {
notificationModalRef.value?.hide();
}, duration);
}
}

const initialFormState = {
title: '',
poster: '', 
genre: '',
duration: null, 
country: '',
language: '', 
rating: '',
director: '',
actorsInput: '',
release_date: '',
status: 'Đang chiếu',
synopsis: '',
price: null 
}

const movieForm = reactive({ ...initialFormState })

// --- [THÊM MỚI] ---
// Hàm tải tất cả phim để kiểm tra trùng lặp
const fetchAllMovies = async () => {
  loadingAllMovies.value = true;
  try {
    const response = await axios.get(API_URL);
    allMovies.value = response.data; 
  } catch (error) {
    console.error('Lỗi khi tải danh sách phim:', error);
    showNotification('danger', 'Lỗi tải dữ liệu', 'Không thể tải danh sách phim để kiểm tra trùng lặp.');
  } finally {
    loadingAllMovies.value = false;
  }
};
// --- [HẾT THÊM MỚI] ---

const validateForm = () => {
Object.keys(formErrors).forEach(key => formErrors[key] = '');
let isValid = true;

if (!movieForm.title.trim()) { 
   formErrors.title = 'Tên phim là bắt buộc.'; 
   isValid = false; 
  } else {
    // --- [LOGIC KIỂM TRA TRÙNG LẶP] ---
    const formTitle = movieForm.title.trim().toLowerCase();
    const isDuplicate = allMovies.value.some(movie => {
      // 1. So sánh tên (không phân biệt hoa thường)
      const titleMatch = movie.title.trim().toLowerCase() === formTitle;
      
      // 2. Đảm bảo nó không phải là chính bộ phim đang sửa
      //    (Nếu đang thêm mới, isEditing là false, isNotSelf sẽ luôn là true)
      const isNotSelf = isEditing.value ? movie.id !== movieId.value : true;

      return titleMatch && isNotSelf;
    });

    if (isDuplicate) {
      formErrors.title = 'Tên phim này đã tồn tại. Vui lòng chọn tên khác.';
      isValid = false;
    }
    // --- [HẾT LOGIC KIỂM TRA TRÙNG LẶP] ---
  }

if (!movieForm.genre.trim()) { formErrors.genre = 'Thể loại là bắt buộc.'; isValid = false; }
if (movieForm.duration === null || movieForm.duration === undefined || movieForm.duration <= 0) {
 formErrors.duration = 'Thời lượng phải là số lớn hơn 0.'; isValid = false;
} else if (typeof movieForm.duration !== 'number') {
 const parsed = parseInt(movieForm.duration, 10);
 if (isNaN(parsed) || parsed <=0) { formErrors.duration = 'Thời lượng phải là số hợp lệ lớn hơn 0.'; isValid = false;}
 else { movieForm.duration = parsed; } 
}
if (!movieForm.rating) { formErrors.rating = 'Vui lòng chọn phân loại.'; isValid = false; }
if (!movieForm.release_date) { formErrors.release_date = 'Ngày khởi chiếu là bắt buộc.'; isValid = false; }
if (!movieForm.status) { formErrors.status = 'Vui lòng chọn trạng thái.'; isValid = false; }
if (movieForm.price === null || movieForm.price === undefined || movieForm.price <= 0 || isNaN(Number(movieForm.price))) {
 formErrors.price = 'Giá vé phải là số hợp lệ (> 0).';
 isValid = false;
} else if (typeof movieForm.price !== 'number') {
 const parsed = parseInt(movieForm.price, 10);
 if (isNaN(parsed) || parsed <= 0) { formErrors.price = 'Giá vé phải là số hợp lệ lớn hơn 0.'; isValid = false;}
 else { movieForm.price = parsed; } 
}
if (!selectedFile.value && !movieForm.poster) {
 formErrors.poster = 'Poster phim là bắt buộc.'; isValid = false;
}

if (movieForm.release_date) {
 const releaseDate = new Date(movieForm.release_date);
 
  // [CẬP NHẬT] Lấy ngày hiện tại
 const todayCheck = new Date();
  todayCheck.setHours(0, 0, 0, 0); // Đặt về 0 giờ để so sánh
 
 releaseDate.setHours(0, 0, 0, 0);

 const todayDateString = todayCheck.toLocaleDateString('vi-VN'); 

  // [CẬP NHẬT] Thay đổi logic: Trạng thái "Sắp chiếu" phải có ngày KC >= hôm nay
  // Trạng thái "Đang chiếu" phải có ngày KC <= hôm nay
  if (movieForm.status === 'Sắp chiếu' && releaseDate < todayCheck) {
    formErrors.release_date = `Phim "Sắp chiếu" không thể có ngày khởi chiếu trong quá khứ (${todayDateString}).`;
    isValid = false;
  }
  if (movieForm.status === 'Đang chiếu' && releaseDate > todayCheck) {
 formErrors.release_date = `Phim "Đang chiếu" không thể có ngày khởi chiếu trong tương lai (${todayDateString}).`;
 isValid = false;
 }
}

const inputs = formElement.value?.querySelectorAll('.form-control, .form-select');
inputs?.forEach(input => {
 const fieldName = input.id;
 if (fieldName && formErrors[fieldName]) {
 input.classList.add('is-invalid');
 } else if (fieldName) {
 input.classList.remove('is-invalid');
 }
});
const imgPreviewContainer = formElement.value?.querySelector('.border.rounded'); 
if (imgPreviewContainer) {
 if(formErrors.poster) imgPreviewContainer.classList.add('border-danger');
 else imgPreviewContainer.classList.remove('border-danger');
}

if (!isValid) {
  showNotification('warning', 'Thiếu hoặc sai thông tin', 'Vui lòng kiểm tra lại các trường có báo lỗi.');
 }
return isValid;
};

const resetForm = () => {
Object.assign(movieForm, initialFormState);
selectedFile.value = null; 
selectedFileName.value = '';
imagePreviewUrl.value = ''; 
const posterFileInput = document.getElementById('posterFile');
if (posterFileInput) {
posterFileInput.value = ''; 
}
Object.keys(formErrors).forEach(key => formErrors[key] = ''); 
const inputs = formElement.value?.querySelectorAll('.is-invalid'); 
inputs?.forEach(input => input.classList.remove('is-invalid'));
const imgPreviewContainer = formElement.value?.querySelector('.border-danger');
imgPreviewContainer?.classList.remove('border-danger');
}

const handleFileChange = (e) => {
const file = e.target.files[0];
if (file) {
 selectedFile.value = file;
 selectedFileName.value = file.name;
 const reader = new FileReader();
 reader.onload = (event) => {
 imagePreviewUrl.value = event.target.result;
 };
 reader.readAsDataURL(file);
 if (formErrors.poster) {
 formErrors.poster = '';
 const posterInput = document.getElementById('posterFile');
 posterInput?.classList.remove('is-invalid');
 const imgPreviewContainer = formElement.value?.querySelector('.border-danger');
 imgPreviewContainer?.classList.remove('border-danger');
 }
} else {
 selectedFile.value = null;
 selectedFileName.value = '';
 imagePreviewUrl.value = ''; 
}
};


const uploadImageToCloudinary = async () => {
if (!selectedFile.value) return movieForm.poster; 

isUploading.value = true;
const formData = new FormData();
formData.append("file", selectedFile.value);
formData.append("upload_preset", CLOUDINARY_PRESET);

try {
 const res = await axios.post(CLOUDINARY_URL, formData);
 isUploading.value = false;
 showNotification('success', 'Tải ảnh', 'Tải ảnh lên Cloudinary thành công!', 2000)
 return res.data.secure_url; 
} catch (err) {
 console.error("Cloudinary upload error:", err);
 isUploading.value = false;
 showNotification('danger', 'Lỗi tải ảnh', 'Lỗi upload ảnh lên Cloudinary! Phim sẽ được lưu mà không có poster mới.')
 return movieForm.poster;
}
};


const fetchMovieData = async (id) => {
loading.value = true
try {
const response = await axios.get(`${API_URL}/${id}`)
Object.assign(movieForm, response.data)
movieForm.actorsInput = response.data.actors ? response.data.actors.join(', ') : ''
movieForm.price = Number(response.data.price) || null; 
selectedFile.value = null;
selectedFileName.value = '';
imagePreviewUrl.value = '';
const posterFileInput = document.getElementById('posterFile');
if (posterFileInput) posterFileInput.value = '';

} catch (error) {
console.error('Lỗi khi tải dữ liệu phim:', error)
showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu phim.')
router.push({ name: 'AdminMovies' })
} finally {
loading.value = false
}
}

const saveMovie = async () => {
// Hàm validateForm giờ đã bao gồm kiểm tra trùng lặp
const isValid = validateForm();
if (!isValid) {
return;
}

loading.value = true; 
const uploadedPosterUrl = await uploadImageToCloudinary(); 
if (isUploading.value) {
loading.value = false;
return;
}

const movieData = {
...movieForm,
poster: uploadedPosterUrl, 
actors: movieForm.actorsInput ? movieForm.actorsInput.split(',').map(a => a.trim()) : [],
I: 'actorsInput', // Sửa lỗi 'actorsInput: undefined' thành 'actorsInput: movieForm.actorsInput' nếu bạn muốn lưu lại chuỗi, hoặc xóa nó đi. Tôi sẽ xóa nó.
duration: Number(movieForm.duration) || 0,
price: Number(movieForm.price) || 0 
}
// Xóa key actorsInput khỏi object gửi đi
delete movieData.actorsInput;

try {
if (isEditing.value) {
await axios.patch(`${API_URL}/${movieId.value}`, movieData)
} else {
movieData.createdAt = new Date().toISOString();
delete movieData.id;
await axios.post(API_URL, movieData)
}

router.push({ name: 'AdminMovies', query: { message: 'save_success' } })

} catch (error) {
console.error('Lỗi khi lưu/cập nhật phim:', error)
showNotification('danger', 'Lỗi', `Lỗi: ${error.message}. Vui lòng kiểm tra server.`)
} finally {
loading.value = false;
isUploading.value = false; 
}
}

// [CẬP NHẬT] onMounted
onMounted(async () => {
  // Luôn tải danh sách phim để kiểm tra trùng lặp
  await fetchAllMovies(); 

  if (route.params.id) {
    isEditing.value = true;
    movieId.value = route.params.id;
    await fetchMovieData(movieId.value); // Tải dữ liệu phim cụ thể để sửa
  } else {
    isEditing.value = false;
    resetForm();
  }
})
</script>

<style scoped>
.img-thumbnail {
border: 1px solid #dee2e6;
border-radius: .25rem;
padding: .25rem;
}
.img-thumbnail.border-danger, .border.rounded.border-danger {
border-color: #dc3545 !important;
}

.form-control.is-invalid, .form-select.is-invalid {
border-color: #dc3545;
}
.invalid-feedback {
font-size: 0.875em;
color: #dc3545;
}
.invalid-feedback.d-block {
display: block !important;
}
</style>