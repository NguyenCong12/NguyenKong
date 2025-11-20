<template>
 <div id="user-layout" class="main min-vh-100 d-flex flex-column" :class="{ 'bg-dark': isDarkMode }">

  <TheHeader :key="authReloadKey" />

  <main class="flex-grow-1 p-2 p-sm-4"> 
   <router-view></router-view>
  </main>

  <TheFooter />

 </div>
</template>
<script setup>

import { ref } from 'vue';
import { RouterView } from 'vue-router';
import { authReloadKey } from '@/stores/auth';
import TheHeader from '@/components/common/user/TheHeader.vue';
import TheFooter from '@/components/common/user/TheFooter.vue';

const isDarkMode = ref(true); 
</script>
<style scoped>

.main {
  background: radial-gradient(circle, #444444, #222222, #000000);
  color: white;
  font-family: Arial, sans-serif;
}

::-webkit-scrollbar {
  width: 12px;
}

::-webkit-scrollbar-track {
  background: #222;
}

::-webkit-scrollbar-thumb {
  background: #555;
  border-radius: 6px;
}

::-webkit-scrollbar-thumb:hover {
  background: #888;
}

@media (max-width: 768px) {
  ::-webkit-scrollbar {
    width: 8px; 
  }
}
</style>