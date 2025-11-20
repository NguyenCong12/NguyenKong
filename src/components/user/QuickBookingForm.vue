<template>
  <div class="card p-2 bg-dark text-white shadow p-3 quick-booking-form">
    <form @submit.prevent="handleBooking">
      <div class="d-flex fw-bold gap-3 mt-3 justify-content-center">
        <div class="col-lg-2 mx-2 d-flex align-items-center justify-content-end">
          <h4 class="text-uppercase mb-0">Đặt vé nhanh</h4>
        </div>
        
        <div class="col-lg-2">
          <select class="form-select w-80" v-model.number="selectedCinema" :disabled="loading">
            <option value="" disabled>1. Chọn rạp</option>
            <option v-for="cinema in availableCinemas" :key="cinema.id" :value="cinema.id">{{ cinema.name }}</option>
          </select>
        </div>
        
        <div class="col-lg-2">
          <select class="form-select w-80" v-model="selectedMovie" :disabled="!selectedCinema || loading">
            <option value="" disabled>2. Chọn phim</option>
            <option v-for="movie in availableMovies" :key="movie.id" :value="movie.id">{{ movie.title }}</option>
          </select>
        </div>
        
        <div class="col-lg-2">
          <select class="form-select w-80" v-model="selectedDate" :disabled="!selectedMovie || loading">
            <option value="" disabled>3. Chọn ngày</option>
            <option v-for="date in availableDates" :key="date" :value="date">{{ formatDate(date) }}</option>
          </select>
        </div>
        
        <div class="col-lg-2">
          <select class="form-select w-80" v-model="selectedShowtimeId" :disabled="!selectedDate || loading">
            <option value="" disabled>4. Chọn suất</option>
            <option v-for="showtime in availableShowtimes" :key="showtime.id" :value="showtime.id">
                {{ showtime.time }} ({{ formatCurrency(showtime.price) }})
            </option>
          </select>
        </div>
        
        <div class="col-lg-2 d-flex align-items-center">
          <div class="col-auto">
            <button type="submit" class="btn btn-danger text-uppercase" :disabled="!isReadyToBook || loading">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                Đặt ngay
            </button>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router'; 
import axios from 'axios';

const router = useRouter();

const API_URL_BASE = 'http://localhost:3000';
const API_CINEMAS = `${API_URL_BASE}/cinemas`;
const API_MOVIES = `${API_URL_BASE}/movie`;
const API_ROOMS = `${API_URL_BASE}/rooms`;
const API_SHOWTIMES = `${API_URL_BASE}/showtimes`;

const loading = ref(false);

const allCinemas = ref([]);
const allMovies = ref([]);
const allRooms = ref([]);
const allShowtimes = ref([]);

const selectedCinema = ref('');
const selectedMovie = ref('');
const selectedDate = ref('');
const selectedShowtimeId = ref('');

const roomsInSelectedCinema = computed(() => {
    const cinemaId = Number(selectedCinema.value);
    if (!cinemaId) return [];
    return allRooms.value.filter(room => room.cinemaId === cinemaId);
});

const showtimesInSelectedCinema = computed(() => {
    const roomIds = roomsInSelectedCinema.value.map(r => r.id);
    if (roomIds.length === 0) return [];

    return allShowtimes.value.filter(showtime => roomIds.includes(showtime.roomId));
});

const availableMovies = computed(() => {
    const movieIds = new Set(showtimesInSelectedCinema.value.map(s => s.movieId));
    if (movieIds.size === 0) return [];
    return allMovies.value.filter(movie => 
        movieIds.has(movie.id) && (movie.status === 'Đang chiếu' || movie.status === 'Sắp chiếu')
    );
});

const availableDates = computed(() => {
    if (!selectedMovie.value) return [];
    
    const dates = showtimesInSelectedCinema.value
        .filter(s => s.movieId === selectedMovie.value)
        .map(s => s.date);
    
    return [...new Set(dates)].sort();
});

const availableShowtimes = computed(() => {
    if (!selectedMovie.value || !selectedDate.value) return [];

    const filtered = showtimesInSelectedCinema.value.filter(s => 
        s.movieId === selectedMovie.value && s.date === selectedDate.value
    );
    
    return filtered.sort((a, b) => {
        if (a.time < b.time) return -1;
        if (a.time > b.time) return 1;
        return 0;
    });
});

const availableCinemas = computed(() => {
    const roomToCinemaMap = new Map(allRooms.value.map(r => [r.id, r.cinemaId]));
    const cinemasWithShowtimes = new Set();

    for (const showtime of allShowtimes.value) {
        const cinemaId = roomToCinemaMap.get(showtime.roomId);
        if (cinemaId) {
            cinemasWithShowtimes.add(cinemaId);
        }
    }

    return allCinemas.value.filter(cinema => cinemasWithShowtimes.has(cinema.id));
});



watch(selectedCinema, () => {
    selectedMovie.value = '';
    selectedDate.value = '';
    selectedShowtimeId.value = '';
});

watch(selectedMovie, () => {
    selectedDate.value = '';
    selectedShowtimeId.value = '';
});

watch(selectedDate, () => {
    selectedShowtimeId.value = '';
});

const isReadyToBook = computed(() => {
    return !!selectedShowtimeId.value; 
});

const handleBooking = () => {
    if (isReadyToBook.value) {
        const showtime = allShowtimes.value.find(s => s.id === selectedShowtimeId.value);
        if (showtime) {
            router.push(`/booking/${showtime.movieId}`);
        }
    } else {
        alert('Vui lòng chọn đầy đủ thông tin để đặt vé.');
    }
};

const formatCurrency = (value) => {
    if (typeof value !== 'number' || isNaN(value)) return '0 VNĐ';
    return value.toLocaleString('vi-VN') + ' VNĐ';
}

const formatDate = (dateString) => {
    if (!dateString || dateString.length !== 10 || !dateString.includes('-')) return dateString
    const parts = dateString.split('-')
    return `${parts[2]}/${parts[1]}/${parts[0]}`
}

const fetchAllData = async () => {
    loading.value = true;
    try {
        const [cinemasRes, moviesRes, roomsRes, showtimesRes] = await Promise.all([
            axios.get(API_CINEMAS),
            axios.get(API_MOVIES),
            axios.get(API_ROOMS),
            axios.get(API_SHOWTIMES)
        ]);

        const today = new Date().toISOString().split('T')[0];
        const futureShowtimes = showtimesRes.data.filter(s => s.date >= today);

        allCinemas.value = cinemasRes.data.map(c => ({ ...c, id: Number(c.id) }));
        allMovies.value = moviesRes.data;
        allRooms.value = roomsRes.data.map(r => ({ ...r, cinemaId: Number(r.cinemaId) }));
        allShowtimes.value = futureShowtimes;

    } catch (error) {
        console.error('Lỗi khi tải dữ liệu cho Quick Booking:', error);
        alert('Không thể tải dữ liệu suất chiếu. Vui lòng kiểm tra JSON Server.');
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    fetchAllData();
});
</script>

<style scoped>
.quick-booking-form {
    border-radius: 8px;
}
</style>