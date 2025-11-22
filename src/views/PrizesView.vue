<template>
  <div>
    <h1>Нобелевские премии</h1>
    
    <div class="controls">
      <button 
        @click="loadPrizes" 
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
      :data="prizesData" 
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DataTable from '../components/DataTable.vue'
import { nobelApiService } from '../services/nobelApi'
import type { TableColumn, NobelPrizeTable } from '../types'

const columns: TableColumn[] = [
  { key: 'category', label: 'Категория', sortable: true },
  { key: 'awardYear', label: 'Год вручения', sortable: true },
  { key: 'awardDate', label: 'Дата вручения', sortable: true },
  { key: 'prizeAmount', label: 'Размер премии', sortable: true },
  { key: 'laureateCount', label: 'Количество лауреатов', sortable: true }
]

const prizesData = ref<NobelPrizeTable[]>([])
const loading = ref(false)
const error = ref('')
const currentOffset = ref(0)
const totalCount = ref(0)
const limit = 25

const loadPrizes = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await nobelApiService.getNobelPrizes(currentOffset.value, limit)
    prizesData.value = result.prizes
    totalCount.value = result.total
  } catch (err) {
    error.value = 'Ошибка при загрузке данных о премиях'
    console.error(err)
  } finally {
    loading.value = false
  }
}

const nextPage = () => {
  currentOffset.value += limit
  loadPrizes()
}

const prevPage = () => {
  currentOffset.value = Math.max(0, currentOffset.value - limit)
  loadPrizes()
}

onMounted(() => {
  loadPrizes()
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