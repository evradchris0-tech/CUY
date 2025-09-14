
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  trend: string;
  icon: React.ReactNode;
  color?: string;
}

const StatCard = ({ title, value, trend, icon, color = "bg-blue-50 border-blue-200" }: StatCardProps) => {
  return (
    <Card className={cn("border overflow-hidden", color)}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <h3 className="text-2xl font-bold mt-1">{value}</h3>
            <p className="text-xs text-gray-500 mt-1">{trend}</p>
          </div>
          <div className="p-2 rounded-full bg-white/60">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
