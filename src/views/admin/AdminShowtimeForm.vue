<template>
  <div class="container py-4">
    <h2 class="text-uppercase fw-bold mb-4">
      {{ isEditing ? 'Sửa Thông Tin Suất Chiếu' : 'Thêm Suất Chiếu Mới' }}
    </h2>

    <NotificationModal
      modalId="showtimeFormNotification"
      :title="notifState.title"
      :message="notifState.message"
      :type="notifState.type"
      ref="notificationModalRef"
    />

    <div class="card shadow">
      <div class="card-body">
        <div v-if="loading || loadingMovies || loadingRooms" class="text-center py-5">
          <span class="spinner-border text-primary"></span> Đang tải dữ liệu...
        </div>

        <form v-else @submit.prevent="saveShowtime" ref="formElement" novalidate>
          <div class="row mb-3">
            <div class="col-md-6">
              <label for="movieId" class="form-label">Phim <span class="text-danger">*</span></label>
              <select 
                id="movieId" 
                class="form-select"
                v-model="showtimeForm.movieId"
                required
                :disabled="loadingMovies">
                <option value="">-- Chọn Phim --</option>
                <option v-for="movie in movies" :key="movie.id" :value="movie.id">
                  {{ movie.title }} (Giá vé: {{ formatCurrency(movie.price) }})
                </option>
              </select>
              <div v-if="formErrors.movieId" class="invalid-feedback d-block">{{ formErrors.movieId }}</div>
              <small v-if="selectedMovieReleaseDate" class="text-muted">Ngày công chiếu: {{ formatDate(selectedMovieReleaseDate) }}</small>
            </div>
            
            <div class="col-md-6">
              <label for="selectedCinema" class="form-label">Rạp Chiếu <span class="text-danger">*</span></label>
              <select 
                id="selectedCinema" 
                class="form-select"
                v-model.number="selectedCinema"
                required
                :disabled="loadingRooms || isEditing">
                <option value="">-- Chọn Rạp --</option>
                <option v-for="cinema in cinemas" :key="cinema.id" :value="cinema.id">{{ cinema.name }}</option>
              </select>
              <div v-if="formErrors.selectedCinema" class="invalid-feedback d-block">{{ formErrors.selectedCinema }}</div>
            </div>
          </div>
          
          <div class="row mb-3">
            <div class="col-md-4">
              <label for="date" class="form-label">Ngày Chiếu <span class="text-danger">*</span></label>
              <input type="date"
                     id="date" 
                     class="form-control"
                     v-model="showtimeForm.date"
                     required>
              <div v-if="formErrors.date" class="invalid-feedback d-block">{{ formErrors.date }}</div>
            </div>
            <div class="col-md-4">
              <label for="roomId" class="form-label">Phòng Chiếu <span class="text-danger">*</span></label>
              <select 
                id="roomId" 
                class="form-select"
                v-model="showtimeForm.roomId"
                required
                :disabled="!selectedCinema || filteredRooms.length === 0 || loadingRooms">
                <option value="">-- Chọn Phòng --</option>
                <option v-if="!selectedCinema" disabled>Vui lòng chọn Rạp trước</option>
                <option v-for="room in filteredRooms" :key="room.id" :value="room.id">{{ room.name }} ({{ room.id }})</option>
              </select>
              <div v-if="formErrors.roomId" class="invalid-feedback d-block">{{ formErrors.roomId }}</div>
            </div>
            <div class="col-md-4">
              <label for="time" class="form-label">Giờ Chiếu <span class="text-danger">*</span></label>
              <input type="time"
                     id="time" 
                     class="form-control"
                     v-model="showtimeForm.time"
                     required>
              <div v-if="formErrors.time" class="invalid-feedback d-block">{{ formErrors.time }}</div>
            </div>
          </div>
          
          <div class="d-flex justify-content-end gap-2 mt-4">
            <router-link :to="{ name: 'AdminShowtimes' }" class="btn btn-light">
              <i class="bi bi-arrow-left"></i> Trở về
            </router-link>
            <button type="button" class="btn btn-secondary" @click="resetForm" v-if="!isEditing">
              <i class="bi bi-arrow-counterclockwise"></i> Reset
            </button>
            <button type="submit" class="btn btn-success" :disabled="loading || loadingMovies || loadingRooms">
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
import { ref, reactive, onMounted, computed, watch } from 'vue'
import axios from 'axios'
import { useRoute, useRouter } from 'vue-router'
import NotificationModal from '@/components/NotificationModal.vue'

const API_SHOWTIMES = 'http://localhost:3000/showtimes'
const API_MOVIES = 'http://localhost:3000/movie'
const API_ROOMS = 'http://localhost:3000/rooms'
const API_CINEMAS = 'http://localhost:3000/cinemas'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const loadingMovies = ref(false)
const loadingRooms = ref(false)
const isEditing = ref(false)
const showtimeId = ref(null)
const formElement = ref(null)

const movies = ref([])
const rooms = ref([])
const cinemas = ref([])
const allShowtimes = ref([]);

const selectedCinema = ref('');

const notificationModalRef = ref(null)
const notifState = reactive({
  title: 'Thông báo',
  message: '',
  type: 'info'
})

const formErrors = reactive({
  movieId: '',
  roomId: '',
  date: '',
  time: '',
  selectedCinema: ''
});

const showNotification = (type, title, message) => {
  notifState.type = type
  notifState.title = title
  notifState.message = message
  notificationModalRef.value.show()
}

const initialFormState = {
  movieId: '',
  roomId: '',
  date: '',
  time: '',
  price: null,
}

const showtimeForm = reactive({ ...initialFormState })

const selectedMovie = computed(() => {
  return movies.value.find(m => m.id === showtimeForm.movieId);
});

const selectedMovieReleaseDate = computed(() => {
  return selectedMovie.value ? selectedMovie.value.release_date : null;
});

const selectedMovieDuration = computed(() => {
  return selectedMovie.value ? Number(selectedMovie.value.duration) : null;
});

const selectedMoviePrice = computed(() => {
  return selectedMovie.value ? Number(selectedMovie.value.price) : null;
});


const filteredRooms = computed(() => {
  const cinemaId = Number(selectedCinema.value);
  if (!cinemaId) return [];

  return rooms.value.filter(room => room.cinemaId === cinemaId);
});

watch(selectedCinema, () => {
  showtimeForm.roomId = '';
  formErrors.selectedCinema = '';
  formErrors.roomId = '';
});

watch(() => showtimeForm.movieId, () => {
  formErrors.movieId = '';
  formErrors.date = '';
});


const formatCurrency = (value) => {
  if (typeof value !== 'number' || isNaN(value) || value === null) return 'N/A';
  return value.toLocaleString('vi-VN') + ' VNĐ';
}

const formatDate = (dateString) => {
  if (!dateString || dateString.length !== 10 || !dateString.includes('-')) return dateString
  const parts = dateString.split('-')
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}


const checkOverlap = (newDate, newTime, newDuration, newRoomId, excludeShowtimeId = null) => {
  if (!newDate || !newTime || !newDuration || !newRoomId) return null;

  const newStartTime = new Date(`${newDate}T${newTime}`);
  const newEndTime = new Date(newStartTime.getTime() + newDuration * 60000);

  const CLEANUP_TIME = 15; 

  for (const existingShowtime of allShowtimes.value) {
    if (existingShowtime.id === excludeShowtimeId) continue;

    if (existingShowtime.roomId === newRoomId) {

      const existingMovie = movies.value.find(m => m.id === existingShowtime.movieId);
      const existingDuration = existingMovie ? Number(existingMovie.duration) : 120;

      const existingStartTime = new Date(`${existingShowtime.date}T${existingShowtime.time}`);

      const totalExistingTime = existingDuration + CLEANUP_TIME;

      const existingEndTimeWithCleanup = new Date(existingStartTime.getTime() + totalExistingTime * 60000);

      if (newStartTime < existingEndTimeWithCleanup && newEndTime > existingStartTime) {
        return existingShowtime;
      }
    }
  }
  return null;
};


const validateForm = () => {
  Object.keys(formErrors).forEach(key => formErrors[key] = '');
  let isValid = true;

  if (!showtimeForm.movieId) { formErrors.movieId = 'Phim là bắt buộc.'; isValid = false; }
  if (!selectedCinema.value) { formErrors.selectedCinema = 'Rạp là bắt buộc.'; isValid = false; }
  if (!showtimeForm.roomId) { formErrors.roomId = 'Phòng chiếu là bắt buộc.'; isValid = false; }
  if (!showtimeForm.date) { formErrors.date = 'Ngày chiếu là bắt buộc.'; isValid = false; }
  if (!showtimeForm.time) { formErrors.time = 'Giờ chiếu là bắt buộc.'; isValid = false; }

  if (!isValid) {
    showNotification('warning', 'Lỗi nhập liệu', 'Vui lòng kiểm tra lại các trường bắt buộc.');
    return false;
  }

  const movieReleaseDate = selectedMovieReleaseDate.value;
  const movieDuration = selectedMovieDuration.value;
  
  if (!movieDuration || movieDuration <= 0) {
    formErrors.movieId = 'Phim đã chọn không có thời lượng hợp lệ.';
    isValid = false;
  }
  if (selectedMoviePrice.value === null) {
    formErrors.movieId = 'Phim đã chọn không có giá vé hợp lệ.';
    isValid = false;
  }

  if (movieReleaseDate) {
    const releaseDate = new Date(movieReleaseDate);
    const showtimeDate = new Date(showtimeForm.date);

    releaseDate.setHours(0, 0, 0, 0);
    showtimeDate.setHours(0, 0, 0, 0);

    if (showtimeDate < releaseDate) {
      formErrors.date = `Ngày chiếu phải sau hoặc bằng ngày công chiếu (${formatDate(movieReleaseDate)}).`;
      isValid = false;
    }
  }

  if (isValid && movieDuration) {
    const overlap = checkOverlap(
      showtimeForm.date,
      showtimeForm.time,
      movieDuration,
      showtimeForm.roomId,
      isEditing.value ? showtimeId.value : null
    );

    if (overlap) {
      formErrors.time = `Bị trùng lịch với suất chiếu ${overlap.id} (${overlap.date} ${overlap.time}) trong cùng phòng.`;
      isValid = false;
    }
  }

  if (!isValid) {
    showNotification('warning', 'Lỗi logic', 'Vui lòng kiểm tra các ràng buộc về ngày chiếu và trùng lịch.');
    return false;
  }

  return true;
};

const resetForm = () => {
  Object.assign(showtimeForm, initialFormState);
  selectedCinema.value = '';
  Object.keys(formErrors).forEach(key => formErrors[key] = '');
}

const fetchDependencies = async () => {
  loadingMovies.value = true;
  loadingRooms.value = true;
  try {
    const [moviesRes, roomsRes, cinemasRes, showtimesRes] = await Promise.all([
      axios.get(API_MOVIES),
      axios.get(API_ROOMS),
      axios.get(API_CINEMAS),
      axios.get(API_SHOWTIMES)
    ]);

    movies.value = moviesRes.data
      .filter(m => m.status === 'Đang chiếu' || m.status === 'Sắp chiếu')
      .map(m => ({
        ...m,
        price: Number(m.price) || 0 
      }));
    
    rooms.value = roomsRes.data.map(r => ({ ...r, cinemaId: Number(r.cinemaId) }));
    cinemas.value = cinemasRes.data.map(c => ({ ...c, id: Number(c.id) }));
    allShowtimes.value = showtimesRes.data;

  } catch (error) {
    showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu Phim/Phòng/Rạp/Suất chiếu.');
  } finally {
    loadingMovies.value = false;
    loadingRooms.value = false;
  }
}

const fetchShowtimeData = async (id) => {
  loading.value = true
  try {
    const response = await axios.get(`${API_SHOWTIMES}/${id}`)
    Object.assign(showtimeForm, response.data)
    showtimeForm.price = Number(response.data.price) 

    const room = rooms.value.find(r => r.id === response.data.roomId);
    if (room) {
      selectedCinema.value = room.cinemaId;
    }

  } catch (error) {
    console.error('Lỗi khi tải dữ liệu suất chiếu:', error)
    showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu suất chiếu.')
    router.push({ name: 'AdminShowtimes' })
  } finally {
    loading.value = false
  }
}

const saveShowtime = async () => {
  const isValid = validateForm();
  if (!isValid) {
    return;
  }
  
  const priceFromMovie = selectedMoviePrice.value;
  if (priceFromMovie === null) {
     showNotification('danger', 'Lỗi', 'Không thể lấy giá vé từ phim đã chọn.');
     return;
  }

  loading.value = true
  const showtimeData = {
    ...showtimeForm,
    price: priceFromMovie,
  }

  try {
    if (isEditing.value) {
      await axios.patch(`${API_SHOWTIMES}/${showtimeId.value}`, showtimeData)
    } else {
      await axios.post(API_SHOWTIMES, showtimeData)
    }
    router.push({ name: 'AdminShowtimes', query: { message: 'save_success' } })
  } catch (error) {
    console.error('Lỗi khi lưu suất chiếu:', error)
    showNotification('danger', 'Lỗi', `Lỗi: ${error.message}. Vui lòng kiểm tra server.`)
    loading.value = false
  }
}

onMounted(async () => {
  await fetchDependencies(); // Tải tất cả dữ liệu (phim, phòng, rạp)
  
  if (route.params.id) {
    // --- CHẾ ĐỘ SỬA ---
    isEditing.value = true
    showtimeId.value = route.params.id
    await fetchShowtimeData(showtimeId.value) // Tải dữ liệu suất chiếu cụ thể
  } else {
    // --- CHẾ ĐỘ THÊM MỚI ---
    isEditing.value = false
    resetForm()
    
    // --- LOGIC MỚI: KIỂM TRA QUERY PARAM TỪ URL ---
    if (route.query.cinemaId) {
      const cinemaIdFromQuery = Number(route.query.cinemaId);
      // Kiểm tra xem ID rạp này có tồn tại trong danh sách đã tải không
      if (cinemas.value.some(c => c.id === cinemaIdFromQuery)) {
        selectedCinema.value = cinemaIdFromQuery; // Tự động chọn rạp
      }
    }
    // --- KẾT THÚC LOGIC MỚI ---
  }
})
</script>

<style scoped>
.invalid-feedback {
  font-size: 0.875em;
  color: #dc3545;
}
</style>