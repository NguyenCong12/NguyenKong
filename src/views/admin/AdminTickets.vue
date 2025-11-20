<template>
 <div class="container py-4">
  <h2 class="text-uppercase fw-bold mb-4">🎫 Quản lý Vé đã đặt (Theo suất chiếu)</h2>

  <div class="card shadow">
   <div class="card-header bg-dark text-white">
    <h5 class="mb-0">Danh Sách Suất Chiếu Đang/Sắp Chiếu ({{ upcomingShowtimes.length }})</h5>
   </div>
   <div class="card-body">
    <div v-if="loading" class="text-center py-5">
     <span class="spinner-border text-primary"></span> Đang tải dữ liệu vé...
    </div>

    <div v-else class="table-responsive">
     <table class="table table-bordered table-hover align-middle">
      <thead class="table-dark">
       <tr>
        <th>Mã SC (ID)</th>
        <th>Phim</th>
        <th>Thời gian</th>
        <th>Rạp/Phòng</th>
        <th class="text-center">Số lượng vé đã bán</th>
        <th class="text-center">Tình trạng (Vé/Tổng ghế)</th>
       </tr>
      </thead>
      <tbody>
       <tr v-if="upcomingShowtimes.length === 0">
        <td colspan="6" class="text-center text-muted">
         Không có suất chiếu nào sắp diễn ra hoặc đang diễn ra.
        </td>
       </tr>
       <tr v-for="showtime in upcomingShowtimes" :key="showtime.id">
        <td>{{ showtime.id }}</td>
        <td><span class="fw-bold">{{ showtime.movieTitle }}</span></td>
        <td>{{ formatDate(showtime.date) }} - {{ showtime.time }}</td>
        <td>{{ showtime.cinemaName }} / {{ showtime.roomName }}</td>
        <td class="text-center">{{ showtime.ticketsSold }}</td>
        <td class="text-center">
         <span :class="getTicketStatusClass(showtime.ticketsSold)">
          **{{ showtime.ticketsSold }} / {{ MAX_SEATS }}**
         </span>
        </td>
       </tr>
      </tbody>
     </table>
    </div>
   </div>
  </div>
 </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'

const API_BASE = 'http://localhost:3000'
const MAX_SEATS = 50; 

const showtimes = ref([])
const movies = ref([])
const rooms = ref([])
const cinemas = ref([])
const seatsData = ref([]) 
const loading = ref(true)

const formatDate = (dateString) => {
 if (!dateString || dateString.length !== 10 || !dateString.includes('-')) return dateString
 const parts = dateString.split('-')
 return `${parts[2]}/${parts[1]}/${parts[0]}`
}

const getShowtimeDetails = (showtime) => {
 const movie = movies.value.find(m => m.id === showtime.movieId)
 const room = rooms.value.find(r => r.id === showtime.roomId)
 const cinema = cinemas.value.find(c => c.id === room?.cinemaId) 
 
 let ticketsSold = 0;
 const reservedSeatsEntry = seatsData.value.find(s => s.showtimeId === showtime.id);

 if (reservedSeatsEntry && reservedSeatsEntry.reservedSeats) {
  const uniqueSeats = [...new Set(reservedSeatsEntry.reservedSeats)];
  ticketsSold = uniqueSeats.length;
 }
 
 const showDateTime = new Date(`${showtime.date}T${showtime.time}`);
 const movieDuration = Number(movie?.duration) || 120;
 const endShowTime = new Date(showDateTime.getTime() + (movieDuration + 15) * 60000); 

 return {
  id: showtime.id,
  date: showtime.date,
  time: showtime.time,
  movieTitle: movie?.title || 'Phim đã bị xóa',
  roomName: room?.name || 'Phòng không tồn tại',
  cinemaName: cinema?.name || 'Rạp không tồn tại',
  ticketsSold,
  endShowTime
 }
}

const upcomingShowtimes = computed(() => {
 const now = new Date();
 
 const processedShowtimes = showtimes.value
  .map(getShowtimeDetails)
  .filter(st => st.endShowTime > now) 
  .sort((a, b) => a.endShowTime.getTime() - b.endShowTime.getTime()); 
 
 return processedShowtimes;
});

const getTicketStatusClass = (sold) => {
 const percentage = (sold / MAX_SEATS) * 100;
 if (percentage >= 80) {
  return 'badge bg-danger'; 
 } else if (percentage >= 50) {
  return 'badge bg-warning text-dark'; 
 } else if (sold > 0) {
  return 'badge bg-success'; 
 } else {
  return 'badge bg-secondary'; 
 }
}


const fetchData = async () => {
 try {
  const [showtimesRes, moviesRes, roomsRes, cinemasRes, seatsRes] = await Promise.all([
   axios.get(`${API_BASE}/showtimes`),
   axios.get(`${API_BASE}/movie`),
   axios.get(`${API_BASE}/rooms`),
   axios.get(`${API_BASE}/cinemas`),
   axios.get(`${API_BASE}/seats`)
  ]);
  
  showtimes.value = showtimesRes.data;
  movies.value = moviesRes.data;
  rooms.value = roomsRes.data;
  cinemas.value = cinemasRes.data;
  seatsData.value = seatsRes.data;

 } catch (error) {
  console.error('Lỗi khi tải dữ liệu Quản lý Vé:', error);
 } finally {
  loading.value = false;
 }
}

onMounted(fetchData);
</script>

<style scoped>
.badge {
 font-size: 1em;
 padding: 0.5em 0.8em;
 min-width: 100px;
}
</style>