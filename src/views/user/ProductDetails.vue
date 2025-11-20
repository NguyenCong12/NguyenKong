<template>
 <div v-if="movie" class="container my-5 pt-5 text-white">
  <div class="row">
   <div class="col-lg-5 text-center mb-4">
    <img :src="getImageUrl" class="img-fluid rounded shadow-sm border border-secondary"
     style="width: 100%; max-width: 420px; object-fit: cover;" :alt="movie.title" />
   </div>

   <div class="col-lg-7">
    <h1 class="fw-bold mb-3 text-warning">{{ movie.title }}</h1>

    <ul class="list-unstyled mb-3">
     <li><i class="bi bi-tag-fill me-2 text-primary"></i><strong>Thể loại:</strong> {{ movie.genre || 'Chưa rõ' }}
     </li>
     <li><i class="bi bi-hourglass-top me-2 text-primary"></i><strong>Thời lượng:</strong> {{ movie.duration }} phút
     </li>
     <li><i class="bi bi-globe-asia-australia me-2 text-primary"></i><strong>Quốc gia:</strong> {{ movie.country }}
     </li>
     <li><i class="bi bi-chat-right-dots me-2 text-primary"></i><strong>Ngôn ngữ:</strong> {{ movie.language }}
     </li>
     <li><i class="bi bi-check2-circle me-2 text-primary"></i><strong>Trạng thái:</strong> {{ movie.status }}</li>
    </ul>

    <div class="card bg-light border-secondary p-3 mb-4">
     <b>Phân loại:</b> {{ movie.rating }} - {{ movie.rating_description || 'Chưa có mô tả' }}
    </div>
    
    <div class="mb-4">
      <RouterLink 
        v-if="movie.status === 'Đang chiếu'" 
        :to="`/booking/${movie.id}`" 
        class="btn btn-danger btn-lg px-4 py-2 text-uppercase fw-bold shadow"
      >
        <i class="bi bi-ticket-fill me-2"></i> Đặt Ngay
      </RouterLink>
      <button v-else class="btn btn-secondary btn-lg px-4 py-2" disabled>
        Sắp chiếu / Ngừng chiếu
      </button>
    </div>
    <h5 class="fw-bold text-info">🎬 MÔ TẢ</h5>
    <p><strong>Đạo diễn:</strong> {{ movie.director || 'Chưa có thông tin' }}</p>
    <p><strong>Diễn viên:</strong> {{ movie.actors?.join(', ') || 'Chưa có thông tin' }}</p>
    <p><strong>Khởi chiếu:</strong> {{ movie.release_date || 'Chưa có' }}</p>

    <h5 class="fw-bold text-info mt-4">📅 LỊCH CHIẾU</h5>
    <div v-if="localShowtimes.length > 0">
     <div v-for="group in localShowtimes" :key="group.date" class="mb-3 p-3 border rounded border-secondary bg-dark">
      <h6 class="fw-bold text-warning mb-3"><i class="bi bi-calendar-check me-2"></i>Ngày: {{ formatDate(group.date) }}</h6>
      
      <div class="d-flex flex-wrap gap-2">
       <button 
        v-for="show in group.times" 
        :key="show.id" 
        class="btn btn-sm btn-outline-info text-nowrap"
        :title="`Phòng: ${show.roomName}, Giá: ${formatCurrency(movie.price)}`"
       >
        {{ show.time }}
       </button>
      </div>
     </div>
    </div>
    <div v-else class="p-3 text-muted border rounded border-secondary bg-dark">
     Chưa có lịch chiếu
    </div>
    <h5 class="fw-bold text-info mt-4">📖 NỘI DUNG PHIM</h5>
    <p>{{ movie.synopsis || 'Nội dung đang được cập nhật...' }}</p>
   </div>
  </div>

  <div class="container mt-5">
   <h3 class="fw-bold mb-4 text-center text-uppercase">Đánh giá & Bình luận</h3>

   <div class="card p-3 shadow-sm mb-4 bg-dark border-secondary text-light">
    <div class="mb-3">
     <label class="form-label fw-bold">Đánh giá của bạn:</label>
     <div class="text-warning fs-3 rating-stars">
      
      <i v-for="star in 5" :key="star" 
       :class="['bi', star <= hoverRating ? 'bi-star-fill' : 'bi-star']"
       @click="setRating(star)"
       @mouseover="hoverRating = star"
       @mouseleave="hoverRating = userRating"
       :style="{ cursor: isLoggedIn ? 'pointer' : 'default' }"
      ></i>
      
      <span class="ms-3 fs-6 text-light">
       ({{ movie.reviews?.average?.toFixed(1) || 0 }} / 5) - ({{ movie.reviews?.total || 0 }} lượt)
      </span>
     </div>
     <p v-if="userRating > 0" class="mt-2 small">Bạn đã chọn: {{ userRating }} sao</p>
    </div>
    
    <button v-if="isLoggedIn" 
        class="btn btn-primary" 
        @click="submitRating" 
        :disabled="userRating === 0 || loading">
     Gửi đánh giá
    </button>
    <div v-else class="text-center py-2">
     <p class="mb-0 small">Vui lòng <RouterLink to="/login" class="text-warning text-decoration-none fw-bold">Đăng nhập</RouterLink> để đánh giá.</p>
    </div>
   </div>

   <div class="card p-3 shadow-sm mb-4 bg-dark border-secondary text-light">
    <div v-if="isLoggedIn">
     <div class="mb-3">
      <label for="comment" class="form-label fw-bold">Nội dung (Bình luận bởi: {{ authData.userName }})</label>
      <textarea id="comment" v-model="newComment" class="form-control bg-secondary text-white border-0" rows="3"
       placeholder="Viết bình luận..."></textarea>
     </div>
     <button class="btn btn-success" @click="submitComment" :disabled="loading">
      Gửi bình luận
     </button>
    </div>
    <div v-else class="text-center py-3">
     <p class="mb-2">Vui lòng <RouterLink to="/login" class="text-warning text-decoration-none fw-bold">Đăng nhập</RouterLink> để bình luận.</p>
    </div>
   </div>

   <div class="list-group">
    <div class="list-group-item bg-dark border-secondary text-light" v-for="cmt in movie.reviews?.comments || []"
     :key="cmt.id">
     <div class="d-flex justify-content-between">
      <strong>{{ cmt.user || 'Người dùng ẩn danh' }}</strong>
      <small class="text-muted">{{ cmt.time }}</small>
     </div>
     <p class="mb-0 mt-1">{{ cmt.content }}</p>
    </div>

    <div v-if="!movie.reviews?.comments?.length" class="p-3 text-center text-muted">
     Chưa có bình luận nào
    </div>
   </div>
  </div>
 </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router' 
import axios from 'axios' 

const route = useRoute()
const movie = ref(null)
const newComment = ref('')

const API_URL_BASE = 'http://localhost:3000/movie' 
const SHOWTIMES_URL = 'http://localhost:3000/showtimes' 
const ROOMS_URL = 'http://localhost:3000/rooms' 
const CINEMAS_URL = 'http://localhost:3000/cinemas' 

const userRating = ref(0); 
const hoverRating = ref(0); 
const loading = ref(false); 

const localShowtimes = ref([]) 
const allRooms = ref([])

const authData = computed(() => {
 const storedAuth = localStorage.getItem('authData');
 try {
  return storedAuth ? JSON.parse(storedAuth) : {};
 } catch {
  return {};
 }
});
const isLoggedIn = computed(() => !!authData.value.userId); 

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
})

const formatCurrency = (value) => {
  if (typeof value !== 'number' || isNaN(value)) return '0 VNĐ';
  return value.toLocaleString('vi-VN') + ' VNĐ';
}

const formatDate = (dateString) => {
  if (!dateString || dateString.length !== 10 || !dateString.includes('-')) return dateString
  const parts = dateString.split('-')
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}


const updateMovieReviews = async (newReviews) => {
  loading.value = true;
  try {
    const response = await axios.patch(`${API_URL_BASE}/${movie.value.id}`, {
      reviews: newReviews 
    });
    movie.value.reviews = response.data.reviews; 
    return true;
  } catch (error) {
    console.error('Lỗi khi lưu dữ liệu:', error);
    alert(`Lỗi khi lưu dữ liệu lên server: ${error.message}`);
    return false;
  } finally {
    loading.value = false;
  }
};

const calculateNewAverage = (ratingsArray) => {
  if (!ratingsArray || ratingsArray.length === 0) {
    return { average: 0, total: 0 };
  }
  const sum = ratingsArray.reduce((acc, rating) => acc + rating.score, 0);
  const total = ratingsArray.length;
  return {
    average: sum / total,
    total: total
  };
};


const setRating = (star) => {
  if (!isLoggedIn.value) {
    alert("Vui lòng đăng nhập để đánh giá!");
    return;
  }
  userRating.value = star;
};

const submitRating = async () => { 
  if (userRating.value === 0) return;

  const user = authData.value;
  const currentReviews = movie.value.reviews || { ratings: [], comments: [] };
  const currentRatings = currentReviews.ratings || [];
  
  const existingRatingIndex = currentRatings.findIndex(r => r.userId === user.userId);
  
  const newRatingObject = {
    userId: user.userId,
    score: userRating.value,
    timestamp: Date.now()
  };
  
  let updatedRatings;
  if (existingRatingIndex !== -1) {
    updatedRatings = [...currentRatings];
    updatedRatings[existingRatingIndex] = newRatingObject;
  } else {
    updatedRatings = [...currentRatings, newRatingObject];
  }

  const { average, total } = calculateNewAverage(updatedRatings);
  
  const newReviews = {
    ...currentReviews,
    ratings: updatedRatings,
    average: average,
    total: total
  };
  
  const success = await updateMovieReviews(newReviews);

  if (success) {
    userRating.value = 0;
    hoverRating.value = 0;
  }
};

function submitComment() {
  if (!newComment.value.trim()) {
    alert('Vui lòng nhập nội dung bình luận!')
    return
  }

  if (!isLoggedIn.value) {
    alert('Vui lòng đăng nhập để thực hiện bình luận!');
    return;
  }

  const user = authData.value;
  
  const currentReviews = movie.value.reviews || { comments: [] };
  
  const newCommentObject = {
    id: Date.now(),
    userId: user.userId, 
    user: user.userName, 
    time: new Date().toLocaleString('vi-VN'),
    content: newComment.value
  };
  
  const newReviews = {
    ...currentReviews,
    comments: [...currentReviews.comments, newCommentObject]
  };
  
  updateMovieReviews(newReviews);
  
  newComment.value = ''
}


const fetchRooms = async () => {
  try {
    const response = await axios.get(ROOMS_URL);
    const updatedRooms = response.data.map(room => {
      let cinemaId = room.cinemaId;
      if (room.id === 'R1' || room.id === 'R2') cinemaId = 1; 
      else if (room.id === 'R3') cinemaId = 3;
      
      return { 
        ...room, 
        cinemaId: Number(cinemaId),
        roomName: room.name
      }; 
    });
    allRooms.value = updatedRooms || [];
  } catch (e) {
    console.error("Không tải được phòng chiếu", e);
  }
}

const fetchShowtimesForMovie = async (movieId) => {
  try {
    const response = await axios.get(`${SHOWTIMES_URL}?movieId=${movieId}`);
    let rawShowtimes = response.data;
    const roomMap = new Map(allRooms.value.map(r => [r.id, r.name]));
    
    const now = new Date();
    rawShowtimes = rawShowtimes.filter(s => {
      const showDateTime = new Date(`${s.date}T${s.time}`);
      return showDateTime > now;
    });

    rawShowtimes.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateA - dateB;
    });

    const grouped = rawShowtimes.reduce((acc, showtime) => {
      const dateKey = showtime.date; 

      const enrichedShowtime = {
        ...showtime,
        roomName: roomMap.get(showtime.roomId) || showtime.roomId,
        price: movie.value.price 
      };

      const existingGroup = acc.find(group => group.date === dateKey);

      if (existingGroup) {
        existingGroup.times.push(enrichedShowtime);
      } else {
        acc.push({
          date: dateKey,
          times: [enrichedShowtime]
        });
      }
      return acc;
    }, []);

    localShowtimes.value = grouped;
  } catch (e) {
    console.error("Không tải được suất chiếu cho phim", e);
    localShowtimes.value = [];
  }
}


onMounted(async () => { 
  const id = route.params.id
  
  await fetchRooms();
  
  try {
    const response = await axios.get(`${API_URL_BASE}/${id}`)
    movie.value = { ...response.data, price: Number(response.data.price) || 0 } || null; 
    
    if (movie.value) {
      await fetchShowtimesForMovie(movie.value.id);
      
      if (isLoggedIn.value) {
        const userId = authData.value.userId;
        if (!movie.value.reviews || !movie.value.reviews.ratings) {
          movie.value.reviews = { ...movie.value.reviews, ratings: [] };
        }
        const existingRating = movie.value.reviews.ratings.find(r => r.userId === userId);
        if (existingRating) {
          userRating.value = existingRating.score;
        }
      }
    }
  } catch (error) {
    console.error(`Lỗi khi tải chi tiết phim ${id}:`, error)
    movie.value = null 
  }
})
</script>

<style scoped>
textarea::placeholder {
color: #ccc;
}
.rating-stars i {
 transition: color 0.1s;
 cursor: default;
}
.rating-stars i.bi-star-fill {
 color: #ffc107; 
}
.rating-stars i[style*="cursor: pointer"] {
 cursor: pointer !important;
}
</style>