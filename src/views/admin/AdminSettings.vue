<template>
    <div class="container py-4">
        <h2 class="text-uppercase fw-bold mb-4">Cài Đặt Hệ Thống</h2>

        <div v-if="message" :class="messageTypeClass" class="alert mt-3 mb-3">{{ message }}</div>
        
        <div class="card shadow">
            <div class="card-body">
                <form class="row g-3" @submit.prevent="saveSettings">

                    <h5 class="mb-3">Thông tin chung</h5>
                    <div class="col-md-6">
                        <label class="form-label">Tên hệ thống / rạp</label>
                        <input type="text" class="form-control" v-model="settingsForm.systemName" placeholder="Nhập tên hệ thống">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Email quản trị</label>
                        <input type="email" class="form-control" v-model="settingsForm.adminEmail" placeholder="example@email.com">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Số điện thoại</label>
                        <input type="text" class="form-control" v-model="settingsForm.phone" placeholder="0123 456 789">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Logo hệ thống</label>
                        <input type="file" class="form-control" disabled>
                        <small v-if="settingsForm.logoUrl" class="text-muted mt-1 d-block">Logo hiện tại: {{ settingsForm.logoUrl }}</small>
                    </div>

                    <hr class="my-4">

                    <h5 class="mb-3">Cấu hình hiển thị</h5>
                    <div class="col-md-6">
                        <label class="form-label">Ngôn ngữ</label>
                        <select class="form-select" v-model="settingsForm.language">
                            <option>Tiếng Việt</option>
                            <option>English</option>
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Chế độ giao diện</label>
                        <select class="form-select" v-model="settingsForm.theme">
                            <option>Sáng</option>
                            <option>Tối</option>
                            <option>Tự động</option>
                        </select>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label">Múi giờ</label>
                        <select class="form-select" v-model="settingsForm.timezone">
                            <option>Asia/Ho_Chi_Minh (GMT+7)</option>
                            <option>Asia/Singapore (GMT+8)</option>
                            <option>UTC (GMT+0)</option>
                        </select>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label">Hiển thị thông báo</label><br>
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" id="switchNotify" v-model="settingsForm.notificationsEnabled">
                            <label class="form-check-label" for="switchNotify">{{ settingsForm.notificationsEnabled ? 'Bật' : 'Tắt' }}</label>
                        </div>
                    </div>

                    <hr class="my-4">

                    <h5 class="mb-3">Bảo mật</h5>
                    <div class="col-md-6">
                        <label class="form-label">Mật khẩu quản trị (Nhập nếu muốn thay đổi)</label>
                        <input type="password" class="form-control" v-model="newAdminPassword" placeholder="********">
                        <small class="text-muted">Chỉ nhập mật khẩu nếu bạn muốn thay đổi mật khẩu quản trị viên.</small>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Xác thực 2 lớp</label><br>
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" id="switch2FA" v-model="settingsForm.twoFactorEnabled">
                            <label class="form-check-label" for="switch2FA">{{ settingsForm.twoFactorEnabled ? 'Bật' : 'Tắt' }}</label>
                        </div>
                    </div>

                    <div class="col-12 text-end mt-4">
                        <button type="button" class="btn btn-secondary me-2" @click="resetForm">Hủy</button>
                        <button type="submit" class="btn btn-primary">Lưu Cài Đặt</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue';

const mockSettings = {
    systemName: 'Cineplex Pro',
    adminEmail: 'support@cineplex.com',
    phone: '0123 456 789',
    logoUrl: 'https://via.placeholder.com/100x50?text=CineLogo',
    language: 'Tiếng Việt',
    theme: 'Sáng',
    timezone: 'Asia/Ho_Chi_Minh (GMT+7)',
    notificationsEnabled: true,
    twoFactorEnabled: false
};

const message = ref('');
const messageTypeClass = ref('alert-success');
const newAdminPassword = ref('');
const initialSettings = ref({ ...mockSettings }); 

const settingsForm = reactive({ ...mockSettings });



const setMessage = (msg, type) => {
    message.value = msg;
    messageTypeClass.value = `alert-${type}`;
    setTimeout(() => {
        message.value = '';
    }, 3000);
};

const resetForm = () => {
    Object.assign(settingsForm, initialSettings.value);
    newAdminPassword.value = '';
    setMessage('Đã đặt lại các trường về trạng thái ban đầu.', 'info');
};

const saveSettings = () => {
    Object.assign(initialSettings.value, settingsForm);
    
    let msg = 'Cấu hình hệ thống đã được lưu thành công!';
    
    if (newAdminPassword.value.trim() !== '') {
        msg += ' (Mật khẩu Admin đã được cập nhật)';
        newAdminPassword.value = '';
    }
    
    setMessage(msg, 'success');
    console.log('Dữ liệu form đã được lưu tĩnh:', settingsForm);
};


</script>

<style scoped>
</style>