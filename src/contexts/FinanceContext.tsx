import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, Category, Direction } from '@/types/finance';
import { loadStore, saveStore, generateId } from '@/lib/finance-store';

interface FinanceContextType {
  transactions: Transaction[];
  categories: Category[];
  addTransactions: (transactions: Transaction[]) => void;
  replaceTransactions: (transactions: Transaction[]) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  updateTransactions: (ids: string[], updates: Partial<Transaction>) => void;
  deleteTransactions: (ids: string[]) => void;
  addCategory: (name: string, type: Direction) => void;
  deleteCategory: (id: string) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const defaultApiBase = import.meta.env.DEV ? 'http://localhost:3001' : '';
const configuredApiBase = String(import.meta.env.VITE_API_URL ?? '').trim();
const apiBase = (configuredApiBase || defaultApiBase).replace(/\/$/, '');
const shouldUseRemoteStore = import.meta.env.DEV || configuredApiBase.length > 0;
const storeUrl = `${apiBase}/store`;

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    (async () => {
      const store = loadStore();
      setTransactions(store.transactions);
      setCategories(store.categories);
      if (!shouldUseRemoteStore) return;
      try {
        const res = await fetch(storeUrl);
        if (!res.ok) return;
        const remote = await res.json();
        setTransactions(remote.transactions || []);
        setCategories(remote.categories || []);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    saveStore({ transactions, categories });
    if (!shouldUseRemoteStore) return;
    (async () => {
      try {
        const res = await fetch(storeUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transactions, categories }),
        });
        if (!res.ok) return;
      } catch (e) {
        // ignore if server not running
      }
    })();
  }, [transactions, categories]);

  const addTransactions = (newTransactions: Transaction[]) => {
    setTransactions(prev => [...prev, ...newTransactions]);
  };

  const replaceTransactions = (newTransactions: Transaction[]) => {
    setTransactions([...newTransactions]);
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions(prev =>
      prev.map(t => (t.id === id ? { ...t, ...updates } : t))
    );
  };

  const updateTransactions = (ids: string[], updates: Partial<Transaction>) => {
    setTransactions(prev =>
      prev.map(t => (ids.includes(t.id) ? { ...t, ...updates } : t))
    );
  };

  const deleteTransactions = (ids: string[]) => {
    setTransactions(prev => prev.filter(t => !ids.includes(t.id)));
  };

  const addCategory = (name: string, type: Direction) => {
    const colors = type === 'income' 
      ? ['hsl(142, 70%, 45%)', 'hsl(160, 60%, 45%)', 'hsl(180, 50%, 45%)', 'hsl(200, 60%, 50%)']
      : ['hsl(0, 72%, 51%)', 'hsl(20, 70%, 50%)', 'hsl(40, 65%, 50%)', 'hsl(280, 65%, 55%)'];
    
    const newCategory: Category = {
      id: generateId(),
      name,
      type,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
    setCategories(prev => [...prev, newCategory]);
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        categories,
        addTransactions,
        replaceTransactions,
        updateTransaction,
        updateTransactions,
        deleteTransactions,
        addCategory,
        deleteCategory,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
