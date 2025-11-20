<template>
  <div class="d-flex flex-column flex-shrink-0 p-3 pb-5 bg-dark text-white fixed-top sidebar-admin">
    <RouterLink to="/admin" class="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none">
      <i class="bi bi-film fs-3 me-2"></i>
      <span class="fs-4">Admin</span>
    </RouterLink>
    <hr>

    <ul class="nav nav-pills flex-column mb-auto gap-3">
      <li class="nav-item">
        <RouterLink :to="{ name: 'AdminDashboard' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-house me-2"></i> Dashboard
        </RouterLink>
      </li>
      <li>
        <RouterLink :to="{ name: 'AdminUsers' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-people me-2"></i> Quản lý người dùng
        </RouterLink>
      </li>
      <li>
        <RouterLink :to="{ name: 'AdminMovies' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-collection-play me-2"></i> Quản lý phim
        </RouterLink>
      </li>

      <li>
        <RouterLink :to="{ name: 'AdminShowtimes' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-calendar-check me-2"></i> Quản lý Suất Chiếu
        </RouterLink>
      </li>
      <li>
        <RouterLink :to="{ name: 'AdminTickets' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-ticket-perforated me-2"></i> Quản lý Vé
        </RouterLink>
      </li>
      
      <li>
        <RouterLink :to="{ name: 'AdminCinemas' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-building me-2"></i> Quản lý rạp chiếu
        </RouterLink>
      </li>
      <li>
        <RouterLink :to="{ name: 'AdminRooms' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-door-open me-2"></i> Quản lý phòng chiếu
        </RouterLink>
      </li>
      <li>
        <RouterLink :to="{ name: 'AdminBills' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-receipt me-2"></i> Quản lý Hóa Đơn
        </RouterLink>
      </li>

      <!-- <li>
        <RouterLink :to="{ name: 'AdminSettings' }" class="btn text-start nav-link text-white sidebar-link">
          <i class="bi bi-gear me-2"></i> Cài đặt
        </RouterLink>
      </li> -->
    </ul>
    <hr>

    <div>
      <button @click="logout" class="btn btn-danger w-100 text-start">
        <i class="bi bi-box-arrow-right me-2"></i> Đăng xuất
      </button>
    </div>
  </div>
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router'

const router = useRouter()

const logout = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('authData');
  router.push({ name: 'Login' });
};

</script>

<style scoped>
.sidebar-admin {
  width: 300px;
  height: 100vh;
}
.sidebar-link {
  padding: 10px 15px;
}
.sidebar-link.router-link-active,
.sidebar-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #fff !important;
}
.btn-danger.w-100 {
  padding: 10px 15px;
  display: flex;
  align-items: center;
}
/* Thêm icon mới cho sidebar */
.sidebar-link .bi-building,
.sidebar-link .bi-door-open {
  margin-right: 0.5rem;
}
</style>