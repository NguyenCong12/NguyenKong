import { createRouter, createWebHistory } from 'vue-router';
import { getAuthData } from '@/stores/auth';

// Layouts
import UserLayout from '@/layouts/UserLayout.vue';
import AdminLayout from '@/layouts/AdminLayout.vue';

// User Views
import Home from '@/views/user/Home.vue';
import ProductDetails from '@/views/user/ProductDetails.vue';
import ProductListView from '@/views/user/ProductListView.vue';
import LoginForm from '@/views/user/LoginForm.vue';
import RegisterForm from '@/views/user/RegisterForm.vue';
import Profile from '@/views/user/Profile.vue';
import SearchView from '@/views/user/SearchView.vue';
import BookingView from '@/views/user/BookingView.vue';
import CheckoutView from '@/views/user/CheckoutView.vue';
import MyBookingsView from '@/views/user/MyBookingsView.vue';

// Admin Views
import AdminDashboard from '@/views/admin/AdminDashboard.vue';
import AdminUsers from '@/views/admin/AdminUsers.vue';
import EditUser from '@/views/admin/EditUser.vue';
import AdminMovies from '@/views/admin/AdminMovies.vue';
import AdminMovieForm from '@/views/admin/AdminMovieForm.vue';
import AdminShowtimes from '@/views/admin/AdminShowtimes.vue';
import AdminShowtimeForm from '@/views/admin/AdminShowtimeForm.vue';
import AdminBills from '@/views/admin/AdminBills.vue';
import AdminTickets from '@/views/admin/AdminTickets.vue';
import AdminCinemas from '@/views/admin/AdminCinemas.vue';
import AdminCinemaForm from '@/views/admin/AdminCinemaForm.vue';
import AdminRooms from '@/views/admin/AdminRooms.vue';
import AdminRoomForm from '@/views/admin/AdminRoomForm.vue';
import AdminSettings from '@/views/admin/AdminSettings.vue';

const routes = [
  {
    path: '/',
    component: UserLayout,
    children: [
      { path: '', name: 'Home', component: Home },
      { path: 'product', name: 'ProductList', component: ProductListView },
      { path: 'product/:id', name: 'ProductDetails', component: ProductDetails, props: true },
      { path: 'login', name: 'Login', component: LoginForm },
      { path: 'register', name: 'Register', component: RegisterForm },
      { path: 'Profile', name: 'Profile', component: Profile },
      { path: '/search', name: 'Search', component: SearchView },
      { path: 'booking/:movieId', name: 'Booking', component: BookingView, props: true },
      { path: 'checkout', name: 'Checkout', component: CheckoutView },
      { path: 'my-bookings', name: 'MyBookings', component: MyBookingsView, meta: { requiresAuth: true } },
    ]
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: '', name: 'AdminDashboard', component: AdminDashboard },
      { path: 'AdminUsers', name: 'AdminUsers', component: AdminUsers },
      { path: 'AdminUsers/edit/:id', name: 'EditUser', component: EditUser, props: true },
      
      { path: 'AdminMovies', name: 'AdminMovies', component: AdminMovies },
      { path: 'AdminMovies/add', name: 'AdminMovieAdd', component: AdminMovieForm },
      { path: 'AdminMovies/edit/:id', name: 'AdminMovieEdit', component: AdminMovieForm, props: true },
      
      { path: 'AdminShowtimes', name: 'AdminShowtimes', component: AdminShowtimes },
      { path: 'AdminShowtimes/add', name: 'AdminShowtimeAdd', component: AdminShowtimeForm },
      { path: 'AdminShowtimes/edit/:id', name: 'AdminShowtimeEdit', component: AdminShowtimeForm, props: true },

      // --- SỬA LỖI TẠI ĐÂY ---
      { path: 'AdminRooms', name: 'AdminRooms', component: AdminRooms },
      { path: 'AdminRooms/add', name: 'AdminRoomAdd', component: AdminRoomForm },
      { path: 'AdminRooms/edit/:id', name: 'AdminRoomEdit', component: AdminRoomForm, props: true },

      // --- SỬA LỖI TẠI ĐÂY ---
      { path: 'AdminCinemas', name: 'AdminCinemas', component: AdminCinemas },
      { path: 'AdminCinemas/add', name: 'AdminCinemaAdd', component: AdminCinemaForm },
      { path: 'AdminCinemas/edit/:id', name: 'AdminCinemaEdit', component: AdminCinemaForm, props: true },

      { path: 'AdminBills', name: 'AdminBills', component: AdminBills },
      { path: 'AdminTickets', name: 'AdminTickets', component: AdminTickets },
      { path: 'AdminSettings', name: 'AdminSettings', component: AdminSettings },
    ]
  },
  { path: '/:catchAll(.*)', redirect: '/' }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const authInfo = getAuthData();
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin);

  if (requiresAuth && !authInfo) {
    alert("Vui lòng đăng nhập để truy cập trang này!");
    next("/");
  }
  else if (requiresAdmin && (!authInfo || authInfo.userRole !== 'admin')) {
    next("/");
  }
  else {
    next();
  }
});

export default router;