import React from 'react';
import { useVirtualScroll } from '@/hooks/use-virtual-scroll';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Column<T> {
  key: string;
  header: string;
  width?: string;
  className?: string;
  render: (item: T, index: number) => React.ReactNode;
}

interface VirtualTableProps<T> {
  data: T[];
  columns: Column<T>[];
  height: number;
  rowHeight?: number;
  className?: string;
  emptyMessage?: string;
  overscan?: number;
}

export function VirtualTable<T>({
  data,
  columns,
  height,
  rowHeight = 60,
  className,
  emptyMessage = 'Aucune donnée à afficher',
  overscan = 5
}: VirtualTableProps<T>) {
  const {
    visibleItems,
    totalHeight,
    offsetY,
    scrollElementRef,
    startIndex
  } = useVirtualScroll(data, {
    itemHeight: rowHeight,
    containerHeight: height,
    overscan
  });

  if (data.length === 0) {
    return (
      <div className={cn('border rounded-md', className)}>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={cn(column.width && `w-[${column.width}]`, column.className)}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
        </Table>
        <div 
          className="flex items-center justify-center text-muted-foreground p-8"
          style={{ height: Math.max(200, height - 60) }}
        >
          <p>{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('border rounded-md overflow-hidden', className)}>
      {/* Header fixe */}
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead
                key={column.key}
                className={cn(column.width && `w-[${column.width}]`, column.className)}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
      </Table>
      
      {/* Corps avec virtual scrolling */}
      <div
        ref={scrollElementRef}
        className="overflow-auto"
        style={{ height: height - 60 }} // Soustraire la hauteur du header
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
            <Table>
              <TableBody>
                {visibleItems.map((item, index) => (
                  <TableRow
                    key={startIndex + index}
                    style={{ height: rowHeight }}
                    className="hover:bg-muted/50"
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={cn(column.width && `w-[${column.width}]`, column.className)}
                      >
                        {column.render(item, startIndex + index)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}

// Hook pour faciliter la définition des colonnes
export function useTableColumns<T>() {
  return {
    createColumn: (config: Column<T>): Column<T> => config,
    createColumns: (configs: Column<T>[]): Column<T>[] => configs
  };
}