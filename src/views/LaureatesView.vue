<template>
  <div>
    <h1>Лауреаты Нобелевских премий</h1>
    <DataTable :columns="columns" :data="laureatesData" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DataTable from '../components/DataTable.vue'
import type { TableColumn, Laureate } from '../types'

const columns: TableColumn[] = [
  { key: 'name', label: 'Имя/Название', sortable: true },
  { key: 'birthDate', label: 'Дата рождения/Основания', sortable: true },
  { key: 'prizeCount', label: 'Число премий', sortable: true }
]

const laureatesData = ref<Laureate[]>([
  { name: 'Мария Склодовская-Кюри', birthDate: '7 ноября 1867', prizeCount: 2 },
  { name: 'Лайнус Полинг', birthDate: '28 февраля 1901', prizeCount: 2 },
  { name: 'Джон Бардин', birthDate: '23 мая 1908', prizeCount: 2 },
  { name: 'Фредерик Сенгер', birthDate: '13 августа 1918', prizeCount: 2 },
  { name: 'Карл Бэрри Шарплесс', birthDate: '28 апреля 1941', prizeCount: 2 },
  { name: 'Управление Верховного комиссара ООН по делам беженцев (UNHCR)', birthDate: '1950', prizeCount: 2 },
  { name: 'Международный Комитет Красного Креста (ICRC)', birthDate: '17 февраля 1863', prizeCount: 3 }
])
</script>