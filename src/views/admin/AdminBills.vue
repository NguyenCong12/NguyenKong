<template>
  <div class="container py-4">
    <h2 class="text-uppercase fw-bold mb-4">Quản lý Hóa Đơn Đặt Vé</h2>

    <div class="mb-3 input-group">
      <input 
        type="text" 
        class="form-control" 
        placeholder="Tìm kiếm theo Mã HĐ." 
        v-model="searchQuery"
        @keyup.enter="currentPage = 1"
      />
      <button class="btn btn-outline-secondary" type="button" @click="resetSearch">
        <i class="bi bi-arrow-counterclockwise"></i> Reset
      </button>
    </div>
    
    <NotificationModal
      modalId="billNotification"
      :title="notifState.title"
      :message="notifState.message"
      :type="notifState.type"
      ref="notificationModalRef"
    />

    <div class="card shadow">
      <div class="card-header">
        <h5 class="mb-0">Danh Sách Hóa Đơn ({{ filteredBills.length }})</h5>
      </div>
      <div class="card-body">
        <div v-if="loading" class="text-center py-5">
          <span class="spinner-border text-primary"></span> Đang tải hóa đơn...
        </div>

        <div v-else class="table-responsive">
          <table class="table table-bordered table-hover align-middle">
            <thead class="table-dark">
              <tr>
                <th>Mã HĐ</th>
                <th>Khách hàng</th>
                <th>Phim</th>
                <th>Rạp/Suất</th>
                <th>Ngày đặt</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="paginatedBills.length === 0">
                <td colspan="8" class="text-center">
                  <span v-if="bills.length > 0 && searchQuery">
                    Không tìm thấy hóa đơn nào khớp với "{{ searchQuery }}".
                  </span>
                  <span v-else>
                    Không có dữ liệu hóa đơn.
                  </span>
                </td>
              </tr>
              <tr v-for="bill in paginatedBills" :key="bill.id">
                <td>{{ bill.id }}</td>
                <td>{{ bill.customerName }} (ID: {{ bill.userId }})</td>
                <td>{{ bill.bookingDetails?.movieTitle || 'N/A' }}</td>
                <td>
                  {{ bill.bookingDetails?.cinemaName || 'N/A' }}<br>
                  <small class="text-muted">{{ bill.bookingDetails?.time || 'N/A' }}</small>
                </td>
                <td>{{ formatDate(bill.createDate) }}</td>
                <td><span class="fw-bold text-danger">{{ formatCurrency(bill.totalAmount) }}</span></td>
                <td>
                  <span class="badge" :class="{'bg-success': bill.status === 'Đã thanh toán', 'bg-warning text-dark': bill.status === 'Chờ xử lý'}">
                    {{ bill.status }}
                  </span>
                </td>
                <td>
                  <button class="btn btn-sm btn-info text-white" @click="showDetails(bill)">
                    <i class="bi bi-info-circle"></i> Xem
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

    <div class="modal fade" id="billDetailModal" tabindex="-1" aria-labelledby="billDetailModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title" id="billDetailModalLabel">Chi Tiết Hóa Đơn {{ selectedBill?.id }}</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" v-if="selectedBill">
            <p><strong>Khách hàng:</strong> {{ selectedBill.customerName }}</p>
            <p><strong>Phim:</strong> {{ selectedBill.bookingDetails?.movieTitle }}</p>
            <p><strong>Rạp:</strong> {{ selectedBill.bookingDetails?.cinemaName }}</p>
            <p><strong>Suất chiếu:</strong> {{ formatDate(selectedBill.bookingDetails?.date) }} - {{ selectedBill.bookingDetails?.time }}</p>
            <p><strong>Phòng:</strong> {{ selectedBill.bookingDetails?.roomName }}</p>
            <p v-if="selectedBill.bookingDetails?.seats"><strong>Ghế đã đặt:</strong> <span class="fw-bold text-success">{{ selectedBill.bookingDetails.seats.join(', ') }}</span></p>
            <p><strong>Số lượng vé:</strong> {{ selectedBill.bookingDetails?.quantity }}</p>
            <p><strong>Giá vé/ghế:</strong> {{ formatCurrency(selectedBill.bookingDetails?.pricePerSeat) }}</p>
            <hr>
            <h5 class="text-danger">Tổng thanh toán: {{ formatCurrency(selectedBill.totalAmount) }}</h5>
            <p><strong>Trạng thái:</strong> {{ selectedBill.status }}</p>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import axios from 'axios'
import NotificationModal from '@/components/NotificationModal.vue'
import { Modal } from 'bootstrap' 

const API_BILLS = 'http://localhost:3000/bills'

const allBills = ref([]) 
const bills = ref([]) 
const loading = ref(false)
const selectedBill = ref(null)
let billDetailModal = null; 

const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = ref(10) 

const notificationModalRef = ref(null)
const notifState = reactive({
  title: 'Thông báo',
  message: '',
  type: 'info'
})

const filteredBills = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  let filtered = allBills.value; 

  if (query) {
    filtered = allBills.value.filter(bill => {
      const idMatch = bill.id && bill.id.toLowerCase().includes(query);
      const nameMatch = bill.customerName && bill.customerName.toLowerCase().includes(query);
      return idMatch || nameMatch;
    });
  }
  
  return [...filtered].sort((a, b) => {
    if (a.id > b.id) return -1; 
    if (a.id < b.id) return 1;
    return 0;
  });
})

const totalPages = computed(() => {
  return Math.ceil(filteredBills.value.length / pageSize.value);
});

const paginatedBills = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredBills.value.slice(start, end);
});

watch(searchQuery, () => {
  currentPage.value = 1;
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

const resetSearch = () => {
  searchQuery.value = '';
  currentPage.value = 1;
};


const showNotification = (type, title, message) => {
  notifState.type = type
  notifState.title = title
  notifState.message = message
  notificationModalRef.value.show()
}

const formatCurrency = (value) => {
  if (typeof value !== 'number' || isNaN(value)) return '0 VNĐ';
  return value.toLocaleString('vi-VN') + ' VNĐ';
}
const formatDate = (dateString) => {
  if (!dateString || dateString.length !== 10 || !dateString.includes('-')) return dateString
  const parts = dateString.split('-')
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

const fetchData = async () => {
  loading.value = true
  try {
    const response = await axios.get(API_BILLS)
    allBills.value = response.data 
  } catch (error) {
    console.error('Lỗi khi tải hóa đơn:', error)
    showNotification('danger', 'Lỗi', 'Không thể tải dữ liệu hóa đơn.')
  } finally {
    loading.value = false
  }
}

const showDetails = (bill) => {
  selectedBill.value = bill;
  billDetailModal.show();
}

onMounted(() => {
  fetchData();
  const modalElement = document.getElementById('billDetailModal');
  if (modalElement) {
    billDetailModal = new Modal(modalElement);
  }
})
</script>

<style scoped>
.pagination {
  cursor: pointer;
}
</style>