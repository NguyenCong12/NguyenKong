<template>
  <div class="container my-5 pt-5 text-white my-bookings-view">
    <div class="row justify-content-center">
      <div class="col-lg-10">
        <h2 class="fw-bold mb-4 text-warning">Vé Đã Đặt Của Bạn</h2>

        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-warning" role="status"></div>
          <p class="mt-2">Đang tải lịch sử đặt vé...</p>
        </div>

        <div v-else-if="!isLoggedIn" class="alert alert-danger text-center">
             Vui lòng <RouterLink to="/login" class="text-warning fw-bold">Đăng nhập</RouterLink> để xem lịch sử đặt vé.
        </div>
        
        <div v-else-if="bookings.length === 0" class="alert alert-info text-center">
          Bạn chưa có vé đã đặt nào. Hãy đặt vé ngay!
        </div>

        <div v-else>
          <p class="text-light">Bạn có tổng cộng **{{ bookings.length }}** hóa đơn.</p>
          
          <div class="list-group">
            <div 
              v-for="bill in bookings" 
              :key="bill.id" 
              class="list-group-item bg-dark border-secondary mb-3 shadow-sm booking-item"
            >
              <div class="d-flex justify-content-between align-items-start mb-2">
                <h5 class="mb-1 text-info">{{ bill.bookingDetails?.movieTitle || 'Đơn hàng cũ' }}</h5>
                <span class="badge" :class="getBillStatusClass(bill.status)">{{ bill.status }}</span>
              </div>

              <div class="row small text-light">
                <div class="col-md-6">
                  <p class="mb-1"><strong>Mã HĐ:</strong> {{ bill.id }}</p>
                  <p class="mb-1"><strong>Rạp:</strong> {{ bill.bookingDetails?.cinemaName || 'N/A' }} (Phòng: {{ bill.bookingDetails?.roomName || 'N/A' }})</p>
                  <p class="mb-1"><strong>Ngày:</strong> {{ formatDate(bill.bookingDetails?.date || bill.createDate) }} lúc {{ bill.bookingDetails?.time || 'N/A' }}</p>
                </div>
                <div class="col-md-6">
                  <p class="mb-1"><strong>Ghế:</strong> 
                    <span class="fw-bold text-warning">{{ bill.bookingDetails?.seats?.join(', ') || 'N/A' }}</span>
                  </p>
                  <p class="mb-1"><strong>Số lượng:</strong> {{ bill.bookingDetails?.quantity || 'N/A' }} vé</p>
                  <p class="mb-1"><strong>Tổng tiền:</strong> <span class="fw-bold text-danger">{{ formatCurrency(bill.totalAmount) }}</span></p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import axios from 'axios';
import { getAuthData } from '@/stores/auth'; 

const API_URL_BASE = 'http://localhost:3000';
const BILLS_URL = `${API_URL_BASE}/bills`;

const router = useRouter();
const loading = ref(false);
const bookings = ref([]);

const authInfo = computed(() => getAuthData());
const isLoggedIn = computed(() => !!authInfo.value?.userId);
const userId = computed(() => authInfo.value?.userId);

const formatCurrency = (value) => {
    if (typeof value !== 'number' || isNaN(value)) return '0 VNĐ';
    return value.toLocaleString('vi-VN') + ' VNĐ';
}

const formatDate = (dateString) => {
    if (!dateString || typeof dateString !== 'string') return 'N/A'
    if (dateString.length === 10 && dateString.includes('-')) {
        const parts = dateString.split('-');
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateString;
}

const getBillStatusClass = (status) => {
    switch(status) {
        case 'Đã thanh toán':
            return 'bg-success';
        case 'Chờ xử lý':
            return 'bg-warning text-dark';
        default:
            return 'bg-secondary';
    }
}
// ----------------------------------------------------

const fetchMyBookings = async () => {
    if (!userId.value) return;

    loading.value = true;
    try {
        const response = await axios.get(`${BILLS_URL}?userId=${userId.value}`);
        
        bookings.value = response.data.sort((a, b) => b.id.localeCompare(a.id));

    } catch (error) {
        console.error('Lỗi khi tải lịch sử đặt vé:', error);
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    if (isLoggedIn.value) {
        fetchMyBookings();
    }
});
</script>

<style scoped>
.my-bookings-view {
    min-height: 80vh;
    background: radial-gradient(circle, #444444, #222222, #000000);
}
.list-group-item {
    border-radius: 8px;
}
.booking-item {
    border: 1px solid #ffc107 !important;
}
</style>