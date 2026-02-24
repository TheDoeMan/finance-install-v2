export type Direction = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number; // Always positive
  direction: Direction;
  category: string;
  source: string;
  notes: string;
}

export interface Category {
  id: string;
  name: string;
  type: Direction;
  color?: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface FinanceStore {
  transactions: Transaction[];
  categories: Category[];
}
