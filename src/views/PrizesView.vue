<template>
  <div class="prizes-view">
    <div class="header">
      <h1>Нобелевские премии</h1>
      <div class="stats" v-if="!loading && totalCount > 0">
        Страница {{ currentPage }} из {{ totalPages }}
      </div>
    </div>
    
    <div class="controls">
      <div class="pagination-controls">
        <button 
          @click="loadPrevPage" 
          :disabled="!hasPrevPage || loading"
          class="btn btn-secondary"
        >
          ← Назад
        </button>
        
        <span class="page-info">
          {{ currentOffset + 1 }}-{{ Math.min(currentOffset + limit, totalCount) }} из {{ totalCount }}
        </span>
        
        <button 
          @click="loadNextPage" 
          :disabled="!hasNextPage || loading"
          class="btn btn-secondary"
        >
          Вперед →
        </button>
      </div>

      <button 
        @click="refreshData" 
        :disabled="loading"
        class="btn btn-primary"
      >
        {{ loading ? '⏳' : '🔄' }}
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <span>Загрузка данных...</span>
    </div>

    <div v-else-if="error" class="error-state">
      <div>❌ {{ error }}</div>
      <button @click="refreshData" class="btn btn-primary">Повторить</button>
    </div>

    <DataTable 
      v-else-if="data.length > 0"
      :columns="columns" 
      :data="data" 
    />

    <div v-else class="empty-state">
      Нет данных для отображения
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import DataTable from '../components/DataTable.vue'
import { useApiData } from '../composables/useApiData'
import { nobelApiService } from '../services/nobelApi'
import type { TableColumn, NobelPrizeTable } from '../types'

const columns: TableColumn[] = [
  { key: 'category', label: 'Категория', sortable: true },
  { key: 'awardYear', label: 'Год', sortable: true },
  { key: 'prizeAmount', label: 'Премия', sortable: true },
  { key: 'laureateCount', label: 'Лауреаты', sortable: true }
]

const {
  data,
  loading,
  error,
  currentOffset,
  totalCount,
  hasNextPage,
  hasPrevPage,
  currentPage,
  totalPages,
  loadData,
  nextPage,
  prevPage
} = useApiData<NobelPrizeTable>({ limit: 20 })

const limit = 20

const loadPrizes = async () => {
  await loadData(async (offset, limit) => {
    const result = await nobelApiService.getNobelPrizes(offset, limit)
    return {
      data: result.prizes,
      total: result.total
    }
  })
}

const loadNextPage = async () => {
  if (nextPage()) {
    await loadPrizes()
  }
}

const loadPrevPage = async () => {
  if (prevPage()) {
    await loadPrizes()
  }
}

const refreshData = () => {
  loadPrizes()
}

onMounted(() => {
  loadPrizes()
})
</script>

<style scoped>
.prizes-view {
  padding: 1rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.header h1 {
  margin: 0;
  color: var(--primary-color);
}

.stats {
  color: var(--secondary-color);
  font-weight: bold;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  gap: 1rem;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.page-info {
  font-weight: bold;
  min-width: 120px;
  text-align: center;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 3rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-color);
  border-left: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  text-align: center;
  padding: 2rem;
  color: var(--error-color);
}

.error-state .btn {
  margin-top: 1rem;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: var(--border-color);
  font-style: italic;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.9rem;
  transition: all 0.2s;
  min-width: 80px;
}

.btn:disabled {
  opacity: 0.5;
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
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .pagination-controls {
    justify-content: center;
  }
}
</style>