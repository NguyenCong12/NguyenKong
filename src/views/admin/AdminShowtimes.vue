<template>
<div class="container py-4">
 <div class="d-flex justify-content-between align-items-center mb-4">
 <h2 class="text-uppercase fw-bold m-0">Quản lý Suất Chiếu</h2>
 <router-link :to="{ name: 'AdminShowtimeAdd' }" class="btn btn-primary">
  <i class="bi bi-plus-circle"></i> Thêm Suất Chiếu
 </router-link>
 </div>

 <div class="row mb-3 g-2">
 <div class="col-md-6"> 
  <div class="input-group">
  <input 
   type="text" 
   class="form-control" 
   placeholder="Tìm kiếm theo Tên Phim." 
   v-model="searchQuery"
   @keyup.enter="currentPage = 1"
  />
  </div>
 </div>

 <div class="col-md-2">
  <input 
  type="date" 
  class="form-control" 
  v-model="startDateFilter"
  title="Ngày bắt đầu (YYYY-MM-DD)"
  />
 </div>
 <div class="col-md-2">
  <input 
  type="date" 
  class="form-control" 
  v-model="endDateFilter"
  title="Ngày kết thúc (YYYY-MM-DD)"
  />
 </div>
 <div class="col-md-2">
  <button class="btn btn-primary w-100" type="button" @click="resetFilters">
   <i class="bi bi-arrow-counterclockwise"></i> Đặt lại
  </button>
 </div>
 </div>

 <NotificationModal
 modalId="showtimeNotification"
 :title="notifState.title"
 :message="notifState.message"
 :type="notifState.type"
 ref="notificationModalRef"
 />
 <ConfirmationModal
 modalId="deleteShowtimeConfirmation"
 :title="confirmationModal.title"
 :message="confirmationModal.message"
 @confirmed="handleDeleteShowtimeConfirmed"
 ref="confirmationModalRef"
 />

 <div class="card shadow">
 <div class="card-header p-0">
  <ul class="nav nav-pills nav-fill p-2 bg-light rounded-top" id="pills-tab" role="tablist">
  <li class="nav-item" role="presentation">
   <button 
   class="nav-link fw-bold" 
   :class="{ 'active': currentView === 'upcoming' }"
   @click="currentView = 'upcoming'"
   type="button"
   >
   SẮP CHIẾU ({{ upcomingShowtimes.length }})
   </button>
   
  </li>
  <li class="nav-item" role="presentation">
   <button 
   class="nav-link fw-bold" 
   :class="{ 'active': currentView === 'past' }"
   @click="currentView = 'past'"
   type="button"
   >
   ĐÃ CHIẾU ({{ pastShowtimes.length }})
   </button>
  </li>
  </ul>
  <div class="px-3 pt-2 pb-0">
   <small class="text-muted">
    {{ currentView === 'upcoming' ? 
    'Hiển thị các suất chiếu trong tương lai.' : 
    'Hiển thị các suất chiếu đã kết thúc trong 24 giờ qua.' 
    }}
   </small>
  </div>
 </div>
 <div class="card-body">
  <div v-if="loading" class="text-center py-5">
  <span class="spinner-border text-primary"></span> Đang tải suất chiếu...
  </div>

  <div v-else class="table-responsive">
  <table class="table table-bordered table-hover align-middle">
   <thead class="table-dark">
   <tr>
    <th>Mã SC (ID)</th>
    <th>Phim</th>
    <th>Rạp / Phòng</th>
    <th>Ngày</th>
    <th>Giờ</th>
    <th>Trạng thái</th>
    <th>Hành động</th>
   </tr>
   </thead>
   <tbody>
   <tr v-if="paginatedShowtimes.length === 0">
    <td colspan="7" class="text-center">
    <span v-if="showtimes.length > 0 && searchQuery">
     Không tìm thấy suất chiếu nào khớp với "{{ searchQuery }}".
    </span>
    <span v-else>
     Không có dữ liệu suất chiếu hợp lệ.
    </span>
    </td>
   </tr>
   <tr v-for="showtime in paginatedShowtimes" :key="showtime.id">
    <td>{{ showtime.id }}</td>
    <td>{{ getMovieTitle(showtime.movieId) }}</td>
    <td>{{ getCinemaName(showtime.roomId) }} / {{ getRoomName(showtime.roomId) }}</td>
    <td>{{ formatDate(showtime.date) }}</td>
    <td>{{ showtime.time }}</td>
    <td>
    <span class="badge" :class="getShowtimeStatusClass(showtime)">
     {{ getShowtimeStatusText(showtime) }}
    </span>
    </td>
    <td>
    <router-link :to="{ name: 'AdminShowtimeEdit', params: { id: showtime.id } }" class="btn btn-sm btn-warning me-2">
     <i class="bi bi-pencil-square"></i> Sửa
    </router-link>
    <button class="btn btn-sm btn-danger" @click="openDeleteConfirmation(showtime)">
     <i class="bi bi-trash"></i> Xóa
    </button>
    </td>
   </tr>
   </tbody>
  </table>
  </div>

  <nav v-if="totalPages > 1" aria-label="Page navigation" class="mt-4 d-flex justify-content-center">
  <ul class="pagination">
   <li class="page-item" :class="{ disabled: currentPage === 1 }">
   <a class="page-link" href="#" @click.prevent="prevPage">Trang trước</a>
   </li>
   <li 
   class="page-item" 
   v-for="page in totalPages" 
   :key="page" 
   :class="{ active: currentPage === page }"
   >
   <a class="page-link" href="#" @click.prevent="goToPage(page)">{{ page }}</a>
   </li>
   <li class="page-item" :class="{ disabled: currentPage === totalPages }">
   <a class="page-link" href="#" @click.prevent="nextPage">Trang sau</a>
   </li>
  </ul>
  </nav>
 </div>
 
 </div>
</div>
</template>
<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import axios from 'axios'
import { useRoute } from 'vue-router'
import ConfirmationModal from '@/components/ConfirmationModal.vue'
import NotificationModal from '@/components/NotificationModal.vue'

const API_SHOWTIMES = 'http://localhost:3000/showtimes'
const API_MOVIES = 'http://localhost:3000/movie'
const API_ROOMS = 'http://localhost:3000/rooms'
const API_CINEMAS = 'http://localhost:3000/cinemas'

const showtimes = ref([])
const movies = ref([])
const rooms = ref([])
const cinemas = ref([])
const loading = ref(false)
const route = useRoute()

const confirmationModalRef = ref(null)
const notificationModalRef = ref(null)

const searchQuery = ref('')
const startDateFilter = ref('') 
const endDateFilter = ref('') 
const currentPage = ref(1)
const pageSize = ref(10) 
const currentView = ref('upcoming') 

const confirmationModal = reactive({
title: '',
message: '',
data: null 
})
const notifState = reactive({
title: 'Thông báo',
message: '',
type: 'info'
})

const showNotification = (type, title, message) => {
notifState.type = type
notifState.title = title
notifState.message = message
notificationModalRef.value.show()
}

const getMovieTitle = (movieId) => {
const movie = movies.value.find(m => m.id === movieId)
return movie ? movie.title : 'Không rõ';
}

const getRoomName = (roomId) => {
const room = rooms.value.find(r => r.id === roomId)
return room ? room.name : 'Không rõ';
}

const getCinemaName = (roomId) => {
const room = rooms.value.find(r => r.id === roomId)
if (!room || !room.cinemaId) return 'Không rõ rạp';

const cinema = cinemas.value.find(c => c.id === Number(room.cinemaId))
return cinema ? cinema.name : 'Không rõ rạp';
}

const formatDate = (dateString) => {
if (!dateString || dateString.length !== 10 || !dateString.includes('-')) return dateString
const parts = dateString.split('-')
return `${parts[2]}/${parts[1]}/${parts[0]}`
}

const getShowtimeStatusText = (showtime) => {
const showDateTime = new Date(`${showtime.date}T${showtime.time}`);
const now = new Date();

const movieDuration = movies.value.find(m => m.id === showtime.movieId)?.duration || 120;
const endShowTime = new Date(showDateTime.getTime() + movieDuration * 60000); 

if (showDateTime > now) {
 return 'Sắp chiếu';
} else if (now < endShowTime) {
 return 'Đang chiếu';
} else {
 const diffHours = (now - endShowTime) / 3600000;
 if (diffHours <= 24) {
 return 'Vừa chiếu xong';
 }
 return 'Đã kết thúc';
}
}

const getShowtimeStatusClass = (showtime) => {
const status = getShowtimeStatusText(showtime);
switch (status) {
 case 'Sắp chiếu':
 return 'bg-success';
 case 'Đang chiếu':
 return 'bg-primary'; 
 case 'Vừa chiếu xong':
 return 'bg-warning text-dark';
 case 'Đã kết thúc':
 default:
 return 'bg-secondary';
}
}
const uniqueDates = computed(() => {
 const dates = showtimes.value.map(s => s.date);
 const sortedUniqueDates = [...new Set(dates)].sort();
 return sortedUniqueDates;
});

const allProcessedShowtimes = computed(() => {
 const now = new Date();
 const oneDayAgo = new Date(now.getTime() - 24 * 3600000); 

 let filtered = showtimes.value.filter(showtime => {
  const movieDuration = movies.value.find(m => m.id === showtime.movieId)?.duration || 120;
  const showDateTime = new Date(`${showtime.date}T${showtime.time}`);
  const endShowTime = new Date(showDateTime.getTime() + movieDuration * 60000); 
  
  return endShowTime >= oneDayAgo;
 });
 
 const start = startDateFilter.value;
 const end = endDateFilter.value;

 if (start) {
  filtered = filtered.filter(showtime => showtime.date >= start);
 }
 if (end) {
  filtered = filtered.filter(showtime => showtime.date <= end);
 }
 
 filtered.sort((a, b) => {
  const dateTimeA = new Date(`${a.date}T${a.time}`);
  const dateTimeB = new Date(`${b.date}T${b.time}`);
  
  if (dateTimeA > dateTimeB) return 1;
  if (dateTimeA < dateTimeB) return -1;
  
  if (a.id > b.id) return 1;
  if (a.id < b.id) return -1;
  return 0;
 });

 return filtered;
});


const upcomingShowtimes = computed(() => {
 const query = searchQuery.value.trim().toLowerCase();
 const now = new Date();

 let filtered = allProcessedShowtimes.value.filter(showtime => {
  const showDateTime = new Date(`${showtime.date}T${showtime.time}`);
  return showDateTime > now;
 });
 
 if (query) {
  filtered = filtered.filter(showtime => {
   const idMatch = showtime.id && showtime.id.toString().includes(query);
   const movieTitle = getMovieTitle(showtime.movieId).toLowerCase();
   const movieMatch = movieTitle.includes(query);
   return idMatch || movieMatch;
  });
 }

 return filtered;
});

const pastShowtimes = computed(() => {
 const query = searchQuery.value.trim().toLowerCase();
 const now = new Date();

 let filtered = allProcessedShowtimes.value.filter(showtime => {
  const showDateTime = new Date(`${showtime.date}T${showtime.time}`);
  return showDateTime <= now;
 });
 
 if (query) {
  filtered = filtered.filter(showtime => {
   const idMatch = showtime.id && showtime.id.toString().includes(query);
   const movieTitle = getMovieTitle(showtime.movieId).toLowerCase();
   const movieMatch = movieTitle.includes(query);
   return idMatch || movieMatch;
  });
 }

 return filtered;
});

const filteredAndSortedShowtimes = computed(() => {
 return currentView.value === 'upcoming' ? upcomingShowtimes.value : pastShowtimes.value;
});


const totalPages = computed(() => {
return Math.ceil(filteredAndSortedShowtimes.value.length / pageSize.value);
});

const paginatedShowtimes = computed(() => {
const start = (currentPage.value - 1) * pageSize.value;
const end = start + pageSize.value;
return filteredAndSortedShowtimes.value.slice(start, end);
});

const goToPage = (page) => {
if (page >= 1 && page <= totalPages.value) {
 currentPage.value = page;
}
};
const prevPage = () => {
if (currentPage.value > 1) {
 currentPage.value--;
}
};
const nextPage = () => {
if (currentPage.value < totalPages.value) {
 currentPage.value++;
}
};

watch([searchQuery, startDateFilter, endDateFilter, currentView], () => {
currentPage.value = 1;
});

const resetFilters = () => {
searchQuery.value = '';
startDateFilter.value = '';
 endDateFilter.value = '';
currentPage.value = 1;
}


const fetchData = async () => {
loading.value = true
try {
const [showtimesRes, moviesRes, roomsRes, cinemasRes] = await Promise.all([
axios.get(API_SHOWTIMES),
axios.get(API_MOVIES),
axios.get(API_ROOMS),
axios.get(API_CINEMAS)
])
showtimes.value = showtimesRes.data
movies.value = moviesRes.data.map(m => ({ 
 ...m,
 price: Number(m.price) || 0
}))
rooms.value = roomsRes.data.map(r => ({ ...r, cinemaId: Number(r.cinemaId) }))
cinemas.value = cinemasRes.data.map(c => ({ ...c, id: Number(c.id) }))
} catch (error) {
console.error('Lỗi khi tải dữ liệu:', error)
showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu suất chiếu.')
} finally {
loading.value = false
}
}

const openDeleteConfirmation = (showtime) => {
const movieTitle = getMovieTitle(showtime.movieId);
confirmationModal.title = 'Xác nhận xóa suất chiếu';
confirmationModal.message = `Bạn có chắc chắn muốn xóa suất chiếu "${movieTitle} - ${formatDate(showtime.date)} ${showtime.time}" không?`;
confirmationModal.data = showtime.id; 
confirmationModalRef.value.show();
}

const handleDeleteShowtimeConfirmed = async () => {
const idToDelete = confirmationModal.data;
if (!idToDelete) return; 

try {
await axios.delete(`${API_SHOWTIMES}/${idToDelete}`)
showNotification('success', 'Thành công', 'Xóa suất chiếu thành công!')
await fetchData() 

if (currentPage.value > totalPages.value) {
 currentPage.value = totalPages.value; 
}
if (totalPages.value === 0) {
 currentPage.value = 1; 
}

} catch (error) {
console.error('Lỗi khi xóa suất chiếu:', error)
showNotification('danger', 'Lỗi', 'Lỗi khi xóa suất chiếu.')
} finally {
confirmationModal.data = null; 
}
}

onMounted(() => {
if (route.query.message === 'save_success') {
showNotification('success', 'Thành công', 'Lưu suất chiếu (thêm mới/cập nhật) thành công!');
}
fetchData()
})
</script>

<style scoped>
.pagination {
cursor: pointer;
}
.nav-pills .nav-link {
 color: #495057; 
 background-color: transparent;
 border-radius: 0.25rem;
 padding: 0.5rem 1rem;
}

.nav-pills .nav-link.active {
 color: #fff; 
 background-color: #0d6efd; 
}
</style>