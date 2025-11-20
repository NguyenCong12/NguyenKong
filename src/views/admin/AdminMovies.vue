<template>
 <div class="container py-4">
  <div class="d-flex justify-content-between align-items-center mb-4">
   <h2 class="text-uppercase fw-bold m-0">Quản lý phim</h2>
   <router-link :to="{ name: 'AdminMovieAdd' }" class="btn btn-primary">
    <i class="bi bi-plus-circle"></i> Thêm Phim Mới
   </router-link>
  </div>

  <div class="mb-3 input-group">
   <input 
    type="text" 
    class="form-control" 
    placeholder="Tìm kiếm theo tên phim." 
    v-model="searchQuery"
    @keyup.enter="() => {}"
   />
   <button class="btn btn-outline-secondary" type="button" @click="resetSearch">
    <i class="bi bi-arrow-counterclockwise"></i> Reset
   </button>
  </div>
  <ConfirmationModal
   modalId="deleteMovieConfirmation"
   :title="confirmationModal.title"
   :message="confirmationModal.message"
   @confirmed="handleDeleteMovieConfirmed"
   ref="confirmationModalRef"
  />
  
  <NotificationModal
   modalId="movieNotification"
   :title="notifState.title"
   :message="notifState.message"
   :type="notifState.type"
   ref="notificationModalRef"
  />

  <div class="card shadow">
   <div class="card-header">
    <h5 class="mb-0">Danh Sách Phim ({{ filteredAndSortedMovies.length }})</h5>
   </div>
   <div class="card-body">
    <div v-if="loading" class="text-center py-5">
     <span class="spinner-border text-primary"></span> Đang tải phim...
    </div>
    
    <div v-else class="table-responsive">
     <table class="table table-bordered table-hover align-middle">
      <thead class="table-dark">
       <tr>
        <th>Mã Phim (ID)</th>
        <th>Tên phim</th>
        <th>Trạng thái</th>
        <th>Thời lượng</th>
        <th>Ngày KC</th>
        <th>Phân loại</th>
        <th>Giá vé</th>         <th style="width: 120px;">Poster</th>
        <th>Hành động</th>
       </tr>
      </thead>
      <tbody>
       <tr v-if="paginatedMovies.length === 0">
        <td colspan="9" class="text-center">          <span v-if="movies.length > 0 && searchQuery">
          Không tìm thấy phim nào khớp với "{{ searchQuery }}".
         </span>
         <span v-else>
          Không có dữ liệu phim.
         </span>
        </td>
       </tr>
       <tr v-for="movie in paginatedMovies" :key="movie.id">
        <td>{{ movie.id }}</td>
        <td>{{ movie.title }}</td>
        <td>
         <span class="badge" :class="{'bg-success': movie.status === 'Đang chiếu', 'bg-warning text-dark': movie.status === 'Sắp chiếu', 'bg-danger': movie.status === 'Ngừng chiếu'}">
          {{ movie.status }}
         </span>
        </td>
        <td>{{ movie.duration }} phút</td>
        <td>{{ movie.release_date }}</td>
        <td><span class="badge bg-info text-dark">{{ movie.rating }}</span></td>
        <td><span class="fw-bold text-danger">{{ formatCurrency(movie.price) }}</span></td>         <td>
         <img :src="movie.poster" style="width:100px; height: 150px; object-fit: cover;" :alt="movie.title">
        </td>
        <td>
         <router-link :to="{ name: 'AdminMovieEdit', params: { id: movie.id } }" class="btn btn-sm btn-warning me-2">
          <i class="bi bi-pencil-square"></i> Sửa
         </router-link>
         <button class="btn btn-sm btn-danger" @click="openDeleteConfirmation(movie.id)">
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

const API_URL = 'http://localhost:3000/movie' 

const movies = ref([]) 
const loading = ref(false)
const route = useRoute()
const searchQuery = ref('')

const currentPage = ref(1)
const pageSize = ref(5) 

const confirmationModalRef = ref(null)
const confirmationModal = reactive({
 title: '',
 message: '',
 data: null 
})

const notificationModalRef = ref(null)
const notifState = reactive({
 title: 'Thông báo',
 message: '',
 type: 'info'
})

const formatCurrency = (value) => {
 if (typeof value !== 'number' || isNaN(value) || value === null) return 'N/A';
 return value.toLocaleString('vi-VN') + ' VNĐ';
}

const resetSearch = () => {
 searchQuery.value = '';
};

const showNotification = (type, title, message) => {
 notifState.type = type
 notifState.title = title
 notifState.message = message
 notificationModalRef.value.show()
}

const fetchMovies = async () => {
 loading.value = true
 try {
  const response = await axios.get(API_URL)
  movies.value = response.data.map(m => ({
   ...m,
   price: m.price ? Number(m.price) : 0 
  }))
 } catch (error) {
  console.error('Lỗi khi tải danh sách phim:', error)
  showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu phim từ API.')
 } finally {
  loading.value = false
 }
}

const filteredAndSortedMovies = computed(() => {
 const query = searchQuery.value.trim().toLowerCase()
 let filtered = movies.value; 

 if (query) {
  filtered = movies.value.filter(movie => {
   return movie.title && movie.title.toLowerCase().includes(query)
  })
 }
 return [...filtered].reverse(); 
})

const totalPages = computed(() => {
 return Math.ceil(filteredAndSortedMovies.value.length / pageSize.value);
});

const paginatedMovies = computed(() => {
 const start = (currentPage.value - 1) * pageSize.value;
 const end = start + pageSize.value;
 return filteredAndSortedMovies.value.slice(start, end);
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

watch(searchQuery, () => {
 currentPage.value = 1;
});

const openDeleteConfirmation = (id) => {
 const movieToDelete = movies.value.find(m => m.id === id); 
 confirmationModal.title = 'Xác nhận xóa phim';
 confirmationModal.message = `Bạn có chắc chắn muốn xóa phim "${movieToDelete ? movieToDelete.title : 'này'}" không? Hành động này không thể hoàn tác.`;
 confirmationModal.data = id; 
 confirmationModalRef.value.show();
}

const handleDeleteMovieConfirmed = async () => {
 const idToDelete = confirmationModal.data;
 if (!idToDelete) return; 

 try {
  await axios.delete(`${API_URL}/${idToDelete}`)
  showNotification('success', 'Thành công', 'Xóa phim thành công!')
  
  await fetchMovies() 

  if (currentPage.value > totalPages.value) {
   currentPage.value = totalPages.value; 
  }
  if (totalPages.value === 0) {
   currentPage.value = 1; 
  }

 } catch (error) {
  console.error('Lỗi khi xóa phim:', error)
  showNotification('danger', 'Lỗi', 'Lỗi khi xóa phim.')
 } finally {
  confirmationModal.data = null; 
 }
}

onMounted(() => {
 if (route.query.message === 'save_success') {
  showNotification('success', 'Thành công', 'Lưu phim (thêm mới/cập nhật) thành công!');
 }
 fetchMovies()
})
</script>

<style scoped>
.table img {
 max-width: 100%;
 height: 150px;
 object-fit: cover;
 border-radius: 4px;
}
.pagination {
 cursor: pointer;
}
</style>