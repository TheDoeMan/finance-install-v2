import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useFinance } from '@/contexts/FinanceContext';
import { getExpensesByCategory } from '@/lib/finance-store';
import type { DateRange } from '@/types/finance';

export function ExpensesPieChart({ dateRange }: { dateRange?: DateRange }) {
  const { transactions, categories } = useFinance();
  const filtered = useMemo(() => {
    if (!dateRange) return transactions;
    return transactions.filter(t => t.date >= dateRange.start && t.date <= dateRange.end);
  }, [transactions, dateRange]);
  const data = useMemo(
    () => getExpensesByCategory(filtered, categories),
    [filtered, categories]
  );

  if (data.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-6 h-80 flex items-center justify-center">
        <p className="text-muted-foreground">No categorized expenses to display</p>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="rounded-xl border bg-card p-6 animate-fade-in">
      <h3 className="font-display font-semibold text-lg mb-4">Expenses by Category</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0,0,0,0.85)',
                border: '1px solid hsl(var(--border))',
                borderRadius: '0.5rem',
                color: '#fff',
              }}
              labelStyle={{ color: '#fff' }}
              itemStyle={{ color: '#fff' }}
              formatter={(value: number) => [
                `${formatCurrency(value)} (${((value / total) * 100).toFixed(1)}%)`,
                'Amount',
              ]}
            />
            <Legend
              formatter={(value) => (
                <span className="text-sm text-foreground">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
