import type { NobelPrize, Laureate, NobelPrizeTable, LaureateTable } from '../types';

const API_BASE = 'https://api.nobelprize.org/2.1';

export class NobelApiService {
  // Получение списка премий с пагинацией
  async getNobelPrizes(offset: number = 0, limit: number = 25): Promise<{ prizes: NobelPrizeTable[], total: number }> {
    try {
      const response = await fetch(
        `${API_BASE}/nobelPrizes?offset=${offset}&limit=${limit}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      const prizes: NobelPrizeTable[] = data.nobelPrizes.map((prize: NobelPrize) => ({
        category: this.getCategoryName(prize.category.en),
        awardYear: prize.awardYear,
        awardDate: prize.dateAwarded || 'Не указана',
        prizeAmount: `${prize.prizeAmount.toLocaleString()} SEK`,
        laureateCount: prize.laureates ? prize.laureates.length : 0
      }));
      
      return {
        prizes,
        total: data.meta?.count || prizes.length
      };
    } catch (error) {
      console.error('Error fetching Nobel prizes:', error);
      throw error;
    }
  }

  // Получение списка лауреатов с пагинацией
  async getLaureates(offset: number = 0, limit: number = 25): Promise<{ laureates: LaureateTable[], total: number }> {
    try {
      const response = await fetch(
        `${API_BASE}/laureates?offset=${offset}&limit=${limit}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      const laureates: LaureateTable[] = data.laureates.map((laureate: Laureate) => ({
        id: laureate.id,
        name: laureate.knownName?.en || laureate.fullName?.en || 'Неизвестно',
        birthDate: laureate.birth?.date || 'Не указана',
        birthPlace: this.getBirthPlace(laureate.birth),
        prizeCount: laureate.nobelPrizes?.length || 0,
        categories: this.getUniqueCategories(laureate.nobelPrizes)
      }));
      
      return {
        laureates,
        total: data.meta?.count || laureates.length
      };
    } catch (error) {
      console.error('Error fetching laureates:', error);
      throw error;
    }
  }

  private getCategoryName(categoryEn: string): string {
    const categoryMap: { [key: string]: string } = {
      'physics': 'Физика',
      'chemistry': 'Химия',
      'medicine': 'Физиология или медицина',
      'literature': 'Литература',
      'peace': 'Премия мира',
      'economic sciences': 'Экономика'
    };
    
    return categoryMap[categoryEn.toLowerCase()] || categoryEn;
  }

  private getBirthPlace(birth: any): string {
    if (!birth?.place) return 'Не указано';
    
    const city = birth.place.city?.en;
    const country = birth.place.country?.en;
    
    return [city, country].filter(Boolean).join(', ');
  }

  private getUniqueCategories(prizes: any[]): string {
    if (!prizes) return '';
    
    const categories = prizes.map(prize => this.getCategoryName(prize.category?.en));
    return [...new Set(categories)].join(', ');
  }
}

export const nobelApiService = new NobelApiService();