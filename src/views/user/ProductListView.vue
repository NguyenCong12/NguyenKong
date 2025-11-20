<template>
  <div class="container product-list-view my-5 pt-5">
    <h1 class="text-uppercase fw-bold text-center mb-5">{{ pageTitle }}</h1>

    <div v-if="movieList.length" class="d-flex flex-wrap justify-content-center gap-5 mb-5">
      <MovieCard v-for="movie in movieList" :key="movie.id" :movie="movie" />
    </div>
    <div v-else class="text-center text-white">Đang tải phim hoặc không có dữ liệu...</div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import MovieCard from '@/components/common/user/MovieCard.vue'
import axios from 'axios'

const route = useRoute()
const allMovies = ref([]) 
const movieList = ref([]) 
const API_URL = 'http://localhost:3000/movie'

const pageTitle = computed(() => {
  const status = route.query.status
  if (status === 'Đang chiếu') return 'Phim Đang Chiếu'
  if (status === 'Sắp chiếu') return 'Phim Sắp Chiếu'
  return 'Tất Cả Phim'
})

const filterMovies = () => {
  const statusFilter = route.query.status

  if (statusFilter) {
    movieList.value = allMovies.value.filter(m => m.status === statusFilter)
  } else {
    movieList.value = allMovies.value
  }
}

const fetchAllMovies = async () => {
  try {
    const response = await axios.get(API_URL)
    allMovies.value = response.data || []
    filterMovies() 
  } catch (error) {
    console.error('Lỗi khi tải danh sách phim:', error)
  }
}

watch(() => route.query.status, () => {
  filterMovies()
})

onMounted(() => {
  fetchAllMovies()
})
</script>