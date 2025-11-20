<template>
  <div id="mainBannerCarousel" class="carousel slide " data-bs-ride="carousel">
    
    <div class="carousel-indicators">
      <button v-for="(banner, index) in banners" :key="index"
              type="button" 
              data-bs-target="#mainBannerCarousel" 
              :data-bs-slide-to="index"
              :class="{ 'active': index === 0 }"
              :aria-current="index === 0 ? true : false"
              :aria-label="`Slide ${index + 1}`"></button>
    </div>
    
    <div class="carousel-inner">
      <div v-for="(banner, index) in banners" :key="index"
           class="carousel-item"
           :class="{ 'active': index === 0 }">
        <img 
          :src="getImageUrl(banner.image)" 
          class="d-block w-100" 
          :alt="banner.alt">
      </div>
    </div>
    
    <button class="carousel-control-prev" type="button" data-bs-target="#mainBannerCarousel"
      data-bs-slide="prev">
      <span class="carousel-control-prev-icon" aria-hidden="true"></span>
      <span class="visually-hidden">Previous</span>
    </button>
    <button class="carousel-control-next" type="button" data-bs-target="#mainBannerCarousel"
      data-bs-slide="next">
      <span class="carousel-control-next-icon" aria-hidden="true"></span>
      <span class="visually-hidden">Next</span>
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const banners = ref([
  { id: 1, image: 'banner1.jpg', alt: 'Tử Chiến Trên Không' },
  { id: 2, image: 'banner2.jpg', alt: 'Banner Quảng Cáo' },
  { id: 3, image: 'banner3.jpg', alt: 'Mùa Đỏ' },
]);

const getImageUrl = (name) => {
  return new URL(`../../assets/img/${name}`, import.meta.url).href;
};
</script>

<style scoped>
.carousel-item img {
  object-fit: cover;
  height: 500px; 
}
</style>
