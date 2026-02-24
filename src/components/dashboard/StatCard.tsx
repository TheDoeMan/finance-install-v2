import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  variant?: 'default' | 'income' | 'expense';
  className?: string;
}

export function StatCard({ title, value, subtitle, icon, variant = 'default', className }: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-card p-6 transition-all duration-300 hover:shadow-lg animate-fade-in',
        variant === 'income' && 'border-income/20 hover:border-income/40',
        variant === 'expense' && 'border-expense/20 hover:border-expense/40',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p
            className={cn(
              'text-3xl font-display font-bold tracking-tight',
              variant === 'income' && 'text-income',
              variant === 'expense' && 'text-expense'
            )}
          >
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            'rounded-lg p-3',
            variant === 'default' && 'bg-primary/10 text-primary',
            variant === 'income' && 'bg-income-muted text-income',
            variant === 'expense' && 'bg-expense-muted text-expense'
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
