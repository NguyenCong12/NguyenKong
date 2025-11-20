<template>
  <div class="text-center p-3 movie-card mt-2 d-flex flex-column" :style="{
    width: isMobile ? '100%' : '250px',
    'min-width': isMobile ? '230px' : '250px'
  }">
    <RouterLink :to="movieDetailRoute">
      <img :src="getImageUrl" class="img-fluid rounded shadow-sm" style="width: 100%; 
    height:350px; 
    object-fit:cover;" :alt="movie.title" />
    </RouterLink>

    <p class="mt-2 fw-bold text-uppercase small movie-title">
      {{ movie.title }}
      <span v-if="movie.rating">({{ movie.rating }})</span>
    </p>

    <p class="mb-1 text-muted small">{{ movie.status }}</p>

    <div class="d-flex align-items-center mt-2 mt-auto" :class="{
      'justify-content-between': movie.status === 'Đang chiếu',
      'justify-content-center': movie.status !== 'Đang chiếu'
    }">
      <p class="mb-0 text-primary trailer-link" @click="showTrailer(movie.title)">
        <i class="bi bi-camera-reels-fill"></i> Xem trailer
      </p>

      <RouterLink v-if="movie.status === 'Đang chiếu'" :to="`/booking/${movie.id}`"
        class="btn btn-danger btn-sm px-3 text-uppercase">
        Đặt ngay
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { defineProps, computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  movie: { type: Object, required: true }
})

const isMobile = ref(window.innerWidth < 576);
const handleResize = () => {
  isMobile.value = window.innerWidth < 576;
};

onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});


const getImageUrl = computed(() => {
  if (!props.movie?.poster) return ''
  try {
    return new URL(props.movie.poster, import.meta.url).href
  } catch {
    return new URL('/src/assets/img/placeholder-movie.webp', import.meta.url).href
  }
})

const movieDetailRoute = computed(() => `/product/${props.movie.id}`)

const showTrailer = (title) => {
  alert(`🎬 Đang mở trailer của phim: ${title}`)
}
</script>

<style scoped>
.trailer-link {
  cursor: pointer;
  transition: color 0.2s;
}

.trailer-link:hover {
  color: #ffc107 !important;
}

.movie-card {
  flex-shrink: 0;
  transition: transform 0.2s, box-shadow 0.2s;
  min-height: 520px;
}

.movie-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(255, 193, 7, 0.5);
}
</style>