<template>
 <div class="container">

  <BannerCarousel class="mb-5" />

  <div class="main-content">
   <div class="row">
    <div class="card mb-5 d-flex justify-content-center align-items-center border-0 bg-transparent">
     <video width="640" height="360" controls autoplay muted loop>
      <source src="@/assets/video/videoplayback.mp4" type="video/mp4" />
      Trình duyệt của bạn không hỗ trợ video.
     </video>
    </div>

    <QuickBookingForm class="mb-5" />

        <MovieSlider 
          carousel-id="movieShowingCarousel" 
          :movies="showingMovies" 
          link-all="/product" 
          status-filter="Đang chiếu" /> 

        <MovieSlider 
          carousel-id="movieComingSoonCarousel" 
          :movies="comingSoonMovies" 
          link-all="/product" 
          status-filter="Sắp chiếu" /> 

   </div>
  </div>

 </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

import BannerCarousel from '@/components/user/BannerCarousel.vue'
import QuickBookingForm from '@/components/user/QuickBookingForm.vue'
import MovieSlider from '@/components/common/user/MovieSlider.vue'

const showingMovies = ref([])
const comingSoonMovies = ref([])

const API_URL = 'http://localhost:3000/movie'

onMounted(async () => {
 try {
  const response = await axios.get(API_URL)
  const allMovies = response.data || []

  showingMovies.value = allMovies.filter(m => m.status === 'Đang chiếu')
  comingSoonMovies.value = allMovies.filter(m => m.status === 'Sắp chiếu')
 } catch (error) {
  console.error('Lỗi khi tải dữ liệu phim:', error)
 }
})
</script>

<style scoped></style>