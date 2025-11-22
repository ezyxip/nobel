export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
}

export interface TableData {
  [key: string]: any;
}

export interface NobelPrize {
  category: string;
  awardDate: string;
  grantAmount: string;
}

export interface Laureate {
  name: string;
  birthDate: string;
  prizeCount: number;
}