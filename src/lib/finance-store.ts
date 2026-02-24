import { Transaction, Category, FinanceStore, Direction } from '@/types/finance';

const STORAGE_KEY = 'finance_classifier_data';

const defaultCategories: Category[] = [
  { id: '1', name: 'Salary', type: 'income', color: 'hsl(142, 70%, 45%)' },
  { id: '2', name: 'Freelance', type: 'income', color: 'hsl(160, 60%, 45%)' },
  { id: '3', name: 'Investment', type: 'income', color: 'hsl(180, 50%, 45%)' },
  { id: '4', name: 'Other Income', type: 'income', color: 'hsl(200, 60%, 50%)' },
  { id: '5', name: 'Food & Dining', type: 'expense', color: 'hsl(0, 72%, 51%)' },
  { id: '6', name: 'Transportation', type: 'expense', color: 'hsl(20, 70%, 50%)' },
  { id: '7', name: 'Utilities', type: 'expense', color: 'hsl(40, 65%, 50%)' },
  { id: '8', name: 'Entertainment', type: 'expense', color: 'hsl(280, 65%, 55%)' },
  { id: '9', name: 'Shopping', type: 'expense', color: 'hsl(320, 60%, 50%)' },
  { id: '10', name: 'Healthcare', type: 'expense', color: 'hsl(350, 60%, 50%)' },
  { id: '11', name: 'Other Expense', type: 'expense', color: 'hsl(220, 50%, 50%)' },
];

export function loadStore(): FinanceStore {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to load store:', e);
  }
  return { transactions: [], categories: defaultCategories };
}

export function saveStore(store: FinanceStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    console.error('Failed to save store:', e);
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function normalizeDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    // Try different formats
    const parts = dateStr.split(/[./-]/);
    if (parts.length === 3) {
      // Try MM/DD/YYYY or DD/MM/YYYY
      const [a, b, c] = parts.map(Number);
      if (c > 1000) {
        // Likely MM/DD/YYYY or DD/MM/YYYY with year at end
        const tryDate = new Date(c, a - 1, b);
        if (!isNaN(tryDate.getTime())) {
          return tryDate.toISOString().split('T')[0];
        }
      }
    }
    return new Date().toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
}

export function parseCSV(csvText: string): { date: string; description: string; amount: number }[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const header = lines[0].toLowerCase();
  const hasHeader = header.includes('date') || header.includes('description') || header.includes('amount');
  
  const dataLines = hasHeader ? lines.slice(1) : lines;
  
  return dataLines.map(line => {
    const parts = line.split(',').map(p => p.trim().replace(/^["']|["']$/g, ''));
    return {
      date: parts[0] || '',
      description: parts[1] || '',
      amount: parseFloat(parts[2]) || 0,
    };
  }).filter(t => t.date && t.description && t.amount !== 0);
}

export function importTransactions(
  rawData: { date: string; description: string; amount: number }[],
  source: string = 'CSV Import'
): Transaction[] {
  return rawData.map(row => ({
    id: generateId(),
    date: normalizeDate(row.date),
    description: row.description,
    amount: Math.abs(row.amount),
    direction: row.amount >= 0 ? 'income' : 'expense' as Direction,
    category: '',
    source,
    notes: '',
  }));
}

export function exportToCSV(transactions: Transaction[]): string {
  const header = 'id,date,description,amount,direction,category,source,notes';
  const rows = transactions.map(t => {
    const signedAmount = t.direction === 'expense' ? -t.amount : t.amount;
    return `${t.id},${t.date},"${t.description.replace(/"/g, '""')}",${signedAmount},${t.direction},"${t.category}","${t.source}","${t.notes.replace(/"/g, '""')}"`;
  });
  return [header, ...rows].join('\n');
}

export function exportTransactionsJSON(transactions: Transaction[]): string {
  return JSON.stringify(transactions, null, 2);
}

export function parseTransactionsJSON(jsonText: string): Transaction[] {
  const raw = JSON.parse(jsonText);
  if (!Array.isArray(raw)) return [];
  return raw
    .map((t) => {
      const id = t.id || generateId();
      const date = normalizeDate(t.date);
      const description = String(t.description || '');
      const amount = Math.abs(Number(t.amount || 0));
      const direction: Direction = (t.direction === 'income' ? 'income' : 'expense');
      const category = String(t.category || '');
      const source = String(t.source || 'Backup Restore');
      const notes = String(t.notes || '');
      return { id, date, description, amount, direction, category, source, notes } as Transaction;
    })
    .filter((t) => t.date && t.description && t.amount > 0);
}

export function calculateTotals(transactions: Transaction[], dateRange?: { start: string; end: string }) {
  let filtered = transactions;
  
  if (dateRange) {
    filtered = transactions.filter(t => {
      return t.date >= dateRange.start && t.date <= dateRange.end;
    });
  }
  
  const income = filtered
    .filter(t => t.direction === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const expense = filtered
    .filter(t => t.direction === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
    
  return {
    income,
    expense,
    net: income - expense,
    count: filtered.length,
  };
}

export function getExpensesByCategory(transactions: Transaction[], categories: Category[]) {
  const expenses = transactions.filter(t => t.direction === 'expense' && t.category);
  const grouped: Record<string, number> = {};
  
  expenses.forEach(t => {
    grouped[t.category] = (grouped[t.category] || 0) + t.amount;
  });
  
  return Object.entries(grouped).map(([name, value]) => {
    const cat = categories.find(c => c.name === name);
    return {
      name,
      value,
      color: cat?.color || 'hsl(220, 50%, 50%)',
    };
  }).sort((a, b) => b.value - a.value);
}

export function getCashflowOverTime(transactions: Transaction[]) {
  const grouped: Record<string, { income: number; expense: number }> = {};
  
  transactions.forEach(t => {
    const month = t.date.substring(0, 7); // YYYY-MM
    if (!grouped[month]) {
      grouped[month] = { income: 0, expense: 0 };
    }
    if (t.direction === 'income') {
      grouped[month].income += t.amount;
    } else {
      grouped[month].expense += t.amount;
    }
  });
  
  return Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      income: data.income,
      expense: data.expense,
      net: data.income - data.expense,
    }));
}
