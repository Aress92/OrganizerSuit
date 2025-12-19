import React from 'react';
import { cn } from '@/lib/utils';

interface FilterBarProps {
  children: React.ReactNode;
  className?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({ children, className }) => {
  return (
    <div className={cn(
      'flex flex-wrap items-center gap-3 p-4 rounded-lg bg-card border border-border mb-4',
      className
    )}>
      {children}
    </div>
  );
};
