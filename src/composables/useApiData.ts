import { ref, computed } from 'vue';

interface ApiDataOptions {
  limit?: number;
  cacheKey?: string;
}

export function useApiData<T>(options: ApiDataOptions = {}) {
  const { limit = 25 } = options;
  
  const data = ref<T[]>([]);
  const loading = ref(false);
  const error = ref('');
  const currentOffset = ref(0);
  const totalCount = ref(0);
  
  // Дебаунс для предотвращения множественных запросов
  let loadingTimeout: number;

  const hasNextPage = computed(() => 
    currentOffset.value + limit < totalCount.value
  );

  const hasPrevPage = computed(() => currentOffset.value > 0);

  const currentPage = computed(() => 
    Math.floor(currentOffset.value / limit) + 1
  );

  const totalPages = computed(() => 
    Math.ceil(totalCount.value / limit)
  );

  const loadData = async (fetcher: (offset: number, limit: number) => Promise<{ data: T[], total: number }>) => {
    // Отменяем предыдущий таймаут если есть
    if (loadingTimeout) {
      clearTimeout(loadingTimeout);
    }

    loading.value = true;
    error.value = '';

    // Добавляем небольшую задержку для предотвращения мерцания
    await new Promise(resolve => {
      loadingTimeout = setTimeout(resolve, 100);
    });

    try {
      const result = await fetcher(currentOffset.value, limit);
      data.value = result.data;
      totalCount.value = result.total;
    } catch (err) {
      error.value = 'Ошибка при загрузке данных';
      console.error(err);
    } finally {
      loading.value = false;
    }
  };

  const nextPage = () => {
    if (hasNextPage.value) {
      currentOffset.value += limit;
      return true;
    }
    return false;
  };

  const prevPage = () => {
    if (hasPrevPage.value) {
      currentOffset.value = Math.max(0, currentOffset.value - limit);
      return true;
    }
    return false;
  };

  const goToPage = (page: number) => {
    const newOffset = (page - 1) * limit;
    if (newOffset >= 0 && newOffset < totalCount.value) {
      currentOffset.value = newOffset;
      return true;
    }
    return false;
  };

  const reset = () => {
    data.value = [];
    currentOffset.value = 0;
    totalCount.value = 0;
    error.value = '';
  };

  return {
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
    goToPage,
    reset
  };
}