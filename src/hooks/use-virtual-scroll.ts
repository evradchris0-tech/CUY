import { useState, useEffect, useMemo, useRef } from 'react';

interface UseVirtualScrollOptions {
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

interface VirtualScrollResult {
  startIndex: number;
  endIndex: number;
  visibleItems: any[];
  totalHeight: number;
  offsetY: number;
  scrollElementRef: React.RefObject<HTMLDivElement>;
}

export function useVirtualScroll<T>(
  items: T[],
  options: UseVirtualScrollOptions
): VirtualScrollResult {
  const { itemHeight, containerHeight, overscan = 5 } = options;
  const [scrollTop, setScrollTop] = useState(0);
  const scrollElementRef = useRef<HTMLDivElement>(null);

  const { startIndex, endIndex, visibleItems, totalHeight, offsetY } = useMemo(() => {
    const itemCount = items.length;
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    
    const start = Math.floor(scrollTop / itemHeight);
    const end = Math.min(start + visibleCount + overscan, itemCount);
    const startWithOverscan = Math.max(0, start - overscan);
    
    const visible = items.slice(startWithOverscan, end);
    const total = itemCount * itemHeight;
    const offset = startWithOverscan * itemHeight;
    
    return {
      startIndex: startWithOverscan,
      endIndex: end,
      visibleItems: visible,
      totalHeight: total,
      offsetY: offset
    };
  }, [items, scrollTop, itemHeight, containerHeight, overscan]);

  useEffect(() => {
    const scrollElement = scrollElementRef.current;
    if (!scrollElement) return;

    const handleScroll = () => {
      setScrollTop(scrollElement.scrollTop);
    };

    scrollElement.addEventListener('scroll', handleScroll, { passive: true });
    return () => scrollElement.removeEventListener('scroll', handleScroll);
  }, []);

  return {
    startIndex,
    endIndex,
    visibleItems,
    totalHeight,
    offsetY,
    scrollElementRef
  };
}

// Hook pour le virtual scrolling avec recherche
export function useVirtualScrollWithSearch<T>(
  allItems: T[],
  searchQuery: string,
  searchFields: (keyof T)[],
  options: UseVirtualScrollOptions
): VirtualScrollResult & { filteredItems: T[] } {
  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return allItems;
    
    return allItems.filter(item => 
      searchFields.some(field => {
        const value = item[field];
        if (typeof value === 'string') {
          return value.toLowerCase().includes(searchQuery.toLowerCase());
        }
        if (typeof value === 'number') {
          return value.toString().includes(searchQuery);
        }
        return false;
      })
    );
  }, [allItems, searchQuery, searchFields]);

  const virtualScrollResult = useVirtualScroll(filteredItems, options);

  return {
    ...virtualScrollResult,
    filteredItems
  };
}