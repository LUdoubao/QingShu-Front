<template>
  <nav class="navbar">
    <div class="navbar-container">
      <router-link to="/quotes" class="nav-logo">
        <span>Quote Manager</span>
      </router-link>
      
      <div class="nav-links">
        <router-link to="/quotes" class="nav-link" exact-active-class="active">
          首页
        </router-link>
        <router-link to="/quotes/manager" class="nav-link" active-class="active">
          引文管理
        </router-link>
        <router-link 
          v-if="isAdmin"
          to="/quotes/verify" 
          class="nav-link"
          active-class="active"
        >
          <span class="verify-icon">
            <svg viewBox="0 0 24 24">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
            </svg>
          </span>
          审核引文
        </router-link>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'

const store = useStore()
const isAdmin = computed(() => store.getters.isAdmin)
</script>

<style scoped>
.navbar {
  background: #1e80ff;
  color: white;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
  height: 60px;
}

.nav-logo {
  font-size: 20px;
  font-weight: 600;
  color: white;
  text-decoration: none;
  display: flex;
  align-items: center;
}

.nav-logo span {
  margin-left: 8px;
}

.nav-links {
  display: flex;
  gap: 24px;
}

.nav-link {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-weight: 500;
  padding: 8px 0;
  position: relative;
  transition: color 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-link:hover {
  color: white;
}

.nav-link.active {
  color: white;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: white;
}

.verify-icon {
  display: inline-flex;
  align-items: center;
}

.verify-icon svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

@media (max-width: 768px) {
  .navbar {
    padding: 0 16px;
  }
  
  .nav-links {
    gap: 16px;
  }
  
  .nav-link {
    font-size: 14px;
    gap: 4px;
  }
  
  .verify-icon svg {
    width: 16px;
    height: 16px;
  }
}
</style>