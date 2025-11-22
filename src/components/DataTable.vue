<template>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th 
            v-for="column in columns" 
            :key="column.key"
            @click="() => column.sortable && sortTable(column.key)"
            :class="{ 'sortable': column.sortable }"
          >
            {{ column.label }}
            <span v-if="sortColumn === column.key" class="sort-indicator">
              {{ sortDirection === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in sortedData" :key="index">
          <td v-for="column in columns" :key="column.key">
            {{ row[column.key] }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TableColumn, TableData } from '../types'

interface Props {
  columns: TableColumn[]
  data: TableData[]
}

const props = defineProps<Props>()

const sortColumn = ref<string>('')
const sortDirection = ref<'asc' | 'desc'>('asc')

const sortedData = computed(() => {
  if (!sortColumn.value) return props.data

  return [...props.data].sort((a, b) => {
    const aVal = a[sortColumn.value]
    const bVal = b[sortColumn.value]
    
    if (sortDirection.value === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0
    }
  })
})

const sortTable = (columnKey: string) => {
  if (sortColumn.value === columnKey) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortColumn.value = columnKey
    sortDirection.value = 'asc'
  }
}
</script>

<style scoped>
.table-container {
  padding: 1rem;
}

table {
  width: 100%;
  border-collapse: collapse;
  background-color: var(--background-color);
  color: var(--on-background-color);
  font-family: var(--font-family);
  font-size: var(--font-base-size);
  box-shadow: var(--shadow-box);
}

th, td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

th {
  background-color: var(--primary-color);
  color: var(--on-primary-color);
  font-weight: bold;
  cursor: default;
}

th.sortable {
  cursor: pointer;
}

th.sortable:hover {
  background-color: color-mix(in srgb, var(--primary-color) 80%, white);
}

.sort-indicator {
  margin-left: 4px;
  font-weight: bold;
}

td {
  background-color: var(--background-color);
}

tr:hover td {
  background-color: var(--secondary-color);
  transition: background-color var(--transition-speed);
}

thead {
  border-bottom: 2px solid var(--secondary-color);
}
</style>