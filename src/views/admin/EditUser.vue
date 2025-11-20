<template>
  <div class="main-content">
    <h2 class="text-uppercase fw-bold mb-4">Chỉnh sửa trạng thái người dùng</h2>

    <div class="card shadow-sm">
      <div class="card-header bg-primary text-white">Thông tin người dùng</div>
      <div class="card-body">

        <div v-if="loading && !editForm.id" class="text-center py-5">
          <span class="spinner-border text-primary"></span> Đang tải thông tin...
        </div>

        <div v-else>
          <div class="mb-3">
            <label class="form-label fw-bold">Họ và tên:</label>
            <div>{{ editForm.name }}</div>
          </div>
          <div class="mb-3">
            <label class="form-label fw-bold">Email:</label>
            <div>{{ editForm.email }}</div>
          </div>
          <div class="mb-3">
            <label class="form-label fw-bold">Vai trò:</label>
            <div>{{ editForm.role === 'admin' ? 'Admin' : 'Khách hàng' }}</div>
          </div>
          <div class="mb-3">
            <label class="form-label fw-bold">Trạng thái hiện tại:</label>
            <span
              class="badge"
              :class="editForm.status === 'active' ? 'bg-success' : 'bg-danger'"
            >
              {{ editForm.status === 'active' ? 'Hoạt động' : 'Bị khóa' }}
            </span>
          </div>

          <form @submit.prevent="updateStatus">
            <div class="mb-3">
              <label class="form-label">Chọn trạng thái mới</label>
              <select class="form-select" v-model="editForm.status" :disabled="loading">
                <option value="active">Hoạt động</option>
                <option value="blocked">Bị khóa</option>
              </select>
            </div>
            <div class="text-end">
              <router-link :to="{ name: 'AdminUsers' }" class="btn btn-secondary me-2">Hủy</router-link>
              <button type="submit" class="btn btn-success" :disabled="loading">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                Cập nhật
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>

    <NotificationModal
      modalId="userEditNotificationModal"
      :title="notifState.title"
      :message="notifState.message"
      :type="notifState.type"
      ref="notificationModalRef"
    />
    </div>
</template>

<script setup>
import { reactive, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import NotificationModal from '@/components/NotificationModal.vue'

const API_URL = 'http://localhost:3000/users'
const route = useRoute()
const router = useRouter()

const loading = ref(false)

const editForm = reactive({
  id: null,
  name: '',
  email: '',
  role: 'user',
  status: 'active'
})

const notificationModalRef = ref(null);
const notifState = reactive({
  title: 'Thông báo',
  message: '',
  type: 'info', 
});

const showNotification = (type, title, message, duration = 0) => {
  notifState.type = type;
  notifState.title = title;
  notifState.message = message;
  notificationModalRef.value?.show(); 

  if (duration > 0) {
    setTimeout(() => {
      notificationModalRef.value?.hide(); 
      if (type === 'success') {
          router.push({ name: 'AdminUsers' });
      }
    }, duration);
  } else if (type === 'danger' && !editForm.id) {
       setTimeout(() => {
            notificationModalRef.value?.hide();
            router.push({ name: 'AdminUsers' });
       }, 2500); 
  }
};


const fetchUser = async () => {
  loading.value = true
  try {
    const res = await axios.get(`${API_URL}/${route.params.id}`)
    const data = res.data
    editForm.id = data.id
    editForm.name = data.name
    editForm.email = data.email
    editForm.role = data.role || 'user'
    editForm.status = data.status || 'active'
  } catch (err) {
    console.error('Lỗi tải người dùng:', err)
    showNotification(
        'danger',
        'Lỗi tải dữ liệu',
        'Không tải được thông tin người dùng. Đang quay lại trang danh sách.'
    );
  } finally {
    loading.value = false
  }
}

const updateStatus = async () => {
  if (!editForm.id) return
  loading.value = true
  try {
    await axios.patch(`${API_URL}/${editForm.id}`, { status: editForm.status })
    showNotification(
        'success',
        'Thành công',
        'Cập nhật trạng thái thành công!',
        2000 
    );

  } catch (err) {
    console.error('Lỗi cập nhật:', err)
    showNotification(
        'danger',
        'Cập nhật thất bại',
        'Đã xảy ra lỗi, vui lòng thử lại.'
    );
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchUser()
})
</script>

<style scoped>
.card {
  border-radius: 12px;
}
</style>