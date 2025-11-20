<template>
    <header class="admin-header bg-white shadow-sm p-3 d-flex justify-content-between align-items-center">
        <h4>Chào mừng, <span class="text-primary fw-bold">{{ userName }}</span></h4>
        
        <div class="d-flex align-items-center gap-3">
            
            <RouterLink to="/" class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-box-arrow-in-right me-1"></i> Về Trang Chủ
            </RouterLink>

            <div class="d-flex align-items-center">
                <i class="bi bi-person-circle fs-4 me-2 text-primary"></i>
                <span class="text-muted small">{{ userRoleDisplay }}</span>
            </div>
        </div>
    </header>
</template>

<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router'; 
import { getAuthData } from '@/stores/auth'; 


const authInfo = computed(() => getAuthData());

const userName = computed(() => {
    return authInfo.value?.userName || 'Quản trị viên';
});

const userRoleDisplay = computed(() => {
    const role = authInfo.value?.userRole;
    return role === 'admin' ? 'Admin' : 'Khách hàng';
});

</script>

<style scoped>
.admin-header {
    height: 60px; 
    z-index: 1000;
}
</style>