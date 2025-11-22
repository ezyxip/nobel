<template>
  <div id="app">
    <header>
      <h1>{{ currentPageTitle }}</h1>
    </header>
    
    <main>
      <div class="container">
        <div class="row">
          <div class="col-sm-12 col-md-2 nav-container">
            <nav>
              <ul>
                <li>
                  <router-link 
                    to="/prizes" 
                    :class="{ active: $route.name === 'Prizes' }"
                  >
                    Премии
                  </router-link>
                </li>
                <li>
                  <router-link 
                    to="/laureates" 
                    :class="{ active: $route.name === 'Laureates' }"
                  >
                    Лауреаты
                  </router-link>
                </li>
              </ul>
            </nav>
          </div>
          <div class="col-sm-12 col-md-10">
            <router-view />
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const currentPageTitle = computed(() => {
  return route.name === 'Prizes' 
    ? 'Премии' 
    : 'Лауреаты Нобелевских премий'
})
</script>

<style>
/* Импорт общих стилей */
@import './common.css';

.router-link-active {
  background-color: var(--secondary-color) !important;
  color: var(--on-secondary-color) !important;
}
</style>