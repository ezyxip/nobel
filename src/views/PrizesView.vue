<template>
  <div>
    <h1>Премии</h1>
    <DataTable :columns="columns" :data="prizesData" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DataTable from '../components/DataTable.vue'
import type { TableColumn, NobelPrize } from '../types'

const columns: TableColumn[] = [
  { key: 'category', label: 'Категория', sortable: true },
  { key: 'awardDate', label: 'Дата вручения', sortable: true },
  { key: 'grantAmount', label: 'Стоимость гранта', sortable: true }
]

const prizesData = ref<NobelPrize[]>([
  { category: 'Физика', awardDate: '10 декабря', grantAmount: '11 000 000 SEK' },
  { category: 'Химия', awardDate: '10 декабря', grantAmount: '11 000 000 SEK' },
  { category: 'Физиология или медицина', awardDate: '10 декабря', grantAmount: '11 000 000 SEK' },
  { category: 'Литература', awardDate: '10 декабря', grantAmount: '11 000 000 SEK' },
  { category: 'Премия мира', awardDate: '10 декабря', grantAmount: '11 000 000 SEK' },
  { category: 'Экономика (в память об Альфреде Нобеле)', awardDate: '10 декабря', grantAmount: '11 000 000 SEK' }
])
</script>