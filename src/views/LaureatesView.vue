<template>
  <div>
    <h1>Лауреаты Нобелевских премий</h1>
    
    <div class="controls">
      <button 
        @click="loadLaureates" 
        :disabled="loading"
        class="btn btn-primary"
      >
        {{ loading ? 'Загрузка...' : 'Обновить данные' }}
      </button>
      
      <div class="pagination" v-if="totalCount > 0">
        <span>Всего записей: {{ totalCount }}</span>
        <button 
          @click="prevPage" 
          :disabled="currentOffset === 0 || loading"
          class="btn btn-secondary"
        >
          Назад
        </button>
        <button 
          @click="nextPage" 
          :disabled="currentOffset + limit >= totalCount || loading"
          class="btn btn-secondary"
        >
          Вперед
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading">Загрузка данных...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <DataTable 
      v-else 
      :columns="columns" 
      :data="laureatesData" 
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DataTable from '../components/DataTable.vue'
import { nobelApiService } from '../services/nobelApi'
import type { TableColumn, LaureateTable } from '../types'

const columns: TableColumn[] = [
  { key: 'name', label: 'Имя/Название', sortable: true },
  { key: 'birthDate', label: 'Дата рождения/Основания', sortable: true },
  { key: 'birthPlace', label: 'Место рождения', sortable: true },
  { key: 'prizeCount', label: 'Число премий', sortable: true },
  { key: 'categories', label: 'Категории', sortable: true }
]

const laureatesData = ref<LaureateTable[]>([])
const loading = ref(false)
const error = ref('')
const currentOffset = ref(0)
const totalCount = ref(0)
const limit = 25

const loadLaureates = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await nobelApiService.getLaureates(currentOffset.value, limit)
    laureatesData.value = result.laureates
    totalCount.value = result.total
  } catch (err) {
    error.value = 'Ошибка при загрузке данных о лауреатах'
    console.error(err)
  } finally {
    loading.value = false
  }
}

const nextPage = () => {
  currentOffset.value += limit
  loadLaureates()
}

const prevPage = () => {
  currentOffset.value = Math.max(0, currentOffset.value - limit)
  loadLaureates()
}

onMounted(() => {
  loadLaureates()
})
</script>

<style scoped>
.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.loading, .error {
  padding: 2rem;
  text-align: center;
  font-size: 1.1rem;
}

.error {
  color: var(--error-color);
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: var(--font-base-size);
  transition: background-color var(--transition-speed);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background-color: var(--primary-color);
  color: var(--on-primary-color);
}

.btn-secondary {
  background-color: var(--secondary-color);
  color: var(--on-secondary-color);
}

.btn:hover:not(:disabled) {
  opacity: 0.9;
}
</style>