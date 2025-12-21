import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  variant?: 'skeleton' | 'spinner' | 'table' | 'cards' | 'list';
  count?: number;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  variant = 'skeleton',
  count = 3,
  className = '',
}) => {
  if (variant === 'spinner') {
    return (
      <div className={`flex items-center justify-center py-8 ${className}`} role="status" aria-label="Ładowanie...">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">Ładowanie...</span>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={`space-y-2 p-4 ${className}`} role="status" aria-label="Ładowanie tabeli...">
        {[...Array(count)].map((_, i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-20" />
          </div>
        ))}
        <span className="sr-only">Ładowanie tabeli...</span>
      </div>
    );
  }

  if (variant === 'cards') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`} role="status" aria-label="Ładowanie kart...">
        {[...Array(count)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-lg" />
        ))}
        <span className="sr-only">Ładowanie kart...</span>
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className={`space-y-2 ${className}`} role="status" aria-label="Ładowanie listy...">
        {[...Array(count)].map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
        <span className="sr-only">Ładowanie listy...</span>
      </div>
    );
  }

  // Default skeleton variant
  return (
    <div className={`space-y-3 ${className}`} role="status" aria-label="Ładowanie...">
      {[...Array(count)].map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
      <span className="sr-only">Ładowanie...</span>
    </div>
  );
};

// Inline loading spinner for buttons and small areas
export const InlineLoader: React.FC<{ className?: string }> = ({ className = '' }) => (
  <Loader2 className={`h-4 w-4 animate-spin ${className}`} aria-hidden="true" />
);

// Page-level loading state
export const PageLoading: React.FC = () => (
  <div className="space-y-6" role="status" aria-label="Ładowanie strony...">
    <Skeleton className="h-10 w-48" />
    <Skeleton className="h-6 w-96" />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Skeleton className="h-32" />
      <Skeleton className="h-32" />
      <Skeleton className="h-32" />
    </div>
    <Skeleton className="h-64 w-full" />
    <span className="sr-only">Ładowanie strony...</span>
  </div>
);
