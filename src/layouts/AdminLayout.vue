<template>
  <div class="admin-wrapper d-flex">
    
    <AdminSidebar />

    <div class="main-content-area flex-grow-1" :style="{ 'margin-left': sidebarWidth }">
        
        <AdminHeader />

        <main class="content-body p-4">
          <RouterView />
        </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import AdminSidebar from '@/components/common/admin/AdminSidebar.vue' 
import AdminHeader from '@/components/common/admin/AdminHeader.vue' 

const sidebarWidth = ref('300px')
</script>

<style scoped>
.admin-wrapper {
    min-height: 100vh;
    background-color: #f8f9fa; 
}
</style>