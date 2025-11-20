<template>
    <div class="container my-5 pt-5">

        <div v-if="message" :class="messageTypeClass" class="alert mt-3 mb-3 alert-dismissible fade show" role="alert">
            {{ message }}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>

        <div class="card p-4 shadow-sm rounded profile-card">
            <div class="row g-4 ">

                <div class="col-md-4 d-flex flex-column align-items-center border-end">
                    <img :src="profileForm.avatarUrl || 'https://via.placeholder.com/150/FFC107/FFFFFF?text=USER'"
                        alt="Avatar" class="rounded-circle shadow-sm mb-3 profile-avatar-img"
                        style="width:150px; height:150px; object-fit:cover;">

                    <input type="file" ref="fileInput" @change="handleFileUpload" style="display: none;"
                        accept="image/*">

                    <button class="btn btn-outline-primary btn-sm mb-4" @click="openFileSelector"
                        :disabled="isUploading">
                        {{ isUploading ? 'Đang tải...' : 'Đổi ảnh' }}
                    </button>

                    <div class="mt-auto w-100 d-flex justify-content-center">
                        <button class="btn btn-danger btn-lg" @click="logout" :disabled="loading || isUploading">Đăng
                            xuất</button>
                    </div>
                </div>

                <div class="col-md-8">
                    <h4 class="mb-3 text-primary">Hồ sơ của bạn</h4>
                    <form @submit.prevent="updateProfile(null, true)" autocomplete="off">

                        <div class="mb-3">
                            <label for="profileFullname" class="form-label">Họ và tên</label>
                            <input type="text" class="form-control" id="profileFullname" v-model="profileForm.name"
                                required>
                        </div>
                        <div class="mb-3">
                            <label for="profileEmail" class="form-label">Email</label>
                            <input type="email" class="form-control" id="profileEmail" v-model="profileForm.email"
                                disabled>
                            <small class="text-muted">Email không thể thay đổi.</small>
                        </div>
                        <div class="mb-3">
                            <label for="profilePhone" class="form-label">Số điện thoại</label>
                            <input type="tel" class="form-control" id="profilePhone" v-model="profileForm.phone">
                        </div>

                        <div class="mb-3">
                            <label for="profileDob" class="form-label">Ngày sinh</label>
                            <input type="date" class="form-control" id="profileDob" v-model="profileForm.dob">
                        </div>
                        <hr class="my-4">

                        <div class="mb-3">
                            <label for="profilePassword" class="form-label">Mật khẩu mới (Nhập nếu muốn đổi)</label>
                            <input type="password" class="form-control" id="profilePassword" v-model="newPassword"
                                placeholder="Để trống nếu không muốn đổi mật khẩu">
                        </div>

                        <div class="d-grid mt-4">
                            <button type="submit" class="btn btn-primary btn-lg" :disabled="loading || isUploading">
                                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                                Cập nhật hồ sơ
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { triggerAuthUpdate } from '@/stores/auth';

const router = useRouter();
const API_URL_BASE = 'http://localhost:3000/users';

const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dgjcvckru/image/upload";
const CLOUDINARY_PRESET = "ASM2_Vue";
const CLOUD_NAME = "dgjcvckru";

const loading = ref(false);
const isUploading = ref(false);
const message = ref('');
const messageTypeClass = ref('alert-success');
const newPassword = ref('');
const userId = ref(null);
const fileInput = ref(null);

const profileForm = reactive({
    name: '',
    email: '',
    phone: '',
    avatarUrl: '',
    dob: '' 
});

const getAuthData = () => {
    try {
        const auth = JSON.parse(localStorage.getItem('authData'));
        return auth && auth.userId ? auth : null;
    } catch (e) {
        return null;
    }
};
const updateLocalStorage = (name, avatarUrl) => {
    const auth = getAuthData();
    if (auth) {
        auth.userName = name;
        auth.avatarUrl = avatarUrl; 
        localStorage.setItem('authData', JSON.stringify(auth));
        triggerAuthUpdate(); 
    }
};

const setMessage = (msg, type) => {
    message.value = msg;
    messageTypeClass.value = `alert-${type}`;
    setTimeout(() => {
        message.value = '';
    }, 4000);
};

const openFileSelector = () => {
    fileInput.value.click();
};

const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    isUploading.value = true;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_PRESET);
    formData.append("cloud_name", CLOUD_NAME);

    try {
        const res = await axios.post(CLOUDINARY_URL, formData);
        profileForm.avatarUrl = res.data.secure_url
        await updateProfile({ avatarUrl: profileForm.avatarUrl }, false);

        setMessage('Tải ảnh đại diện thành công và đã lưu!', 'success');

    } catch (err) {
        setMessage('Lỗi tải ảnh lên Cloudinary hoặc lưu hồ sơ!', 'danger');
    } finally {
        isUploading.value = false;
        e.target.value = '';
    }
};


const fetchUserProfile = async (id) => {
    loading.value = true;
    try {
        const response = await axios.get(`${API_URL_BASE}/${id}`);
        const data = response.data;

        profileForm.name = data.name || '';
        profileForm.email = data.email || '';
        profileForm.phone = data.phone || '';
        profileForm.avatarUrl = data.avatarUrl || '';
        profileForm.dob = data.dob || ''; 

    } catch (error) {
        setMessage('Không thể tải thông tin hồ sơ. Vui lòng đăng nhập lại.', 'danger');
        router.push('/login');
    } finally {
        loading.value = false;
    }
};

const updateProfile = async (additionalPayload = {}, showMessage = true) => {

    if (showMessage) loading.value = true;
    if (!userId.value) return;

    const payload = {
        name: profileForm.name,
        phone: profileForm.phone || null,
        avatarUrl: profileForm.avatarUrl || null,
        dob: profileForm.dob || null, 
        ...additionalPayload
    };

    if (newPassword.value.trim().length > 0) {
        if (newPassword.value.trim().length < 6) {
            if (showMessage) setMessage('Mật khẩu phải có ít nhất 6 ký tự.', 'danger');
            loading.value = false;
            return;
        }
        payload.password = newPassword.value.trim();
    }

    try {
        await axios.patch(`${API_URL_BASE}/${userId.value}`, payload);

        updateLocalStorage(profileForm.name, profileForm.avatarUrl);

        newPassword.value = '';
        if (showMessage) setMessage('Cập nhật hồ sơ thành công!', 'success');

    } catch (error) {
        console.error("Lỗi cập nhật hồ sơ:", error);
        if (showMessage) setMessage('Lỗi hệ thống khi cập nhật hồ sơ.', 'danger');
    } finally {
        if (showMessage) loading.value = false;
    }
};


const logout = () => {
    localStorage.removeItem('authData');
    triggerAuthUpdate();
    router.push('/login');
};

onMounted(() => {
    const auth = getAuthData();
    if (auth) {
        userId.value = auth.userId;
        fetchUserProfile(auth.userId);
    } else {
        router.push('/login');
    }
});
</script>

<style scoped>
.profile-card {
    background-color: #2c3136 !important;
    color: white;
}

.profile-avatar-img {
    border: 3px solid #ffc107;
}

.profile-card .form-control {
    background-color: #495057;
    color: #f8f9fa;
    border: 1px solid #6c757d;
}

.profile-card .form-control:disabled {
    background-color: #3a4147;
    opacity: 0.9;
}

.profile-card .form-label {
    color: #ffc107;
}
</style>