export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
}

export interface TableData {
  [key: string]: any;
}

// Типы для API Нобелевской премии
export interface NobelPrize {
  awardYear: string;
  category: {
    en: string;
    ru?: string;
  };
  dateAwarded: string;
  prizeAmount: number;
  prizeAmountAdjusted: number;
  laureates?: LaureatePrize[];
}

export interface Laureate {
  id: string;
  knownName: {
    en: string;
    ru?: string;
  };
  fullName: {
    en: string;
    ru?: string;
  };
  birth: {
    date: string;
    place: {
      city: {
        en: string;
      };
      country: {
        en: string;
      };
    };
  };
  nobelPrizes: NobelPrize[];
}

export interface LaureatePrize {
  id: string;
  knownName: {
    en: string;
  };
  fullName: {
    en: string;
  };
  portion: string;
  motivation: {
    en: string;
  };
}

// Типы для таблиц
export interface NobelPrizeTable {
  category: string;
  awardYear: string;
  awardDate: string;
  prizeAmount: string;
  laureateCount: number;
}

export interface LaureateTable {
  id: string;
  name: string;
  birthDate: string;
  birthPlace: string;
  prizeCount: number;
  categories: string;
}