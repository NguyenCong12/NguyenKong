<template>
  <div class="container my-5 pt-5" style="max-width: 400px;">
    <h2 class="text-center mb-4 fw-bold">Đăng Nhập</h2>
    <div class="card p-4 shadow-sm">
              <form @submit.prevent="loginUser" novalidate>

        <div class="mb-3">
          <label for="email" class="form-label">Email</label>
                              <input type="email" 
                           class="form-control" 
                           :class="{ 'is-invalid': validationErrors.email }"
                           id="email" 
                           v-model="form.email" 
                           required>
                    <div v-if="validationErrors.email" class="invalid-feedback d-block">{{ validationErrors.email }}</div>
        </div>

        <div class="mb-3">
          <label for="password" class="form-label">Mật Khẩu</label>
                              <input type="password" 
                           class="form-control" 
                           :class="{ 'is-invalid': validationErrors.password }"
                           id="password" 
                           v-model="form.password" 
                           required>
                    <div v-if="validationErrors.password" class="invalid-feedback d-block">{{ validationErrors.password }}</div>
        </div>

        <button type="submit" class="btn btn-danger w-100 mt-3" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          Đăng Nhập
        </button>

        <p v-if="error" class="text-danger mt-3 text-center">{{ error }}</p>

        <p class="mt-4 text-center">
          Chưa có tài khoản?
          <RouterLink to="/register">Đăng ký ngay</RouterLink>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import axios from 'axios'
import { triggerAuthUpdate } from '@/stores/auth';

const router = useRouter()
const API_URL = 'http://localhost:3000/users'

const form = reactive({
  email: '',
  password: ''
})

const loading = ref(false)
const error = ref(null) 
const validationErrors = reactive({}); 

const validateForm = () => {
  Object.keys(validationErrors).forEach(key => delete validationErrors[key]);
  let isValid = true;

  if (!form.email.trim()) {
    validationErrors.email = 'Email là bắt buộc.';
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    validationErrors.email = 'Email không hợp lệ.';
    isValid = false;
  }

  if (!form.password) {
    validationErrors.password = 'Mật khẩu là bắt buộc.';
    isValid = false;
  }
  
  return isValid;
};


const loginUser = async () => {
  loading.value = true
  error.value = null
    Object.keys(validationErrors).forEach(key => delete validationErrors[key]);

    if (!validateForm()) {
        loading.value = false;
        return;
    }

  try {
    const response = await axios.get(`${API_URL}?email=${form.email}`)
    const user = response.data[0]

    if (user && user.password === form.password) {

            if (user.status === 'blocked') {
                error.value = 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.';
                loading.value = false;
                return;
            }

      const authData = {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        token: `mock-token-${user.id}` 
      }
      localStorage.setItem('authData', JSON.stringify(authData))

      triggerAuthUpdate();

      if (user.role === 'admin') {
        router.push('/admin')
      } else {
        router.push('/')
      }

    } else {
      error.value = 'Email hoặc mật khẩu không chính xác.'
    }

  } catch (err) {
    console.error('Lỗi Axios khi đăng nhập:', err)
    if (err.response) {
      error.value = `Lỗi từ server: ${err.response.status}. Vui lòng kiểm tra API.`
    } else if (err.request) {
      error.value = 'Không thể kết nối đến máy chủ API. Vui lòng kiểm tra json-server.'
    } else {
      error.value = 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.'
    }

  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.invalid-feedback.d-block {
  display: block !important;
  font-size: 0.875em;
}
</style>