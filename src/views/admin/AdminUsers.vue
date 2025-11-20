<template>
  <div class="main-content">
    <h2 class="text-uppercase fw-bold mb-4">Quản lý người dùng</h2>

    <div class="mb-3 input-group">
      <input type="text" class="form-control" placeholder="Tìm kiếm theo email..." v-model="searchQuery"
        @keyup.enter="() => { }" />
      <button class="btn btn-outline-secondary" type="button" @click="resetSearch">
        <i class="bi bi-arrow-counterclockwise"></i> Reset
      </button>
    </div>

    <div class="card shadow-sm">
      <div class="card-header bg-dark text-white">
        Danh sách người dùng (Tổng: {{ filteredUsers.length }})
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-hover align-middle">
            <thead class="table-dark">
              <tr>
                <th>#</th>
                <th>Họ và tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Ngày sinh</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="7" class="text-center text-muted">
                  <span class="spinner-border spinner-border-sm"></span> Đang tải...
                </td>
              </tr>
              <tr v-else-if="paginatedUsers.length === 0">
                <td colspan="7" class="text-center text-muted">
                  <span v-if="users.length > 0 && searchQuery">
                    Không tìm thấy email nào khớp với "{{ searchQuery }}".
                  </span>
                  <span v-else>
                    Không có dữ liệu người dùng.
                  </span>
                </td>
              </tr>
              <tr v-for="(user, index) in paginatedUsers" :key="user.id">
                <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="badge" :class="user.role === 'admin' ? 'bg-primary' : 'bg-secondary'">
                    {{ user.role === 'admin' ? 'Admin' : 'Khách hàng' }}
                  </span>
                </td>
                <td>{{ user.dob ? formatDate(user.dob) : 'Chưa có' }}</td>
                <td>
                  <span class="badge" :class="user.status !== 'blocked' ? 'bg-success' : 'bg-danger'">
                    {{ user.status !== 'blocked' ? 'Hoạt động' : 'Bị khóa' }}
                  </span>
                </td>
                <td>
                  <router-link v-if="user.role !== 'admin'" :to="{ name: 'EditUser', params: { id: user.id } }"
                    class="btn btn-sm btn-warning">
                    <i class="bi bi-pencil-square"></i> Sửa
                  </router-link>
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
            <li class="page-item" v-for="page in totalPages" :key="page" :class="{ active: currentPage === page }">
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
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'

const API_URL = 'http://localhost:3000/users'

const users = ref([])
const searchQuery = ref('')
const loading = ref(false)

const currentPage = ref(1)
const pageSize = ref(10)

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  if (dateString.includes('-')) {
    const parts = dateString.split('-');
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateString;
}

const fetchUsers = async () => {
  loading.value = true
  try {
    const res = await axios.get(API_URL)
    users.value = res.data.map(u => ({
      ...u,
      role: u.role || 'user',
      status: u.status || 'active'
    }))
  } catch (err) {
    console.error('Lỗi tải người dùng:', err)
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchQuery.value = '';
};

const filteredUsers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return users.value

  return users.value.filter(u =>
    (u.email && u.email.trim().toLowerCase().includes(q))
  )
})

const totalPages = computed(() => {
  return Math.ceil(filteredUsers.value.length / pageSize.value);
});

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredUsers.value.slice(start, end);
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

onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.card {
  border-radius: 12px;
}

.table-responsive {
  min-height: 300px;
}

.pagination {
  cursor: pointer;
}
</style>