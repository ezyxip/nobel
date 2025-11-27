<template>
  <div class="prizes-view">
    <div class="header">
      <h1>Нобелевские премии</h1>
      <div class="stats" v-if="!loading && totalCount > 0">
        Страница {{ currentPage }} из {{ totalPages }}
      </div>
    </div>

    <!-- Фильтры -->
    <div class="filters">
      <select v-model="selectedCategory" class="filter-select">
        <option v-for="cat in categories" :key="cat.value" :value="cat.value">
          {{ cat.label }}
        </option>
      </select>

      <input
        v-model="selectedYear"
        type="text"
        placeholder="Год (например 2023)"
        class="filter-input"
        @keyup.enter="applyYearFilter"
      />

      <button
        v-if="selectedCategory !== 'all' || selectedYear !== ''"
        @click="resetFilters"
        class="btn btn-secondary btn-sm"
      >
        Сбросить
      </button>
    </div>

    <div class="controls">
      <div class="pagination-controls">
        <button @click="loadPrevPage" :disabled="!hasPrevPage || loading" class="btn btn-secondary">
          ← Назад
        </button>

        <span class="page-info">
          {{ currentOffset + 1 }}-{{ Math.min(currentOffset + limit, totalCount) }} из {{ totalCount }}
        </span>

        <button @click="loadNextPage" :disabled="!hasNextPage || loading" class="btn btn-secondary">
          Вперед →
        </button>
      </div>

      <button @click="refreshData" :disabled="loading" class="btn btn-primary">
        {{ loading ? 'Загрузка' : 'Обновить' }}
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <span>Загрузка данных...</span>
    </div>

    <div v-else-if="error" class="error-state">
      <div>Ошибка: {{ error }}</div>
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
import { ref, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DataTable from '../components/DataTable.vue';
import { useApiData } from '../composables/useApiData';
import { nobelApiService } from '../services/nobelApi';
import type { TableColumn, NobelPrizeTable } from '../types';

const route = useRoute();
const router = useRouter();

const columns: TableColumn[] = [
  { key: 'category', label: 'Категория', sortable: true },
  { key: 'awardYear', label: 'Год', sortable: true },
  { key: 'prizeAmount', label: 'Премия', sortable: true },
  { key: 'laureateCount', label: 'Лауреаты', sortable: true },
];

const limit = 20;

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
  prevPage,
  reset,
} = useApiData<NobelPrizeTable>({ limit });

const categories = [
  { value: 'all', label: 'Все категории' },
  { value: 'Физика', label: 'Физика' },
  { value: 'Химия', label: 'Химия' },
  { value: 'Медицина', label: 'Медицина' },
  { value: 'Литература', label: 'Литература' },
  { value: 'Мир', label: 'Мир' },
  { value: 'Экономика', label: 'Экономика' },
];

const selectedCategory = ref<string>('all');
const selectedYear = ref<string>('');

const loadPrizes = async () => {
  await loadData(async (offset, limit) => {
    const result = await nobelApiService.getNobelPrizes(
      offset,
      limit,
      selectedCategory.value === 'all' ? undefined : selectedCategory.value,
      selectedYear.value === '' ? undefined : selectedYear.value
    );
    return { data: result.prizes, total: result.total };
  });
};

const applyYearFilter = () => {
  const trimmed = selectedYear.value.trim();
  selectedYear.value = /^\d{4}$/.test(trimmed) ? trimmed : '';
};

const resetFilters = () => {
  selectedCategory.value = 'all';
  selectedYear.value = '';
};

const updateUrl = () => {
  router.replace({
    params: {
      category: selectedCategory.value === 'all' ? 'all' : selectedCategory.value,
      year: selectedYear.value === '' ? '' : selectedYear.value,
    },
  });
};

// Пагинация
const loadNextPage = async () => { if (nextPage()) await loadPrizes(); };
const loadPrevPage = async () => { if (prevPage()) await loadPrizes(); };
const refreshData = () => loadPrizes();

// Синхронизация фильтров с URL
watch([selectedCategory, selectedYear], () => {
  reset();
  updateUrl();
  loadPrizes();
});

onMounted(() => {
  const cat = route.params.category as string;
  const yr = route.params.year as string;

  const validCat = categories.find(c => c.value === cat);
  selectedCategory.value = validCat ? cat : 'all';
  selectedYear.value = /^\d{4}$/.test(yr) ? yr : '';

  loadPrizes();
});
</script>

<style scoped>
.prizes-view { padding: 1rem; }

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}
.header h1 { margin: 0; color: var(--primary-color); }
.stats { color: var(--secondary-color); font-weight: bold; }

.filters {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 1.5rem;
}
.filter-select, .filter-input {
  padding: 0.5rem 0.8rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-family: inherit;
  font-size: 0.9rem;
}
.filter-input { width: 140px; }

.controls { display: flex; justify-content: space-between; margin-bottom: 1.5rem; gap: 1rem; }
.pagination-controls { display: flex; align-items: center; gap: 1rem; }
.page-info { font-weight: bold; min-width: 120px; text-align: center; }

.loading-state { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 3rem; }
.spinner {
  width: 40px; height: 40px;
  border: 4px solid var(--border-color);
  border-left: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.error-state { text-align: center; padding: 2rem; color: var(--error-color); }
.empty-state { text-align: center; padding: 3rem; color: var(--border-color); font-style: italic; }

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.9rem;
  transition: all 0.2s;
}
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-primary { background: var(--primary-color); color: var(--on-primary-color); }
.btn-secondary { background: var(--secondary-color); color: var(--on-secondary-color); }
.btn-sm { padding: 0.4rem 0.8rem; font-size: 0.85rem; }
.btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 2px 8px rgba(0,0,0,0.15); }

@media (max-width: 768px) {
  .header { flex-direction: column; align-items: flex-start; }
  .controls { flex-direction: column; align-items: stretch; }
  .pagination-controls { justify-content: center; }
}
</style>