import React from 'react';
import { Truck, Clock } from 'lucide-react';

interface DeliveryBadgeProps {
  days?: number;
  text?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const DeliveryBadge: React.FC<DeliveryBadgeProps> = ({
  days = 3,
  text,
  size = 'sm',
}) => {
  const displayText = text || `Arrives in ${days} business days`;

  const sizeClasses = {
    sm: 'text-xs py-0.5 px-2',
    md: 'text-xs py-1 px-2.5',
    lg: 'text-sm py-1.5 px-3',
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 ${sizeClasses[size]}`}
    >
      <Truck className={size === 'lg' ? 'w-4 h-4 text-emerald-600' : 'w-3.5 h-3.5 text-emerald-600'} />
      <span>{displayText}</span>
    </div>
  );
};
