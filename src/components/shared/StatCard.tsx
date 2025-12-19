import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'income' | 'expense';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  variant = 'default',
  className,
}) => {
  const variantStyles = {
    default: '',
    income: 'border-l-4 border-l-income',
    expense: 'border-l-4 border-l-expense',
  };

  return (
    <Card className={cn(variantStyles[variant], className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className={cn(
              'text-2xl font-semibold mt-1',
              variant === 'income' && 'text-income',
              variant === 'expense' && 'text-expense'
            )}>
              {value}
            </p>
            {trend && (
              <p className={cn(
                'text-xs mt-1',
                trend.isPositive ? 'text-income' : 'text-expense'
              )}>
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}% vs poprzedni miesiąc
              </p>
            )}
          </div>
          {Icon && (
            <div className={cn(
              'flex h-10 w-10 items-center justify-center rounded-lg',
              variant === 'income' && 'bg-income/10 text-income',
              variant === 'expense' && 'bg-expense/10 text-expense',
              variant === 'default' && 'bg-primary/10 text-primary'
            )}>
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
