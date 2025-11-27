import type { Laureate, NobelPrizeTable, LaureateTable } from '../types';

const API_BASE = 'https://api.nobelprize.org/2.1';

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
    this.cache.set(key, { data, timestamp: Date.now() });
  }
}

export class NobelApiService {
  private cache = new CacheManager();

  // Маппинг код ↔ русское название
  private readonly CATEGORY_MAP = {
    phy: 'Физика',
    che: 'Химия',
    med: 'Медицина',
    lit: 'Литература',
    pea: 'Мир',
    eco: 'Экономика',
  } as const;

  private readonly REVERSE_CATEGORY_MAP = {
    Физика: 'phy',
    Химия: 'che',
    Медицина: 'med',
    Литература: 'lit',
    Мир: 'pea',
    Экономика: 'eco',
  } as const;

  // Преобразование кода в русское название
  private getCategoryName(code: string): string {
    const key = code.toLowerCase().slice(0, 3) as keyof typeof this.CATEGORY_MAP;
    return this.CATEGORY_MAP[key] || code;
  }

  // Преобразование русского названия в код (для запроса к API)
  private getCategoryCode(name: string): string | undefined {
    return this.REVERSE_CATEGORY_MAP[name as keyof typeof this.REVERSE_CATEGORY_MAP];
  }

  async getNobelPrizes(
    offset = 0,
    limit = 25,
    category?: string, // русское название или 'all'
    year?: string
  ): Promise<{ prizes: NobelPrizeTable[]; total: number }> {
    const cacheKey = `prizes_${offset}_${limit}_${category || 'all'}_${year || 'all'}`;
    const cached = this.cache.get<{ prizes: NobelPrizeTable[]; total: number }>(cacheKey);
    if (cached) return cached;

    try {
      let url = `${API_BASE}/nobelPrizes?offset=${offset}&limit=${limit}&sort=awardYear desc`;

      if (category && category !== 'all') {
        const code = this.getCategoryCode(category);
        if (code) url += `&nobelPrizeCategory=${code}`;
      }

      if (year && year !== 'all' && /^\d{4}$/.test(year)) {
        url += `&nobelPrizeYear=${year}`;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const json = await response.json();

      const prizes: NobelPrizeTable[] = (json.nobelPrizes || []).map((p: any) => ({
        category: this.getCategoryName(p.category.en),
        awardYear: p.awardYear,
        awardDate: p.dateAwarded || `10 декабря ${p.awardYear}`,
        prizeAmount: this.formatPrizeAmount(p.prizeAmount),
        laureateCount: p.laureates?.length || 0,
      }));

      const result = {
        prizes,
        total: json.meta?.count ?? prizes.length,
      };

      this.cache.set(cacheKey, result);
      return result;
    } catch (err) {
      console.error('Error fetching Nobel prizes:', err);
      throw err;
    }
  }

  async getLaureates(offset = 0, limit = 25): Promise<{ laureates: LaureateTable[]; total: number }> {
    const cacheKey = `laureates_${offset}_${limit}`;
    const cached = this.cache.get<{ laureates: LaureateTable[]; total: number }>(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(`${API_BASE}/laureates?offset=${offset}&limit=${limit}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();

      const laureates: LaureateTable[] = json.laureates.map((l: Laureate) => ({
        id: l.id,
        name: l.knownName?.ru || l.knownName?.en || l.fullName?.en || 'Неизвестно',
        birthDate: l.birth?.date ? new Date(l.birth.date).getFullYear().toString() : '—',
        birthPlace: l.birth?.place?.country?.en || l.birth?.place?.country?.en || '—',
        prizeCount: l.nobelPrizes.length,
        categories: l.nobelPrizes.map(p => this.getCategoryName(p.category.en)).join(', '),
      }));

      const result = { laureates, total: json.meta?.count ?? laureates.length };
      this.cache.set(cacheKey, result);
      return result;
    } catch (err) {
      console.error('Error fetching laureates:', err);
      throw err;
    }
  }

  private formatPrizeAmount(amount: number): string {
    return amount ? `${(amount / 1_000_000).toFixed(0)}M SEK` : '—';
  }
}

export const nobelApiService = new NobelApiService();