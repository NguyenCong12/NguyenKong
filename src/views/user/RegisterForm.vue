<template>
<div class="container my-5 pt-5" style="max-width: 400px;">
<h2 class="text-center mb-4 fw-bold">Đăng Ký Tài Khoản</h2>
<div class="card p-4 shadow-sm">
<form @submit.prevent="registerUser" novalidate>

<div class="mb-3">
<label for="name" class="form-label">Họ và Tên <span class="text-danger">*</span></label>
<input type="text" 
    class="form-control" 
    :class="{ 'is-invalid': validationErrors.name }" 
    id="name" 
    v-model="form.name" 
    required>
 <div v-if="validationErrors.name" class="invalid-feedback d-block">{{ validationErrors.name }}</div>
</div>

<div class="mb-3">
<label for="email" class="form-label">Email <span class="text-danger">*</span></label>
<input type="email" 
    class="form-control" 
    :class="{ 'is-invalid': validationErrors.email }" 
    id="email" 
    v-model="form.email" 
    required>
 <div v-if="validationErrors.email" class="invalid-feedback d-block">{{ validationErrors.email }}</div>
</div>

 <div class="mb-3">
  <label for="phone" class="form-label">Số điện thoại <span class="text-danger">*</span></label>
<input type="tel" 
    class="form-control" 
    :class="{ 'is-invalid': validationErrors.phone }" 
    id="phone" 
    v-model="form.phone">
 <div v-if="validationErrors.phone" class="invalid-feedback d-block">{{ validationErrors.phone }}</div>
</div>

 <div class="mb-3">
  <label for="dob" class="form-label">Ngày sinh <span class="text-danger">*</span></label>
<input type="date" 
    class="form-control" 
    :class="{ 'is-invalid': validationErrors.dob }" 
    id="dob" 
    v-model="form.dob">
 <div v-if="validationErrors.dob" class="invalid-feedback d-block">{{ validationErrors.dob }}</div>
</div>

<div class="mb-3">
<label for="password" class="form-label">Mật Khẩu <span class="text-danger">*</span></label>
<input type="password" 
    class="form-control" 
    :class="{ 'is-invalid': validationErrors.password }" 
    id="password" 
    v-model="form.password" 
    required>
 <div v-if="validationErrors.password" class="invalid-feedback d-block">{{ validationErrors.password }}</div>
</div>

  <div class="mb-3">
<label for="confirmPassword" class="form-label">Xác nhận Mật Khẩu <span class="text-danger">*</span></label>
<input type="password" 
    class="form-control" 
    :class="{ 'is-invalid': validationErrors.confirmPassword }" 
    id="confirmPassword" 
    v-model="form.confirmPassword" 
    required>
 <div v-if="validationErrors.confirmPassword" class="invalid-feedback d-block">{{ validationErrors.confirmPassword }}</div>
</div>

<button type="submit" class="btn btn-danger w-100 mt-3" :disabled="loading">
<span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
Đăng Ký
</button>

<p v-if="error" class="text-danger mt-3 text-center">{{ error }}</p>
<p v-if="success" class="text-success mt-3 text-center">{{ success }}</p>

<p class="mt-4 text-center">
Đã có tài khoản? 
<RouterLink to="/login">Đăng nhập ngay</RouterLink>
</p>
</form>
</div>
</div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import axios from 'axios'
import { triggerAuthUpdate } from '@/stores/auth' 

const router = useRouter()
const API_URL = 'http://localhost:3000/users'

const form = reactive({
name: '',
email: '',
password: '',
confirmPassword: '', 
phone: '', 
dob: ''
})

const loading = ref(false)
const error = ref(null)
const success = ref(null)

const validationErrors = reactive({});

const validateForm = () => {
  Object.keys(validationErrors).forEach(key => delete validationErrors[key]);
  let isValid = true;

  if (!form.name.trim()) {
    validationErrors.name = 'Họ và Tên là bắt buộc.';
    isValid = false;
  }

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
  } else if (form.password.length < 6) {
    validationErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự.';
    isValid = false;
  }

  if (!form.confirmPassword) {
    validationErrors.confirmPassword = 'Xác nhận mật khẩu là bắt buộc.';
    isValid = false;
  } else if (form.confirmPassword !== form.password) {
    validationErrors.confirmPassword = 'Mật khẩu xác nhận không khớp.';
    validationErrors.password = validationErrors.password || 'Mật khẩu xác nhận không khớp.'; 
    isValid = false;
  }

  if (!form.phone.trim()) {
    validationErrors.phone = 'Số điện thoại là bắt buộc.';
    isValid = false;
  } else if (!/^\d+$/.test(form.phone.trim().replace(/\s/g, ''))) {
    validationErrors.phone = 'Số điện thoại chỉ được chứa ký tự số.';
    isValid = false;
  }

  if (!form.dob) {
        validationErrors.dob = 'Ngày sinh là bắt buộc.';
    isValid = false;
  } else {
    const dobDate = new Date(form.dob);
    const today = new Date();
    const minDateOfBirth = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    
    today.setHours(0, 0, 0, 0);
    dobDate.setHours(0, 0, 0, 0); 
    minDateOfBirth.setHours(0, 0, 0, 0);
    
    if (dobDate > today) {
      validationErrors.dob = 'Ngày sinh không được là ngày trong tương lai.';
      isValid = false;
    } else if (dobDate > minDateOfBirth) {
      validationErrors.dob = 'Bạn phải đủ 18 tuổi trở lên để đăng ký.';
      isValid = false;
    }
  }
  
  return isValid;
};


const registerUser = async () => {
loading.value = true
error.value = null
success.value = null

if (!validateForm()) {
  loading.value = false;
  error.value = 'Vui lòng kiểm tra lại thông tin đăng ký.';
  return;
}

try {
const checkResponse = await axios.get(`${API_URL}?email=${form.email}`)
if (checkResponse.data.length > 0) {
validationErrors.email = 'Email này đã được sử dụng.';
error.value = 'Email này đã được sử dụng. Vui lòng chọn email khác.';
loading.value = false
return
}

const newUser = {
name: form.name,
email: form.email,
password: form.password, 
role: 'user',
 status: 'active', 
 // Gửi lên là 'trim' để loại bỏ khoảng trắng thừa
 phone: form.phone.trim(), 
 dob: form.dob, // form.dob đã là string 'YYYY-MM-DD'
 createdAt: new Date().toISOString()
}

await axios.post(API_URL, newUser)

triggerAuthUpdate();

success.value = 'Đăng ký thành công! Đang chuyển hướng đến trang đăng nhập...'

setTimeout(() => {
router.push('/login')
}, 2000)

} catch (err) {
console.error('Lỗi Axios khi đăng ký:', err)
if (err.response) {
 error.value = `Lỗi từ server: ${err.response.status}. Vui lòng kiểm tra API.`
} else if (err.request) {
 error.value = 'Không thể kết nối đến máy chủ API. Vui lòng kiểm tra json-server.'
} else {
 error.value = 'Đã xảy ra lỗi không xác định.'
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