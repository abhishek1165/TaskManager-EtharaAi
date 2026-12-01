import React from 'react';
import { cn } from '../../utils/cn';

export default function StatsCard({ title, value, icon: Icon, change, description, color = 'blue', loading }) {
  const ink = {
    blue: 'bg-brand-100 text-brand-800 dark:bg-brand-900 dark:text-brand-200',
    green: 'bg-[#daeee4] text-[#16654e] dark:bg-[#214838] dark:text-[#aff2ce]',
    yellow: 'bg-[#fff0bc] text-[#775107] dark:bg-[#4e411f] dark:text-[#ffe3a0]',
    red: 'bg-[#fbe3d9] text-[#9b402f] dark:bg-[#502e29] dark:text-[#ffc5ac]',
  };

  if (loading) {
    return (
      <div className="bg-card p-5 space-y-3 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-muted" />
          <div className="space-y-2">
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-6 w-12 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="font-serif text-4xl mt-1.5 tracking-tight">{value ?? 0}</p>
          {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
        </div>
        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center ', ink[color])}>
          {Icon && <Icon size={22} />}
        </div>
      </div>
      {change !== undefined && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          <span className={change >= 0 ? 'text-green-500' : 'text-red-500'}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
          </span>
          <span className="text-muted-foreground">from last week</span>
        </div>
      )}
    </div>
  );
}
