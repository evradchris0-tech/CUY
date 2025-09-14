import React from 'react';
import { useVirtualScroll } from '@/hooks/use-virtual-scroll';
import { cn } from '@/lib/utils';

interface VirtualListProps<T> {
  items: T[];
  itemHeight: number;
  height: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  overscan?: number;
  emptyMessage?: string;
}

export function VirtualList<T>({
  items,
  itemHeight,
  height,
  renderItem,
  className,
  overscan = 5,
  emptyMessage = 'Aucun élément à afficher'
}: VirtualListProps<T>) {
  const {
    visibleItems,
    totalHeight,
    offsetY,
    scrollElementRef,
    startIndex
  } = useVirtualScroll(items, {
    itemHeight,
    containerHeight: height,
    overscan
  });

  if (items.length === 0) {
    return (
      <div 
        className={cn(
          'flex items-center justify-center text-muted-foreground',
          className
        )}
        style={{ height }}
      >
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div
      ref={scrollElementRef}
      className={cn('overflow-auto', className)}
      style={{ height }}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div
          style={{
            transform: `translateY(${offsetY}px)`,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0
          }}
        >
          {visibleItems.map((item, index) => (
            <div
              key={startIndex + index}
              style={{ height: itemHeight }}
              className="flex-shrink-0"
            >
              {renderItem(item, startIndex + index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Composant spécialisé pour les listes avec recherche
interface VirtualSearchListProps<T> extends Omit<VirtualListProps<T>, 'items'> {
  allItems: T[];
  searchQuery: string;
  searchFields: (keyof T)[];
  noResultsMessage?: string;
}

export function VirtualSearchList<T>({
  allItems,
  searchQuery,
  searchFields,
  noResultsMessage = 'Aucun résultat trouvé',
  ...props
}: VirtualSearchListProps<T>) {
  const filteredItems = React.useMemo(() => {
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

  const emptyMessage = searchQuery.trim() 
    ? `${noResultsMessage} pour "${searchQuery}"`
    : props.emptyMessage;

  return (
    <VirtualList
      {...props}
      items={filteredItems}
      emptyMessage={emptyMessage}
    />
  );
}