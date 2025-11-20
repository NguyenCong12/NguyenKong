<template>
  <div class="container py-4">
    <h2 class="text-uppercase fw-bold mb-4">Bảng điều khiển (Dashboard)</h2>

    <div class="row g-4 mb-5">

      <div class="col-lg-3 col-md-6">
        <div class="card bg-success text-white shadow">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-uppercase mb-2">Doanh thu Hôm nay</h6>
                <h3 class="fw-bold">{{ formatCurrency(kpis.dailyRevenue) }} VNĐ</h3>
              </div>
              <i class="bi bi-currency-dollar fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-3 col-md-6">
        <div class="card bg-info text-white shadow">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-uppercase mb-2">Vé đã bán</h6>
                <h3 class="fw-bold">{{ formatNumber(kpis.ticketsSold) }}</h3>
              </div>
              <i class="bi bi-ticket-fill fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-3 col-md-6">
        <div class="card bg-warning text-dark shadow">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-uppercase mb-2">Phim Sắp Chiếu</h6>
                <h3 class="fw-bold">{{ formatNumber(kpis.comingSoon) }}</h3>
              </div>
              <i class="bi bi-film fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-3 col-md-6">
        <div class="card bg-danger text-white shadow">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-uppercase mb-2">Người dùng mới (Tháng)</h6>
                <h3 class="fw-bold">{{ formatNumber(kpis.newUsers) }}</h3>
              </div>
              <i class="bi bi-people-fill fs-1"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-lg-8">
        <div class="card shadow p-3">
          <h5 class="card-title">Doanh thu 7 ngày qua (Biểu đồ mẫu)</h5>
          <div class="text-center py-5 text-muted">

            Biểu đồ đang chờ tích hợp thư viện
          </div>
        </div>
      </div>

      <div class="col-lg-4">
        <div class="card shadow p-3">
          <h5 class="card-title">Phim đang hot</h5>
          <ul class="list-group list-group-flush">
            <li v-for="(movie, index) in topMovies" :key="movie.id"
              class="list-group-item d-flex justify-content-between align-items-center">
              {{ index + 1 }}. {{ movie.title }}
              <span class="badge bg-primary rounded-pill">{{ formatNumber(movie.tickets) }} vé</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const API_URL_BASE = 'http://localhost:3000';
const BILLS_URL = `${API_URL_BASE}/bills`;
const MOVIES_URL = `${API_URL_BASE}/movie`;
const USERS_URL = `${API_URL_BASE}/users`;

const kpis = ref({
    dailyRevenue: 0,
    ticketsSold: 0,
    comingSoon: 0,
    newUsers: 0
});

const topMovies = ref([]);

const formatCurrency = (value) => {
    if (typeof value !== 'number') return value
    return value.toLocaleString('vi-VN')
}

const formatNumber = (value) => {
    if (typeof value !== 'number') return value
    return value.toLocaleString('vi-VN')
}

const formatDateToISO = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const formatDateToMonthISO = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
};



const fetchAndCalculateDashboardData = async () => {
    try {
        const [billsResponse, moviesResponse, usersResponse] = await Promise.all([
            axios.get(BILLS_URL),
            axios.get(MOVIES_URL),
            axios.get(USERS_URL)
        ]);

        const allBills = billsResponse.data || [];
        const allMovies = moviesResponse.data || [];
        const allUsers = usersResponse.data || [];

        const todayISO = formatDateToISO(new Date()); 
        const currentMonthISO = formatDateToMonthISO(new Date());

        
        let dailyRevenue = 0;
        let ticketsSold = 0;
        const movieTicketCounts = {};

        for (const bill of allBills) {
            const isToday = bill.createDate === todayISO;

            if (bill.status === 'Đã thanh toán' && isToday) {
                dailyRevenue += bill.totalAmount || 0;
                
                if (bill.bookingDetails && bill.bookingDetails.quantity) {
                    ticketsSold += bill.bookingDetails.quantity;
                }
            }

            if (bill.status === 'Đã thanh toán' && bill.bookingDetails && bill.bookingDetails.movieTitle) {
                const title = bill.bookingDetails.movieTitle;
                const quantity = bill.bookingDetails.quantity || 0;
                movieTicketCounts[title] = (movieTicketCounts[title] || 0) + quantity;
            }
        }
        
        const comingSoon = allMovies.filter(m => m.status === 'Sắp chiếu').length;

        let newUsers = 0;
        for (const user of allUsers) {
            const userCreateDate = user.createdAt 
                ? formatDateToMonthISO(new Date(user.createdAt)) 
                : (user.id && user.id.length > 10) 
                ? currentMonthISO : ''; 

            if (userCreateDate === currentMonthISO && user.role !== 'admin') {
                newUsers++;
            }
        }
        
        kpis.value.dailyRevenue = dailyRevenue;
        kpis.value.ticketsSold = ticketsSold;
        kpis.value.comingSoon = comingSoon;
        kpis.value.newUsers = newUsers;


        const topMoviesList = Object.keys(movieTicketCounts).map(title => ({
            title,
            tickets: movieTicketCounts[title]
        }));

        topMoviesList.sort((a, b) => b.tickets - a.tickets);
        topMovies.value = topMoviesList.slice(0, 5); 

    } catch (error) {
        console.error("Lỗi khi tải hoặc tính toán Dashboard data:", error);
    }
}

onMounted(() => {
    fetchAndCalculateDashboardData();
});
</script>