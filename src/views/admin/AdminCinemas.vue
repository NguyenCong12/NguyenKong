<template>
  <div class="container py-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="text-uppercase fw-bold m-0">Quản lý Rạp Chiếu</h2>
      <router-link :to="{ name: 'AdminCinemaAdd' }" class="btn btn-primary">
        <i class="bi bi-plus-circle"></i> Thêm Rạp Mới
      </router-link>
    </div>

    <div class="mb-3 input-group"> 
      <input
        type="text"
        class="form-control"
        placeholder="Tìm kiếm theo tên rạp hoặc địa chỉ..."
        v-model="searchQuery"
        @keyup.enter="() => {}"
      />
      <button class="btn btn-outline-secondary" type="button" @click="resetSearch">
        <i class="bi bi-arrow-counterclockwise"></i> Reset
      </button>
    </div>

    <ConfirmationModal
      modalId="deleteCinemaConfirmation"
      :title="confirmationModal.title"
      :message="confirmationModal.message"
      @confirmed="handleDeleteCinemaConfirmed"
      ref="confirmationModalRef"
    />

    <NotificationModal
      modalId="cinemaNotification"
      :title="notifState.title"
      :message="notifState.message"
      :type="notifState.type"
      ref="notificationModalRef"
    />

    <div class="card shadow">
      <div class="card-header">
        <h5 class="mb-0">Danh Sách Rạp ({{ filteredCinemas.length }})</h5>
      </div>
      <div class="card-body">
        <div v-if="loading" class="text-center py-5">
          <span class="spinner-border text-primary"></span> Đang tải danh sách rạp...
        </div>

        <div v-else class="table-responsive">
          <table class="table table-bordered table-hover align-middle">
            <thead class="table-dark">
              <tr>
                <th>Mã Rạp (ID)</th>
                <th>Tên Rạp</th>
                <th>Địa chỉ</th>
                <th style="width: 320px;">Hành động</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="paginatedCinemas.length === 0">
                <td colspan="4" class="text-center">
                  <span v-if="cinemas.length > 0 && searchQuery">
                    Không tìm thấy rạp nào khớp với "{{ searchQuery }}".
                  </span>
                  <span v-else>
                    Chưa có dữ liệu rạp chiếu.
                  </span>
                </td>
              </tr>
              <tr v-for="cinema in paginatedCinemas" :key="cinema.id">
                <td>{{ cinema.id }}</td>
                <td>{{ cinema.name }}</td>
                <td>{{ cinema.location }}</td>
                <td>
                  <router-link 
                    :to="{ name: 'AdminShowtimeAdd', query: { cinemaId: cinema.id } }" 
                    class="btn btn-sm btn-info me-2 text-white">
                    <i class="bi bi-calendar-plus"></i> Thêm Suất
                  </router-link>
                  
                  <router-link :to="{ name: 'AdminCinemaEdit', params: { id: cinema.id } }" class="btn btn-sm btn-warning me-2">
                    <i class="bi bi-pencil-square"></i> Sửa
                  </router-link>
                  <button class="btn btn-sm btn-danger" @click="openDeleteConfirmation(cinema.id)">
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

const API_URL = 'http://localhost:3000/cinemas'
const API_ROOMS = 'http://localhost:3000/rooms' // Cần để kiểm tra

const cinemas = ref([])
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

const resetSearch = () => {
  searchQuery.value = '';
};

const showNotification = (type, title, message, duration = 0) => { 
  notifState.type = type
  notifState.title = title
  notifState.message = message
  notificationModalRef.value.show()

  if (duration > 0) {
    setTimeout(() => {
      notificationModalRef.value.hide();
    }, duration);
  }
}

const fetchCinemas = async () => {
  loading.value = true
  try {
    const response = await axios.get(API_URL)
    cinemas.value = response.data || []
  } catch (error) {
    console.error('Lỗi khi tải danh sách rạp:', error)
    showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu rạp từ API.')
    cinemas.value = []
  } finally {
    loading.value = false
  }
}

const filteredCinemas = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  let filtered = cinemas.value;

  if (query) {
    filtered = cinemas.value.filter(cinema =>
      (cinema.name && cinema.name.toLowerCase().includes(query)) ||
      (cinema.location && cinema.location.toLowerCase().includes(query))
    );
  }
  return [...filtered].reverse();
})

const totalPages = computed(() => {
  return Math.ceil(filteredCinemas.value.length / pageSize.value);
});

const paginatedCinemas = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredCinemas.value.slice(start, end);
});

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
};
const prevPage = () => { if (currentPage.value > 1) currentPage.value--; };
const nextPage = () => { if (currentPage.value < totalPages.value) currentPage.value++; };

watch(searchQuery, () => { currentPage.value = 1; });

// Kiểm tra xem rạp có phòng nào không trước khi xóa
const checkRoomsBeforeDelete = async (cinemaId) => {
  try {
    const response = await axios.get(API_ROOMS, {
      params: { cinemaId: cinemaId }
    });
    return response.data.length > 0;
  } catch (error) {
    console.error("Lỗi kiểm tra phòng:", error);
    return true; // Mặc định là có lỗi, không cho xóa
  }
};

const openDeleteConfirmation = async (id) => {
  const hasRooms = await checkRoomsBeforeDelete(id);
  
  if (hasRooms) {
    showNotification('danger', 'Không thể xóa', 'Rạp này vẫn còn phòng chiếu. Vui lòng xóa các phòng chiếu thuộc rạp này trước.', 4000);
    return;
  }

  const cinemaToDelete = cinemas.value.find(c => c.id === id);
  confirmationModal.title = 'Xác nhận xóa Rạp';
  confirmationModal.message = `Bạn có chắc chắn muốn xóa rạp "${cinemaToDelete ? cinemaToDelete.name : 'này'}" không? Hành động này không thể hoàn tác.`;
  confirmationModal.data = id;
  confirmationModalRef.value.show();
}

const handleDeleteCinemaConfirmed = async () => {
  const idToDelete = confirmationModal.data;
  if (!idToDelete) return;

  try {
    await axios.delete(`${API_URL}/${idToDelete}`)
    showNotification('success', 'Thành công', 'Xóa rạp thành công!', 2000)

    await fetchCinemas()

    if (currentPage.value > totalPages.value && totalPages.value > 0) {
      currentPage.value = totalPages.value;
    } else if (totalPages.value === 0) {
      currentPage.value = 1;
    }

  } catch (error) {
    console.error('Lỗi khi xóa rạp:', error)
    showNotification('danger', 'Lỗi', 'Lỗi khi xóa rạp.')
  } finally {
    confirmationModal.data = null;
  }
}

onMounted(() => {
  if (route.query.message === 'save_success') {
    showNotification('success', 'Thành công', 'Lưu thông tin rạp thành công!', 2000);
  }
  fetchCinemas()
})
</script>

<style scoped>
.pagination {
  cursor: pointer;
}
/* Thêm style cho nút mới */
.btn-info {
  color: #fff !important;
}
</style>