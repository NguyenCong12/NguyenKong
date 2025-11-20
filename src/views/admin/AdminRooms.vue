<template>
  <div class="container py-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="text-uppercase fw-bold m-0">Quản lý Phòng Chiếu</h2>
      <router-link :to="{ name: 'AdminRoomAdd' }" class="btn btn-primary">
        <i class="bi bi-plus-circle"></i> Thêm Phòng Mới
      </router-link>
    </div>
    
    <div class="mb-3 input-group">
      <input 
        type="text" 
        class="form-control" 
        placeholder="Tìm kiếm theo Mã phòng hoặc Tên phòng..." 
        v-model="searchQuery"
        @keyup.enter="currentPage = 1"
      />
      <button class="btn btn-outline-secondary" type="button" @click="resetSearch">
        <i class="bi bi-arrow-counterclockwise"></i> Reset
      </button>
    </div>

    <NotificationModal
      modalId="roomNotification"
      :title="notifState.title"
      :message="notifState.message"
      :type="notifState.type"
      ref="notificationModalRef"
    />
    <ConfirmationModal
      modalId="deleteRoomConfirmation"
      :title="confirmationModal.title"
      :message="confirmationModal.message"
      @confirmed="handleDeleteRoomConfirmed"
      ref="confirmationModalRef"
    />

    <div class="card shadow">
      <div class="card-header">
        <h5 class="mb-0">Danh Sách Phòng ({{ filteredAndSortedRooms.length }})</h5>
      </div>
      <div class="card-body">
        <div v-if="loading" class="text-center py-5">
          <span class="spinner-border text-primary"></span> Đang tải phòng...
        </div>

        <div v-else class="table-responsive">
          <table class="table table-bordered table-hover align-middle">
            <thead class="table-dark">
              <tr>
                <th>Mã Phòng (ID)</th>
                <th>Tên Phòng</th>
                <th>Thuộc Rạp</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="paginatedRooms.length === 0">
                <td colspan="4" class="text-center">
                    <span v-if="rooms.length > 0 && searchQuery">
                        Không tìm thấy phòng chiếu nào khớp với "{{ searchQuery }}".
                    </span>
                    <span v-else>
                        Không có dữ liệu phòng chiếu.
                    </span>
                </td>
              </tr>
              <tr v-for="room in paginatedRooms" :key="room.id">
                <td>{{ room.id }}</td>
                <td>{{ room.name }}</td>
                <td>{{ getCinemaName(room.cinemaId) }}</td>
                <td>
                  <router-link :to="{ name: 'AdminRoomEdit', params: { id: room.id } }" class="btn btn-sm btn-warning me-2">
                    <i class="bi bi-pencil-square"></i> Sửa
                  </router-link>
                  <button class="btn btn-sm btn-danger" @click="openDeleteConfirmation(room)">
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

const API_ROOMS = 'http://localhost:3000/rooms'
const API_CINEMAS = 'http://localhost:3000/cinemas'

const rooms = ref([])
const cinemas = ref([])
const loading = ref(false)
const route = useRoute()

const confirmationModalRef = ref(null)
const notificationModalRef = ref(null)

const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = ref(10) 

const confirmationModal = reactive({
  title: '',
  message: '',
  data: null 
})
const notifState = reactive({
  title: 'Thông báo',
  message: '',
  type: 'info'
})

const showNotification = (type, title, message) => {
  notifState.type = type
  notifState.title = title
  notifState.message = message
  notificationModalRef.value.show()
}

const getCinemaName = (cinemaId) => {
  const id = Number(cinemaId);
  const cinema = cinemas.value.find(c => c.id === id)
  return cinema ? cinema.name : 'Không rõ';
}

const filteredAndSortedRooms = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    let filtered = rooms.value; 

    if (query) {
        filtered = rooms.value.filter(room => {
            const idMatch = room.id && room.id.toLowerCase().includes(query);
            const nameMatch = room.name && room.name.toLowerCase().includes(query);
            return idMatch || nameMatch;
        });
    }

    return [...filtered].sort((a, b) => {
        if (a.id > b.id) return -1;
        if (a.id < b.id) return 1;
        return 0;
    });
});

const totalPages = computed(() => {
    return Math.ceil(filteredAndSortedRooms.value.length / pageSize.value);
});

const paginatedRooms = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value;
    const end = start + pageSize.value;
    return filteredAndSortedRooms.value.slice(start, end);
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

const resetSearch = () => {
    searchQuery.value = '';
    currentPage.value = 1;
};


const fetchData = async () => {
  loading.value = true
  try {
    const [roomsRes, cinemasRes] = await Promise.all([
      axios.get(API_ROOMS),
      axios.get(API_CINEMAS)
    ])
    rooms.value = roomsRes.data
    cinemas.value = cinemasRes.data.map(c => ({ ...c, id: Number(c.id) }))
  } catch (error) {
    console.error('Lỗi khi tải dữ liệu:', error)
    showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu phòng hoặc rạp.')
  } finally {
    loading.value = false
  }
}

const openDeleteConfirmation = (room) => {
  confirmationModal.title = 'Xác nhận xóa phòng';
  confirmationModal.message = `Bạn có chắc chắn muốn xóa phòng "${room.name}" (ID: ${room.id}) không?`;
  confirmationModal.data = room.id; 
  confirmationModalRef.value.show();
}

const handleDeleteRoomConfirmed = async () => {
  const idToDelete = confirmationModal.data;
  if (!idToDelete) return; 

  try {
    await axios.delete(`${API_ROOMS}/${idToDelete}`)
    showNotification('success', 'Thành công', 'Xóa phòng thành công!')
    await fetchData() 
    
    if (currentPage.value > totalPages.value) {
        currentPage.value = totalPages.value; 
    }
    if (totalPages.value === 0) {
        currentPage.value = 1; 
    }

  } catch (error) {
    console.error('Lỗi khi xóa phòng:', error)
    showNotification('danger', 'Lỗi', 'Lỗi khi xóa phòng.')
  } finally {
    confirmationModal.data = null; 
  }
}

onMounted(() => {
  if (route.query.message === 'save_success') {
    showNotification('success', 'Thành công', 'Lưu phòng (thêm mới/cập nhật) thành công!');
  }
  fetchData()
})
</script>

<style scoped>
.pagination {
  cursor: pointer;
}
</style>