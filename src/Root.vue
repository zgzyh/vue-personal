<template>
  <component :is="view" />
</template>

<script setup>
import { computed } from 'vue'
import HomePage from './App.vue'
import FriendLinks from './pages/FriendLinks.vue'
import AdminPage from './pages/Admin.vue'
import { route, FRIENDS_PATH, ADMIN_PATH } from './router.js'

const view = computed(() => {
  const p = route.value.path
  if (p === FRIENDS_PATH) return FriendLinks
  if (p === ADMIN_PATH) return AdminPage
  return HomePage
})
</script>
