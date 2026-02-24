import { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, ArrowUpDown } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { StatCard } from '@/components/dashboard/StatCard';
import { CashflowChart } from '@/components/dashboard/CashflowChart';
import { ExpensesPieChart } from '@/components/dashboard/ExpensesPieChart';
import { useFinance } from '@/contexts/FinanceContext';
import { calculateTotals } from '@/lib/finance-store';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';

const Index = () => {
  const { transactions } = useFinance();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const toYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const fromYMD = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  };

  const dateRange = useMemo(() => {
    if (startDate && endDate) {
      return { start: startDate, end: endDate };
    }
    return undefined;
  }, [startDate, endDate]);

  const totals = useMemo(
    () => calculateTotals(transactions, dateRange),
    [transactions, dateRange]
  );

  const filtered = useMemo(() => {
    if (!dateRange) return transactions;
    return transactions.filter(t => t.date >= dateRange.start && t.date <= dateRange.end);
  }, [transactions, dateRange]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Track your income, expenses, and financial health
            </p>
          </div>
          
          {/* Date Range Filter */}
          <div className="flex items-end gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-semibold mb-1">Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-56 justify-start gap-2">
                    <CalendarIcon className="h-4 w-4 opacity-70" />
                    {startDate ? format(fromYMD(startDate), 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0">
                  <Calendar
                    mode="single"
                    selected={startDate ? fromYMD(startDate) : undefined}
                    onSelect={(d) => d && setStartDate(toYMD(d))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold mb-1">End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-56 justify-start gap-2">
                    <CalendarIcon className="h-4 w-4 opacity-70" />
                    {endDate ? format(fromYMD(endDate), 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0">
                  <Calendar
                    mode="single"
                    selected={endDate ? fromYMD(endDate) : undefined}
                    onSelect={(d) => d && setEndDate(toYMD(d))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Income"
            value={formatCurrency(totals.income)}
            subtitle={`${filtered.filter(t => t.direction === 'income').length} transactions`}
            icon={<TrendingUp className="h-5 w-5" />}
            variant="income"
          />
          <StatCard
            title="Total Expenses"
            value={formatCurrency(totals.expense)}
            subtitle={`${filtered.filter(t => t.direction === 'expense').length} transactions`}
            icon={<TrendingDown className="h-5 w-5" />}
            variant="expense"
          />
          <StatCard
            title="Net Profit"
            value={formatCurrency(totals.net)}
            subtitle={totals.net >= 0 ? 'Positive balance' : 'Negative balance'}
            icon={<DollarSign className="h-5 w-5" />}
            variant={totals.net >= 0 ? 'income' : 'expense'}
          />
          <StatCard
            title="Transactions"
            value={totals.count.toLocaleString()}
            subtitle={dateRange ? 'In selected range' : 'All time'}
            icon={<ArrowUpDown className="h-5 w-5" />}
          />
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <CashflowChart dateRange={dateRange} />
          <ExpensesPieChart dateRange={dateRange} />
        </div>

        {/* Empty State */}
        {transactions.length === 0 && (
          <div className="text-center py-12 rounded-xl border border-dashed bg-card">
            <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-display font-semibold text-lg mb-2">No transactions yet</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Upload a CSV file to get started tracking your finances
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Index;
