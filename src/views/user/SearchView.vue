<template>
  <div class="container my-5 pt-5 text-white">
    <h2 class="fw-bold mb-4 text-warning">
      <i class="bi bi-search me-2"></i> 
      Kết Quả Tìm Kiếm 
      <span v-if="searchQuery">cho "{{ searchQuery }}"</span>
    </h2>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-light" role="status">
        <span class="visually-hidden">Đang tải...</span>
      </div>
    </div>

    <div v-else-if="filteredMovies.length > 0">
      <p class="text-light mb-4">Tìm thấy **{{ filteredMovies.length }}** bộ phim phù hợp.</p>
      
      <div class="d-flex flex-wrap justify-content-center gap-4">
        <MovieCard v-for="movie in filteredMovies" :key="movie.id" :movie="movie" />
      </div>
    </div>

    <div v-else class="text-center py-5">
      <p class="fs-4 text-danger">
        <i class="bi bi-exclamation-octagon me-2"></i>
        Không tìm thấy phim nào phù hợp 
        <span v-if="searchQuery">với từ khóa "{{ searchQuery }}"</span>.
      </p>
      <p class="text-muted">Vui lòng thử lại với từ khóa khác.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import axios from 'axios';
import MovieCard from '@/components/common/user/MovieCard.vue'; 

const route = useRoute();
const allMovies = ref([]);
const loading = ref(true);

const API_URL_BASE = 'http://localhost:3000/movie';

const searchQuery = computed(() => route.query.q || '');

const fetchAllMovies = async () => {
    loading.value = true;
    try {
        const response = await axios.get(API_URL_BASE);
        allMovies.value = response.data || [];
    } catch (error) {
        console.error("Lỗi khi tải danh sách phim:", error);
        allMovies.value = [];
    } finally {
        loading.value = false;
    }
};

const normalizeString = (str) => {
    if (!str) return '';
    return str.toLowerCase()
              .normalize('NFD') 
              .replace(/[\u0300-\u036f]/g, "") 
              .replace(/đ/g, 'd') 
              .replace(/Đ/g, 'd');
};

const filteredMovies = computed(() => {
    const query = normalizeString(searchQuery.value);
    
    if (!query) {
        return []; 
    }

    return allMovies.value.filter(movie => {
        const titleNormalized = normalizeString(movie.title);
        
        return titleNormalized.includes(query);
    });
});

const getImageUrl = (posterUrl) => {
  if (!posterUrl) return new URL('/src/assets/img/placeholder-movie.webp', import.meta.url).href
  try {
    if (posterUrl.startsWith('http')) return posterUrl;
    return new URL(posterUrl, import.meta.url).href
  } catch {
    return new URL('/src/assets/img/placeholder-movie.webp', import.meta.url).href
  }
}

onMounted(fetchAllMovies);

watch(() => route.query.q, (newQuery) => {
}, { immediate: true });
</script>

<style scoped>

.card-img-top {
    border-bottom: 1px solid #343a40; 
}
</style>