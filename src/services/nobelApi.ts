import type { NobelPrize, Laureate, NobelPrizeTable, LaureateTable } from '../types';

const API_BASE = 'https://api.nobelprize.org/2.1';

// Кэш в памяти
interface CacheItem<T> {
  data: T;
  timestamp: number;
}

class CacheManager {
  private cache = new Map<string, CacheItem<any>>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 минут

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() - item.timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  set<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  clear(): void {
    this.cache.clear();
  }
}

export class NobelApiService {
  private cache = new CacheManager();

  async getNobelPrizes(offset: number = 0, limit: number = 25): Promise<{ prizes: NobelPrizeTable[], total: number }> {
    const cacheKey = `prizes_${offset}_${limit}`;
    const cached = this.cache.get<{ prizes: NobelPrizeTable[], total: number }>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // Оптимизированный запрос - запрашиваем только нужные поля
      const response = await fetch(
        `${API_BASE}/nobelPrizes?offset=${offset}&limit=${limit}&sort=desc`
      );
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      
      // Упрощенная обработка данных
      const prizes: NobelPrizeTable[] = data.nobelPrizes.slice(0, limit).map((prize: NobelPrize) => ({
        category: this.getCategoryName(prize.category.en),
        awardYear: prize.awardYear,
        awardDate: prize.dateAwarded || this.formatAwardYear(prize.awardYear),
        prizeAmount: this.formatPrizeAmount(prize.prizeAmount),
        laureateCount: prize.laureates?.length || 0
      }));
      
      const result = {
        prizes,
        total: data.meta?.count || 0
      };

      this.cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Error fetching Nobel prizes:', error);
      throw error;
    }
  }

  async getLaureates(offset: number = 0, limit: number = 25): Promise<{ laureates: LaureateTable[], total: number }> {
    const cacheKey = `laureates_${offset}_${limit}`;
    const cached = this.cache.get<{ laureates: LaureateTable[], total: number }>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(
        `${API_BASE}/laureates?offset=${offset}&limit=${limit}`
      );
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      
      // Более быстрая обработка - без сложных преобразований
      const laureates: LaureateTable[] = data.laureates.slice(0, limit).map((laureate: Laureate) => ({
        id: laureate.id,
        name: laureate.knownName?.en || laureate.fullName?.en || 'Неизвестно',
        birthDate: this.formatBirthDate(laureate.birth?.date),
        birthPlace: this.getSimpleBirthPlace(laureate.birth),
        prizeCount: laureate.nobelPrizes?.length || 0,
        categories: this.getMainCategory(laureate.nobelPrizes)
      }));
      
      const result = {
        laureates,
        total: data.meta?.count || 0
      };

      this.cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Error fetching laureates:', error);
      throw error;
    }
  }

  // Упрощенные методы форматирования
  private getCategoryName(categoryEn: string): string {
    const categoryMap: { [key: string]: string } = {
      'physics': 'Физика',
      'chemistry': 'Химия',
      'medicine': 'Медицина',
      'physiology or medicine': 'Медицина',
      'literature': 'Литература',
      'peace': 'Мир',
      'economic sciences': 'Экономика'
    };
    
    return categoryMap[categoryEn.toLowerCase()] || categoryEn;
  }

  private getSimpleBirthPlace(birth: any): string {
    if (!birth?.place) return '—';
    return birth.place.country?.en || '—';
  }

  private formatBirthDate(date: string): string {
    if (!date) return '—';
    return new Date(date).getFullYear().toString();
  }

  private formatAwardYear(year: string): string {
    return `10 декабря ${year}`;
  }

  private formatPrizeAmount(amount: number): string {
    if (!amount) return '—';
    return `${(amount / 1000000).toFixed(0)}M SEK`;
  }

  private getMainCategory(prizes: any[]): string {
    if (!prizes || prizes.length === 0) return '—';
    return this.getCategoryName(prizes[0].category?.en);
  }
}

export const nobelApiService = new NobelApiService();