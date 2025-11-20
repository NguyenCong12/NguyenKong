<template>
<div class="container my-5 pt-5 text-white checkout-view">
 <div class="row justify-content-center">
 <div class="col-lg-8">
  <h2 class="fw-bold mb-4 text-warning text-center">Xác Nhận & Thanh Toán</h2>

  <div v-if="!checkoutData" class="alert alert-danger text-center">
  Không tìm thấy thông tin đặt vé. Vui lòng quay lại trang chọn ghế.
  </div>

  <div v-else class="card bg-dark border-warning p-4 shadow-lg">
  <h4 class="text-info mb-4">Chi tiết Đơn hàng</h4>
     <p class="text-white"><strong>Phim:</strong> {{ checkoutData.movieTitle }}</p>
  <p class="text-white"><strong>Rạp:</strong> {{ checkoutData.cinemaName }}</p>
  <p class="text-white"><strong>Ngày:</strong> {{ formatDate(checkoutData.date) }}</p>
  <p class="text-white"><strong>Giờ:</strong> {{ checkoutData.time }}</p>
  <p class="text-white"><strong>Phòng:</strong> {{ checkoutData.roomName }}</p>
  
  <hr class="border-secondary">
  
  <p class="fs-5 text-white">
   <strong>Ghế đã chọn ({{ checkoutData.quantity }}):</strong> 
   <span class="fw-bold text-warning">{{ checkoutData.seats.join(', ') }}</span>
  </p>

  <p class="text-white"><strong>Giá/Ghế:</strong> {{ formatCurrency(checkoutData.pricePerSeat) }}</p>
  
  <hr class="border-warning">

  <h3 class="mt-3 text-white">
   Tổng Cộng: <span class="text-danger fw-bold">{{ formatCurrency(checkoutData.totalAmount) }}</span>
  </h3>

  <div class="mt-4 text-center">
   <h5 class="text-light mb-3">Phương thức thanh toán (Mock)</h5>
   <div class="btn-group w-100 mb-4" role="group">
    <button type="button" class="btn btn-outline-success active">Thẻ Ngân Hàng</button>
    <button type="button" class="btn btn-outline-success">Ví Điện Tử</button>
   </div>

   <button 
class="btn btn-danger w-100 btn-lg" 
   @click="completePayment" 
   :disabled="isProcessing"
   >
   <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2"></span>
   {{ isProcessing ? 'Đang xử lý...' : 'THANH TOÁN' }}
   </button>
   <button class="btn btn-secondary w-100 mt-2" @click="router.back()" :disabled="isProcessing">
    Quay lại chọn ghế
   </button>
  </div>
  </div>
 </div>
 </div>

 <div v-if="message" :class="[messageTypeClass, 'text-dark']" class="alert fixed-bottom m-4 fade show" role="alert">
 {{ message }}
 <button type="button" class="btn-close" @click="message = ''" aria-label="Close"></button>
 </div>
</div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router'; 
import axios from 'axios';

const router = useRouter();

const API_URL_BASE = 'http://localhost:3000';
const BILLS_URL = `${API_URL_BASE}/bills`;
const SEATS_URL = `${API_URL_BASE}/seats`;

const checkoutData = ref(null);
const isProcessing = ref(false);
const message = ref('');
const messageTypeClass = ref('alert-success');


const formatCurrency = (value) => {
 if (typeof value !== 'number' || isNaN(value)) return '0 VNĐ';
 return value.toLocaleString('vi-VN') + ' VNĐ';
}

const formatDate = (dateString) => {
 if (!dateString || dateString.length !== 10 || !dateString.includes('-')) return dateString
 const parts = dateString.split('-')
 return `${parts[2]}/${parts[1]}/${parts[0]}`
}

const setMessage = (msg, type) => {
 message.value = msg;
 messageTypeClass.value = `alert-${type} fixed-bottom m-4`; 
 setTimeout(() => {
  message.value = '';
 }, 5000);
};

const completePayment = async () => {
 if (!checkoutData.value) return;

 isProcessing.value = true;
 
 const authData = JSON.parse(localStorage.getItem('authData') || '{}');
 if (!authData.userId) {
  setMessage('Vui lòng đăng nhập để hoàn tất thanh toán!', 'danger');
  isProcessing.value = false;
  return;
 }

 const data = checkoutData.value;
 
 try {
  const currentSeatData = await axios.get(`${SEATS_URL}?showtimeId=${data.showtimeId}`);
  const seatRecord = currentSeatData.data[0];
  
  const existingReservedSeats = seatRecord ? seatRecord.reservedSeats : [];
  
  const newlyReserved = data.seats.filter(seat => existingReservedSeats.includes(seat));
  
  if (newlyReserved.length > 0) {
   setMessage(`Thanh toán thất bại! Ghế ${newlyReserved.join(', ')} đã bị đặt trong lúc bạn đang thanh toán. Vui lòng quay lại chọn ghế.`, 'danger');
   isProcessing.value = false;
   return; 
  }

  const newBill = {
   id: `DH${Date.now()}`, 
   userId: authData.userId,
   customerName: authData.userName || 'Khách hàng',
   createDate: new Date().toISOString().split('T')[0],
   totalAmount: data.totalAmount,
   status: 'Đã thanh toán', 
   bookingDetails: {
    ...data
   }
  };
  await axios.post(BILLS_URL, newBill);

  const newReservedSeats = [...new Set([...existingReservedSeats, ...data.seats])].sort();

  if (seatRecord) {
   await axios.patch(`${SEATS_URL}/${seatRecord.id}`, { reservedSeats: newReservedSeats });
  } else {
   await axios.post(SEATS_URL, { showtimeId: data.showtimeId, reservedSeats: newReservedSeats });
  }
  
  sessionStorage.removeItem('tempCheckoutData'); 
  
  setMessage('Thanh toán thành công! Vé của bạn đã được xác nhận.', 'success');
  
  setTimeout(() => {
   router.push({ name: 'MyBookings' }); 
  }, 3000);

 } catch (error) {
  console.error('Lỗi khi Thanh toán/Tạo hóa đơn:', error);
  setMessage('Thanh toán thất bại! Lỗi hệ thống hoặc kết nối API. Vui lòng thử lại.', 'danger');
 } finally {
  isProcessing.value = false;
 }
};

onMounted(() => {
 const storedData = sessionStorage.getItem('tempCheckoutData');
 
 if (storedData) {
  try {
   checkoutData.value = JSON.parse(storedData);
  } catch (e) {
   checkoutData.value = null; 
  }
 }
 
 if (!checkoutData.value) {
  setMessage('Thiếu dữ liệu thanh toán. Đang chuyển hướng về trang chủ...', 'warning');
  setTimeout(() => {
   router.push('/'); 
  }, 2000);
 }
});
</script>

<style scoped>
.checkout-view {
min-height: 80vh;
}
.card {
border-radius: 12px;
}
</style>