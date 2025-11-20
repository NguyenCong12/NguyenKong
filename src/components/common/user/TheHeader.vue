<template>
  <header class="mb-5">
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark fixed-top">

      <div class="container-fluid py-2">

        <div class="container d-flex align-items-center">

          <RouterLink class="navbar-brand me-4" to="/">
            <img src="/src/assets/img/Logo1.jpg" alt="Logo" width="100" height=""
              class="img d-inline-block align-text-top">
          </RouterLink>

          <div class="search-dropdown-container d-none d-lg-flex me-3 position-relative flex-grow-1 order-lg-1">
            <div class="input-group search-box">
              <input type="text" class="form-control" placeholder="Tìm phim, rạp" v-model="searchQuery"
                @input="debounceSearch" @keyup.enter="handleSearch" @focus="showSuggestions = true"
                ref="searchBoxInput">
              <button class="btn btn-search text-light" type="button" @click="handleSearch"><i
                  class="bi bi-search"></i></button>
            </div>

            <div v-if="showSuggestions && searchQuery.length > 0" class="suggestions-list list-group shadow-lg">
              <div class="list-group-item list-group-item-action fw-bold bg-light text-dark p-2">
                <i class="bi bi-lightbulb me-2 text-warning"></i> Gợi ý liên quan
              </div>

              <RouterLink v-for="movie in suggestions" :key="movie.id"
                :to="{ path: '/search', query: { q: movie.title } }"
                class="list-group-item list-group-item-action bg-white text-dark small"
                @click="clearSearchAndSuggestions">
                {{ movie.title }}
              </RouterLink>

              <div v-if="suggestions.length === 0" class="list-group-item bg-light text-muted small">
                Không tìm thấy kết quả phù hợp.
              </div>

              <div v-if="suggestions.length > 0"
                class="list-group-item list-group-item-action text-center p-2 bg-warning">
                <a href="#" @click.prevent="handleSearch" class="fw-bold text-dark text-decoration-none">
                  Xem tất cả kết quả cho "{{ searchQuery }}"
                </a>
              </div>
            </div>
          </div>

          <div class="d-flex align-items-center gap-2 order-lg-last">
            <template v-if="!isLoggedIn">
              <RouterLink to="/login" class="btn btn-danger btn-sm px-3 py-1 d-none d-lg-block">Đăng nhập</RouterLink>
              <RouterLink to="/register" class="btn btn-warning btn-sm px-3 py-1 d-none d-lg-block">Đăng ký</RouterLink>
            </template>
            <template v-else>
              <div class="dropdown d-none d-lg-block">
                <button class="btn btn-danger btn-sm dropdown-toggle" type="button" id="profileDropdown"
                  @click="toggleProfileDropdown" :aria-expanded="showProfileDropdown">
                  <i class="bi bi-person-circle me-1"></i> {{ userName }}
                </button>
                <ul class="dropdown-menu dropdown-menu-end" :class="{ 'show': showProfileDropdown }"
                  aria-labelledby="profileDropdown">
                  <li>
                    <RouterLink class="dropdown-item" to="/Profile">Hồ sơ cá nhân</RouterLink>
                  </li>
                  <li>
                    <RouterLink class="dropdown-item" to="/my-bookings">Vé của tôi</RouterLink>
                  </li>
                  <li v-if="userRole === 'admin'">
                    <RouterLink class="dropdown-item fw-bold text-primary" to="/admin">Quản trị viên</RouterLink>
                  </li>
                  <li>
                    <hr class="dropdown-divider">
                  </li>
                  <li><a class="dropdown-item" href="#" @click.prevent="promptLogout">Đăng xuất</a></li>
                </ul>
              </div>
            </template>

            <button class="navbar-toggler" type="button" :aria-expanded="isNavCollapsed" aria-label="Toggle navigation"
              @click="isNavCollapsed = !isNavCollapsed">
              <span class="navbar-toggler-icon"></span>
            </button>
          </div>

        </div>
      </div>
    </nav>

    <div style="height: 100px;"></div>

    <nav class="navbar navbar-expand-lg navbar-dark bg-secondary">

      <div class="container">
        <div class="collapse navbar-collapse flex-grow-0" id="navbarBottomScroll" :class="{ 'show': isNavCollapsed }">
          <ul class="navbar-nav me-auto my-0 my-lg-0 navbar-nav-scroll">
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" aria-current="page" to="/"
                @click="isNavCollapsed = false">
                <i class="bi bi-house me-1"></i> Trang chủ
              </RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/schedule" @click="isNavCollapsed = false"><i
                  class="bi bi-film me-1"></i> Lịch chiếu</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/cinema" @click="isNavCollapsed = false">Chọn rạp
              </RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/booking" @click="isNavCollapsed = false">Đặt vé
              </RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/promotions" @click="isNavCollapsed = false">Khuyến
                mãi
              </RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/food-drink" @click="isNavCollapsed = false">Đặt
                bắp
                nước</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/events" @click="isNavCollapsed = false">Sự kiện
              </RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" active-class="active" to="/about" @click="isNavCollapsed = false">Giới thiệu
              </RouterLink>
            </li>
          </ul>

          <div class="d-lg-none mt-2 mobile-menu-footer">
            <hr class="dropdown-divider bg-light">
            <div class="input-group search-box w-100 mb-3">
              <input type="text" class="form-control" placeholder="Tìm phim, rạp" v-model="searchQuery"
                @keyup.enter="handleSearch">
              <button class="btn btn-search" type="button" @click="handleSearch"><i class="bi bi-search"></i></button>
            </div>
            <template v-if="!isLoggedIn">
              <div class="d-flex justify-content-center gap-2 mb-2">
                <RouterLink to="/login" class="btn btn-danger flex-grow-1" @click="isNavCollapsed = false">Đăng nhập
                </RouterLink>
                <RouterLink to="/register" class="btn btn-warning flex-grow-1" @click="isNavCollapsed = false">Đăng ký
                </RouterLink>
              </div>
            </template>
            <template v-else>
              <div class="profile-mobile-section d-flex flex-column align-items-center mb-2 p-2 bg-dark rounded">
                <RouterLink class="nav-link text-white fw-bold mb-1" to="/Profile" @click="isNavCollapsed = false">
                  <i class="bi bi-person-circle me-1"></i> {{ userName }} (Hồ sơ)
                </RouterLink>
                <RouterLink class="nav-link text-white mb-1" to="/my-bookings" @click="isNavCollapsed = false">
                  <i class="bi bi-ticket-fill me-1"></i> Vé của tôi
                </RouterLink>
                <RouterLink v-if="userRole === 'admin'" class="nav-link text-primary fw-bold mb-1" to="/admin"
                  @click="isNavCollapsed = false">
                  <i class="bi bi-gear-fill me-1"></i> Quản trị viên
                </RouterLink>
                <a class="nav-link text-white mt-1 btn btn-outline-light btn-sm w-75" href="#"
                  @click.prevent="promptLogout">Đăng xuất</a>
              </div>
            </template>
          </div>
        </div>
      </div>
    </nav>
  </header>

  <div class="modal fade" :class="{ 'show': showLogoutModal }"
    :style="{ 'display': showLogoutModal ? 'block' : 'none' }" tabindex="-1" aria-labelledby="logoutModalLabel"
    aria-hidden="true" @click.self="cancelLogout">

    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="logoutModalLabel">Xác nhận Đăng xuất</h5>
          <button type="button" class="btn-close" @click="cancelLogout" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          Bạn có chắc chắn muốn đăng xuất khỏi tài khoản này không?
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="cancelLogout">Hủy bỏ</button>
          <button type="button" class="btn btn-danger" @click="confirmLogout">Đăng xuất</button>
        </div>
      </div>
    </div>
  </div>

  <div v-if="showLogoutModal" class="modal-backdrop fade show"></div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { RouterLink } from 'vue-router';
import { triggerAuthUpdate, getAuthData } from '@/stores/auth';
import axios from 'axios';

const router = useRouter();
const API_URL_BASE = 'http://localhost:3000/movie';

const authData = ref(null);
const showProfileDropdown = ref(false);
const isLoggedIn = computed(() => !!authData.value?.token);
const userName = computed(() => authData.value?.userName || 'Tài khoản');
const userRole = computed(() => authData.value?.userRole);

const searchQuery = ref('');
const suggestions = ref([]);
const showSuggestions = ref(false);
const isNavCollapsed = ref(false);
let debounceTimeout = null;

const showLogoutModal = ref(false);

const normalizeString = (str) => {
  if (!str) return '';
  return str.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd');
};

const fetchSuggestions = async (query) => {
  if (query.length < 2) {
    suggestions.value = [];
    return;
  }

  const normalizedQuery = normalizeString(query);

  try {
    const response = await axios.get(API_URL_BASE);
    const allMovies = response.data || [];

    const matchingMovies = allMovies
      .filter(movie => {
        const titleNormalized = normalizeString(movie.title);
        const genreNormalized = normalizeString(movie.genre || '');
        const countryNormalized = normalizeString(movie.country || '');

        return titleNormalized.includes(normalizedQuery) ||
          genreNormalized.includes(normalizedQuery) ||
          countryNormalized.includes(normalizedQuery);
      });

    matchingMovies.sort((a, b) => {
      if (a.status === 'Đang chiếu' && b.status !== 'Đang chiếu') return -1;
      if (a.status !== 'Đang chiếu' && b.status === 'Đang chiếu') return 1;
      return 0;
    });

    suggestions.value = matchingMovies.slice(0, 5);

  } catch (error) {
    console.error("Lỗi khi tải gợi ý tìm kiếm:", error);
    suggestions.value = [];
  }
};

const debounceSearch = () => {
  if (debounceTimeout) {
    clearTimeout(debounceTimeout);
  }
  showSuggestions.value = true;
  debounceTimeout = setTimeout(() => {
    fetchSuggestions(searchQuery.value.trim());
  }, 300);
};

const handleSearch = () => {
  const trimmedQuery = searchQuery.value.trim();
  showSuggestions.value = false;
  if (trimmedQuery) {
    router.push({
      path: '/search',
      query: { q: trimmedQuery }
    }).catch(() => { });
  } else {
    router.push({ path: '/search' }).catch(() => { });
  }
  isNavCollapsed.value = false;
};

const clearSearchAndSuggestions = () => {
  suggestions.value = [];
  showSuggestions.value = false;
};

const closeSuggestionsOnOutsideClick = (event) => {
  const searchContainer = document.querySelector('.search-dropdown-container');
  const isSearchArea = searchContainer && searchContainer.contains(event.target);

  if (showSuggestions.value && !isSearchArea) {
    showSuggestions.value = false;
  }
};

const checkAuthStatus = () => {
  authData.value = getAuthData();
};

const toggleProfileDropdown = () => {
  showProfileDropdown.value = !showProfileDropdown.value;
};

const closeDropdownOnOutsideClick = (event) => {
  const dropdownButton = document.getElementById('profileDropdown');
  const dropdownMenu = dropdownButton?.nextElementSibling;

  const isProfileArea = (dropdownButton && dropdownButton.contains(event.target)) || (dropdownMenu && dropdownMenu.contains(event.target));

  const modal = document.querySelector('.modal');
  if (modal && modal.contains(event.target)) {
    return;
  }

  if (showProfileDropdown.value && !isProfileArea) {
    showProfileDropdown.value = false;
  }
};

const promptLogout = (event) => {
  event.preventDefault();
  showLogoutModal.value = true;
  showProfileDropdown.value = false;
  isNavCollapsed.value = false;
};

const cancelLogout = () => {
  showLogoutModal.value = false;
};

const confirmLogout = () => {
  localStorage.removeItem('authData');
  authData.value = null;
  showProfileDropdown.value = false;
  triggerAuthUpdate();
  showLogoutModal.value = false;
  router.push('/');
};


onMounted(() => {
  checkAuthStatus();
  window.addEventListener('click', closeDropdownOnOutsideClick);
  window.addEventListener('click', closeSuggestionsOnOutsideClick);
});

onUnmounted(() => {
  if (debounceTimeout) clearTimeout(debounceTimeout);
  window.removeEventListener('click', closeDropdownOnOutsideClick);
  window.removeEventListener('click', closeSuggestionsOnOutsideClick);
});
</script>

<style scoped>
.img {
  border-radius: 5px;
}

.navbar.fixed-top {
  height: 100px;
  z-index: 1030;
}

.navbar-brand {
  padding-top: 0;
  padding-bottom: 0;
}

.bg-secondary {
  z-index: 1020;
  background-color: #555 !important;
}

.search-dropdown-container {
  max-width: 400px;
  z-index: 1040;
}

@media (min-width: 992px) {
  .search-dropdown-container {
    margin-right: auto !important;
    margin-left: 20px;
  }
}

@media (max-width: 991.98px) {
  .search-dropdown-container {
    display: none !important;
  }
}

.suggestions-list {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  border-radius: 0 0 0.375rem 0.375rem;
  overflow: hidden;
  max-height: 400px;
  overflow-y: auto;
  z-index: 1050;
}

.mobile-menu-footer {
  padding: 1rem 0;
  text-align: center;
}

.mobile-menu-footer .btn {
  width: 100%;
}

.profile-mobile-section {
  background-color: #444;
  padding: 1rem;
  border-radius: 0.5rem;
  margin-top: 1rem;
}

.profile-mobile-section .nav-link {
  padding: 0.5rem 0;
}

.modal-backdrop {
  z-index: 1040;
}

.modal {
  z-index: 1050;
}
</style>