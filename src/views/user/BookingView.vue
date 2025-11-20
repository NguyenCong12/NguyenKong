<template>
<div class="container my-5 pt-5 text-dark booking-view" style="background-color: #f8f9fa;">
 <div v-if="loading" class="text-center py-5">
 <div class="spinner-border text-danger" role="status">
  <span class="visually-hidden">Đang tải...</span>
 </div>
 <p class="mt-2 text-danger">Đang tải dữ liệu phim và suất chiếu...</p>
 </div>
 <div v-else-if="!movie">
 <h2 class="text-center text-danger">Không tìm thấy phim!</h2>
 </div>
 <div v-else>
 <h2 class="fw-bold mb-4 text-danger">Đặt Vé: {{ movie.title }}</h2>
 <div class="row">
  <div class="col-md-4 mb-4 d-flex flex-column align-items-center">
    <img :src="getImageUrl" class="img-fluid rounded shadow-lg mb-3 movie-poster"
   style="width: 230px; height: 350px; object-fit: cover;" :alt="movie.title" />
  <h5 class="text-info mt-3">Tóm tắt</h5>
  <p class="small text-dark">{{ movie.synopsis || 'Nội dung đang cập nhật...' }}</p>
  </div>
  <div class="col-md-8">
  <div class="card bg-light border-dark p-4">
   <h5 class="fw-bold text-dark mb-3"><i class="bi bi-geo-alt-fill me-2"></i>Chọn Rạp Chiếu</h5>
   <div class="d-flex flex-wrap gap-2 mb-4">
   <button v-for="cinema in availableCinemas" :key="cinema.id" @click="selectCinema(cinema.id)"
    :class="['btn', selectedCinemaId === cinema.id ? 'btn-danger' : 'btn-outline-danger']"
    :disabled="isBooking || !cinema.hasShowtimes" :title="cinema.location">
    {{ cinema.name }} <span v-if="!cinema.hasShowtimes" class="badge bg-secondary ms-1">Hết suất</span>
   </button>
   </div>
   <p v-if="!allCinemas.length" class="text-danger small">Không có rạp chiếu nào trong hệ thống.
   </p>
   <hr v-if="selectedCinemaId" class="border-dark">
   <div v-if="selectedCinemaId">
   <h5 class="fw-bold text-dark mb-3"><i class="bi bi-calendar-day me-2"></i>Chọn Ngày Chiếu
   </h5>
   <div class="d-flex flex-wrap gap-2 mb-4">
    <button v-for="date in availableDates" :key="date" @click="selectDate(date)"
    :class="['btn', selectedDate === date ? 'btn-warning' : 'btn-outline-warning']"
    :disabled="isBooking">
    {{ formatDate(date) }}
    </button>
   </div>
   <p v-if="!availableDates.length" class="text-danger small">Không có suất chiếu nào cho rạp
    này trong tương lai gần.</p>
   </div>
   <div v-if="selectedDate">
   <hr class="border-dark">
   <h5 class="fw-bold text-dark my-3"><i class="bi bi-clock-fill me-2"></i>Chọn Suất Chiếu
   </h5>
   <div class="d-flex flex-wrap gap-3 mb-4">
    <button v-for="show in filteredShowtimes" :key="show.id" @click="selectShowtime(show)"
    :class="['btn', selectedShowtimeId === show.id ? 'btn-primary' : 'btn-outline-dark']"
    :disabled="isBooking"
    :title="`Phòng: ${show.roomName} - Giá: ${formatCurrency(show.price)}`">
    {{ show.time }}
    </button>
   </div>
   </div>
   <div v-if="selectedShowtimeId">
   <hr class="border-dark">
   <h5 class="fw-bold text-dark my-3"><i class="bi bi-person-check-fill me-2"></i>Chọn Ghế
   </h5>
   <div class="seat-selector-container text-center">
    <div class="screen-indicator mb-4 p-2 bg-dark rounded text-white small">MÀN HÌNH
    </div>
    <div class="legend mb-4 d-flex justify-content-center gap-3">
    <div class="d-flex align-items-center">
     <span class="seat-item available me-1"></span> Ghế trống
    </div>
    <div class="d-flex align-items-center">
     <span class="seat-item reserved me-1"></span> Đã đặt
    </div>
    <div class="d-flex align-items-center">
     <span class="seat-item selected me-1"></span> Đang chọn
    </div>
    </div>
        <div class="overflow-auto pb-3"> 
     <div v-if="seatsMap.length > 0"
     class="seat-map d-inline-block p-3 rounded bg-dark bg-opacity-75">
     <div v-for="(row, rowIndex) in seatsMap" :key="rowIndex"
      class="seat-row d-flex justify-content-center gap-2 mb-2">
      <div v-for="(seat, seatIndex) in row" :key="seatIndex"
      :class="['seat-item', seat.status]" :title="`${seat.name} (${seat.status})`"
      @click="handleSeatClick(seat)"> 
      {{ seat.name.slice(0, 1) + seat.name.slice(1) }}
      </div>
     </div>
     </div>
     <div v-else-if="seatLoading" class="text-center py-3 text-dark">
     <div class="spinner-border text-info spinner-border-sm" role="status"></div> Đang
     tải sơ đồ ghế...
     </div>
    </div>
   </div>
   <div class="mt-3 p-3 bg-secondary bg-opacity-25 rounded text-dark">
    <p class="mb-1">
    **Ghế đã chọn:** <span v-if="selectedSeats.length > 0" class="fw-bold text-danger">
     {{ selectedSeats.join(', ') }}
    </span>
    <span v-else class="text-muted small">(Vui lòng chọn ghế)</span>
    </p>
    <p class="mb-0">
    **Số lượng:** <span class="fw-bold text-primary">{{ selectedSeats.length }}</span>
    </p>
    <p class="mb-0">
    **Giá vé:** <span class="text-dark fw-bold">{{ formatCurrency(movie.price) }}</span> 
    </p>
    <p class="mb-0">
    **Tổng tiền dự kiến:** <span class="text-danger fw-bold">
     {{ formatCurrency(movie.price * selectedSeats.length) }}
    </span>
    </p>
   </div>
   </div>
   <div v-if="selectedShowtimeId"
   class="mt-4 p-3 border rounded border-danger bg-danger bg-opacity-25 text-dark">
   <h5 class="text-danger mb-3">Thông tin Đặt Vé</h5>
   <p class="text-dark"><strong>Phim:</strong> {{ movie.title }}</p>
   <p class="text-dark"><strong>Rạp:</strong> {{ selectedCinema.name }}</p>
   <p class="text-dark"><strong>Ngày:</strong> {{ formatDate(selectedShowtime.date) }}</p>
   <p class="text-dark"><strong>Giờ:</strong> {{ selectedShowtime.time }}</p>
   <p class="text-dark"><strong>Phòng:</strong> {{ selectedShowtime.roomName }}</p>
   <p class="text-dark"><strong>Ghế:</strong> {{ selectedSeats.join(', ') }}</p>
   <p class="fs-4 text-dark">
    <strong>Tổng cộng:</strong> <span class="text-danger fw-bold">{{
    formatCurrency(movie.price * selectedSeats.length) }}</span>
   </p>
   <button class="btn btn-danger w-100 btn-lg mt-3" @click="submitBooking"
    :disabled="isBooking || !isLoggedIn || selectedSeats.length === 0 || isAdmin">
    <span v-if="isBooking" class="spinner-border spinner-border-sm me-2"></span>
    {{ isLoggedIn && isAdmin ? 'QUẢN TRỊ VIÊN KHÔNG ĐƯỢC ĐẶT' : `TIẾN HÀNH THANH TOÁN (${selectedSeats.length} VÉ)` }}
   </button>
   
   <p v-if="!isLoggedIn || isAdmin" class="text-center text-muted small mt-2">
    {{ isAdmin ? 'Quản trị viên chỉ có thể xem trạng thái ghế.' : 'Vui lòng Đăng nhập để đặt vé.' }}
   </p>
   </div>
  </div>
  </div>
 </div>
 </div>
 <div v-if="message" :class="messageTypeClass" class="alert fixed-bottom m-4 fade show" role="alert">
 {{ message }}
 <button type="button" class="btn-close" @click="message = ''" aria-label="Close"></button>
 </div>
</div>
</template>
<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();
const movie = ref(null);
const loading = ref(true);
const isBooking = ref(false);

const API_URL_BASE = 'http://localhost:3000';
const MOVIE_URL = `${API_URL_BASE}/movie`;
const SHOWTIMES_URL = `${API_URL_BASE}/showtimes`;
const ROOMS_URL = `${API_URL_BASE}/rooms`;
const CINEMAS_URL = `${API_URL_BASE}/cinemas`;
const SEATS_URL = `${API_URL_BASE}/seats`;

const allShowtimes = ref([]);
const allRooms = ref([]);
const allCinemas = ref([]);

const selectedCinemaId = ref(null);
const selectedDate = ref(null);
const selectedShowtimeId = ref(null);

const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const cols = 10;
const seatsMap = ref([]);
const selectedSeats = ref([]);
const seatLoading = ref(false);

const message = ref('');
const messageTypeClass = ref('');

const authData = computed(() => {
 const storedAuth = localStorage.getItem('authData');
 try {
  return storedAuth ? JSON.parse(storedAuth) : {};
 } catch {
  return {};
 }
});
const isLoggedIn = computed(() => !!authData.value.userId);
const isAdmin = computed(() => authData.value.userRole === 'admin'); 

const getImageUrl = computed(() => {
    if (!movie.value?.poster) return new URL('/src/assets/img/placeholder-movie.webp', import.meta.url).href
    try {
        if (movie.value.poster.startsWith('http://') || movie.value.poster.startsWith('https://')) {
            return movie.value.poster;
        }
        return new URL(movie.value.poster, import.meta.url).href
    } catch {
        return new URL('/src/assets/img/placeholder-movie.webp', import.meta.url).href
    }
});


const roomToCinemaMap = computed(() => {
 return new Map(allRooms.value.map(r => [r.id, r.cinemaId]));
});

const availableCinemas = computed(() => {
 const cinemasWithShowtimes = new Set();
 for (const showtime of allShowtimes.value) {
  const cinemaId = roomToCinemaMap.value.get(showtime.roomId);
  if (cinemaId) {
   cinemasWithShowtimes.add(cinemaId);
  }
 }
 return allCinemas.value.map(cinema => ({
  ...cinema,
  hasShowtimes: cinemasWithShowtimes.has(cinema.id)
 })).sort((a, b) => (a.id > b.id ? 1 : -1));
});

const groupedShowtimes = computed(() => {
 if (!selectedCinemaId.value) return [];
 const filteredByCinema = allShowtimes.value.filter(s =>
  roomToCinemaMap.value.get(s.roomId) === selectedCinemaId.value
 );
 const grouped = filteredByCinema.reduce((acc, showtime) => {
  const dateKey = showtime.date;
  const existingGroup = acc.find(group => group.date === dateKey);
  if (existingGroup) {
   existingGroup.times.push(showtime);
  } else {
   acc.push({
    date: dateKey,
    times: [showtime]
   });
  }
  return acc;
 }, []);
 grouped.sort((a, b) => new Date(a.date) - new Date(b.date));
 return grouped;
});

const availableDates = computed(() => {
 return groupedShowtimes.value.map(g => g.date);
});

const filteredShowtimes = computed(() => {
 const group = groupedShowtimes.value.find(g => g.date === selectedDate.value);
 const times = group ? group.times.slice() : [];
 times.sort((a, b) => {
  if (a.time < b.time) return -1;
  if (a.time > b.time) return 1;
  return 0;
 });
 return times;
});

const selectedShowtime = computed(() => {
 if (!selectedShowtimeId.value) return null;
 const showtime = filteredShowtimes.value.find(s => s.id === selectedShowtimeId.value);
 if (showtime) {
  return { ...showtime, price: movie.value.price || 0 };
 }
 return null;
});

const selectedCinema = computed(() => {
 return allCinemas.value.find(c => c.id === selectedCinemaId.value);
});

const fetchReservedSeats = async (showtimeId) => {
 seatLoading.value = true;
 try {
  const response = await axios.get(`${SEATS_URL}?showtimeId=${showtimeId}`);
  return {
   id: response.data.find(s => s.showtimeId === showtimeId)?.id || null, 
   reservedSeats: response.data.find(s => s.showtimeId === showtimeId)?.reservedSeats || []
  };
 } catch (error) {
  console.error("Lỗi khi tải ghế đã đặt:", error);
  return { id: null, reservedSeats: [] };
 } finally {
  seatLoading.value = false;
 }
};

const generateSeats = async (showtimeId) => {
 if (!showtimeId) {
  seatsMap.value = [];
  selectedSeats.value = [];
  return;
 }
 const { reservedSeats } = await fetchReservedSeats(showtimeId);
 const reservedSeatsSet = new Set(reservedSeats);

 const newSeats = [];
 for (const row of rows) {
  const rowSeats = [];
  for (let i = 1; i <= cols; i++) {
   const name = `${row}${i}`;
   const status = reservedSeatsSet.has(name) ? 'reserved' : 'available';
   rowSeats.push({
    name,
    status
   });
  }
  newSeats.push(rowSeats);
 }
 seatsMap.value = newSeats;
 selectedSeats.value = [];
};

const handleSeatClick = (seat) => {
 if (isAdmin.value) {
  setMessage('Quản trị viên chỉ có thể xem trạng thái ghế.', 'info');
  return;
 }
 toggleSeat(seat);
};

const toggleSeat = (seat) => {
 if (seat.status === 'reserved') {
  setMessage(`Ghế ${seat.name} đã được đặt!`, 'danger');
  return;
 }
 if (seat.status === 'available') {
  seat.status = 'selected';
  selectedSeats.value.push(seat.name);
 } else if (seat.status === 'selected') {
  seat.status = 'available';
  const index = selectedSeats.value.indexOf(seat.name);
  if (index > -1) {
   selectedSeats.value.splice(index, 1);
  }
 }
 selectedSeats.value.sort();
};

watch(selectedShowtimeId, (newId) => {
 if (newId) {
  generateSeats(newId);
 } else {
  generateSeats(null);
 }
});

const formatCurrency = (value) => {
 if (typeof value !== 'number' || isNaN(value)) return '0 VNĐ';
 return value.toLocaleString('vi-VN') + ' VNĐ';
}

const formatDate = (dateString) => {
 if (!dateString || dateString.length !== 10 || !dateString.includes('-')) return dateString
 const parts = dateString.split('-')
 return `${parts[2]}/${parts[1]}/${parts[0]}`
}

const setMessage = (msg, type) => {
 message.value = msg;
 messageTypeClass.value = `alert-${type} fixed-bottom m-4`;
 setTimeout(() => {
  message.value = '';
 }, 5000);
};

const formatDateToISO = (date) => {
 const year = date.getFullYear();
 const month = String(date.getMonth() + 1).padStart(2, '0');
 const day = String(date.getDate()).padStart(2, '0');
 return `${year}-${month}-${day}`;
};

const selectCinema = (id) => {
 selectedCinemaId.value = id;
 selectedDate.value = null;
 selectedShowtimeId.value = null;
 selectedSeats.value = []; 
 const dates = availableDates.value;
 if (dates.length > 0) {
  selectedDate.value = dates[0];
 }
};

const selectDate = (date) => {
 selectedDate.value = date;
 selectedShowtimeId.value = null;
 selectedSeats.value = []; 
};

const selectShowtime = (showtime) => {
 selectedShowtimeId.value = showtime.id;
};

const submitBooking = async () => {
 if (isAdmin.value) {
  setMessage('Quản trị viên không được phép đặt vé.', 'danger');
  return;
 }
 if (!selectedShowtime.value || !selectedCinema.value || selectedSeats.value.length === 0) {
  setMessage('Vui lòng chọn rạp, ngày, suất chiếu và ít nhất một ghế!', 'warning');
  return;
 }
 if (!isLoggedIn.value) {
  setMessage('Vui lòng đăng nhập để đặt vé!', 'danger');
  router.push('/login');
  return;
 }

 const showtime = selectedShowtime.value;
 const totalAmount = movie.value.price * selectedSeats.value.length;
 
 const checkoutPayload = {
  movieTitle: movie.value.title,
  cinemaName: selectedCinema.value.name,
  showtimeId: showtime.id,
  date: showtime.date,
  time: showtime.time,
  roomName: showtime.roomName,
  pricePerSeat: movie.value.price,
  seats: selectedSeats.value,
  quantity: selectedSeats.value.length,
  totalAmount: totalAmount
 };

 const { reservedSeats } = await fetchReservedSeats(showtime.id);
 const newlyReserved = selectedSeats.value.filter(seat => reservedSeats.includes(seat));
 
 if (newlyReserved.length > 0) {
  setMessage(`Lỗi: Ghế ${newlyReserved.join(', ')} vừa bị người khác đặt! Vui lòng chọn lại ghế.`, 'danger');
  generateSeats(showtime.id); 
  return;
 }


 try {
  sessionStorage.setItem('tempCheckoutData', JSON.stringify(checkoutPayload));
 } catch (e) {
  setMessage('Lỗi bộ nhớ: Không thể lưu thông tin đặt vé tạm thời.', 'danger');
  return;
 }
 router.push({ name: 'Checkout' });
};

const fetchCinemas = async () => {
 try {
  const response = await axios.get(CINEMAS_URL);
  allCinemas.value = response.data.map(c => ({
   id: c.id,
   name: c.name,
   location: c.location
  }));
 } catch (e) {
  console.error("Không tải được rạp chiếu", e);
 }
}

const fetchRooms = async () => {
 try {
  const response = await axios.get(ROOMS_URL);
  allRooms.value = response.data;
 } catch (e) {
  console.error("Không tải được phòng chiếu", e);
 }
}

const fetchShowtimesForMovie = async (movieId) => {
 try {
  const response = await axios.get(`${SHOWTIMES_URL}?movieId=${movieId}`);
  let rawShowtimes = response.data;
  const roomMap = new Map(allRooms.value.map(r => [r.id, r.name]));

  const currentTime = new Date(); 
  
  const startDateObj = new Date();
  const startDateISO = formatDateToISO(startDateObj); 
  const endDateObj = new Date(currentTime);
  endDateObj.setDate(currentTime.getDate() + 7); 
  const endDateISO = formatDateToISO(endDateObj); 

  let enrichedShowtimes = rawShowtimes.map(showtime => ({
   ...showtime,
   roomName: roomMap.get(showtime.roomId) || showtime.roomId,
   price: movie.value.price 
  }));

  enrichedShowtimes = enrichedShowtimes.filter(showtime => {
   const showtimeDate = showtime.date;
   
   const inDateRange = showtimeDate >= startDateISO && showtimeDate <= endDateISO;
   
   if (!inDateRange) {
    return false;
   }
   const showtimeDateTime = new Date(`${showtimeDate}T${showtime.time}`);
   return showtimeDateTime.getTime() > currentTime.getTime(); 
  });

  enrichedShowtimes.sort((a, b) => {
   const dateA = new Date(`${a.date}T${a.time}`);
   const dateB = new Date(`${b.date}T${b.time}`);
   return dateA - dateB;
  });
  
  allShowtimes.value = enrichedShowtimes;
  
  const firstCinemaWithShowtimes = availableCinemas.value.find(c => c.hasShowtimes);
  if (firstCinemaWithShowtimes) {
   selectCinema(firstCinemaWithShowtimes.id);
  }
 } catch (e) {
  console.error("Không tải được suất chiếu cho phim", e);
  allShowtimes.value = [];
 }
}

const fetchMovieDetail = async (id) => {
 try {
  const response = await axios.get(`${MOVIE_URL}/${id}`);
  movie.value = { ...response.data, price: Number(response.data.price) || 0 } || null;
 } catch (error) {
  console.error(`Lỗi khi tải chi tiết phim ${id}:`, error);
  movie.value = null;
 }
}

onMounted(async () => {
 const movieId = route.params.movieId;
 await Promise.all([
  fetchMovieDetail(movieId),
  fetchCinemas(),
  fetchRooms() 
 ]);
 
 if (movie.value) {
  await fetchShowtimesForMovie(movie.value.id);
 }
 loading.value = false;
});
</script>
<style scoped>
.booking-view {
 min-height: 80vh;
 background-color: #f8f9fa !important; 
 color: #212529 !important; 
}
.card {
 border-radius: 12px;
}
.fixed-bottom {
 z-index: 1050;
}
.seat-selector-container {
 padding: 10px;
 background-color: #e9ecef; 
 border-radius: 8px;
 color: #212529; 
}
.screen-indicator {
 letter-spacing: 5px;
 font-weight: bold;
 background-color: #dee2e6 !important;
 color: #212529 !important;
}
.movie-poster {
    width: 230px; 
    height: 350px; 
    object-fit: cover;
    max-width: 100%; 
    align-self: flex-start;
}
@media (max-width: 767.98px) {
    .movie-poster {
        width: 100%; 
        height: auto;
        max-height: 400px;
        align-self: center; 
        object-fit: contain; 
    }
}

.seat-map {
 background-color: #f8f9fa; 
 min-width: max-content; 
}
.seat-item {
 width: 30px;
 height: 30px;
 line-height: 30px;
 border-radius: 4px;
 font-size: 10px;
 font-weight: bold;
 cursor: pointer;
 transition: background-color 0.1s;
 border: 1px solid #6c757d;
 color: #212529;
 display: inline-flex;
 justify-content: center;
 align-items: center;
}
.seat-item.available {
 background-color: #adb5bd; 
}
.seat-item.available:hover {
 background-color: #ffc107;
 color: #212529;
}
.seat-item.reserved {
 background-color: #dc3545;
 cursor: not-allowed;
 opacity: 0.6;
 color: white; 
}
.seat-item.selected {
 background-color: #0d6efd;
 border-color: #0d6efd;
 color: white; 
}
.legend .seat-item {
 cursor: default;
 border: none;
}
</style>