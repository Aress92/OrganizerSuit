import { useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

interface UseVirtualListOptions {
  itemCount: number;
  itemHeight?: number;
  overscan?: number;
}

const VIRTUALIZATION_THRESHOLD = 100;

/**
 * Hook for virtualizing long lists.
 * Returns null if the list is small enough to render without virtualization.
 */
export function useVirtualList<T extends HTMLElement = HTMLDivElement>({
  itemCount,
  itemHeight = 48,
  overscan = 10,
}: UseVirtualListOptions) {
  const parentRef = useRef<T>(null);

  const shouldVirtualize = itemCount >= VIRTUALIZATION_THRESHOLD;

  const virtualizer = useVirtualizer({
    count: itemCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemHeight,
    overscan,
    enabled: shouldVirtualize,
  });

  return useMemo(() => {
    if (!shouldVirtualize) {
      return {
        shouldVirtualize: false as const,
        parentRef,
        virtualItems: null,
        totalSize: 0,
      };
    }

    return {
      shouldVirtualize: true as const,
      parentRef,
      virtualItems: virtualizer.getVirtualItems(),
      totalSize: virtualizer.getTotalSize(),
    };
  }, [shouldVirtualize, virtualizer]);
}

/**
 * Helper component for showing virtual row count info
 */
export function VirtualListInfo({
  total,
  visible,
  threshold = VIRTUALIZATION_THRESHOLD
}: {
  total: number;
  visible: number;
  threshold?: number;
}) {
  if (total < threshold) return null;

  return (
    <div className="text-xs text-muted-foreground px-4 py-2 border-t">
      Wyświetlanie {visible} z {total} wierszy (wirtualizacja włączona)
    </div>
  );
}
