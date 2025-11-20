<template>
  <div v-if="movies.length > 0">
    <div :id="carouselId" class="carousel slide" data-bs-ride="false">

      <div class="carousel-indicators custom-indicators-offset">
        <button v-for="(slide, index) in slides" :key="index" type="button" :data-bs-target="`#${carouselId}`"
          :data-bs-slide-to="index" :class="{ 'active': index === 0 }" :aria-current="index === 0 ? true : false"
          :aria-label="`Slide ${index + 1}`"></button>
      </div>

      <div class="carousel-inner mb-5">
        <div v-for="(slideMovies, index) in slides" :key="index" class="carousel-item"
          :class="{ 'active': index === 0 }">

          <div class="d-flex justify-content-center gap-3 flex-wrap">
            <MovieCard v-for="movie in slideMovies" :key="movie.id" :movie="movie" />
          </div>
        </div>
      </div>

      <button class="carousel-control-prev custom-control-prev" type="button" :data-bs-target="`#${carouselId}`"
        data-bs-slide="prev">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Previous</span>
      </button>
      <button class="carousel-control-next custom-control-next" type="button" :data-bs-target="`#${carouselId}`"
        data-bs-slide="next">
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Next</span>
      </button>
    </div>

    <div class="text-center mb-5">
      <RouterLink :to="linkWithFilter" class="btn btn-danger btn-lg px-4 py-2 mb-3">Xem thêm</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed, defineProps } from 'vue'
import { RouterLink } from 'vue-router'
import MovieCard from '@/components/common/user/MovieCard.vue'

const props = defineProps({
  carouselId: String,
  movies: Array,
  linkAll: String,
  statusFilter: {
    type: String,
    default: ''
  }
})

const slides = computed(() => {
  const isMobile = window.innerWidth < 768;
  const itemsPerSlide = isMobile ? 2 : 4;

  const result = []
  for (let i = 0; i < props.movies.length; i += itemsPerSlide) {
    result.push(props.movies.slice(i, i + itemsPerSlide))
  }
  return result
})

const linkWithFilter = computed(() => {
  if (props.statusFilter) {
    return {
      path: props.linkAll,
      query: { status: props.statusFilter }
    }
  }
  return props.linkAll
})
</script>
<style scoped>
.custom-indicators-offset {
  position: absolute;
  bottom: -50px;
}

.custom-control-prev,
.custom-control-next {
  position: absolute;
  width: 1.5rem;
  opacity: 0.8;
  transition: opacity 0.2s;
}

.custom-control-prev:hover,
.custom-control-next:hover {
  opacity: 1;
}

.custom-control-prev {
  left: -50px;
}

.custom-control-next {
  right: -50px;
}

@media (max-width: 991.98px) {
  .custom-control-prev {
    left: -10px;
  }

  .custom-control-next {
    right: -10px;
  }
}

@media (max-width: 575.98px) {
  .carousel {
    padding: 0 10px;
  }

  .custom-control-prev {
    left: -5px;
  }

  .custom-control-next {
    right: -5px;
  }
}
</style>