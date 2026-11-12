import React from 'react';

interface DemoBadgeProps {
  isDemo: number | boolean;
  size?: 'sm' | 'md';
}

export const DemoBadge: React.FC<DemoBadgeProps> = ({ isDemo, size = 'sm' }) => {
  if (!isDemo) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono font-bold tracking-wider uppercase rounded ${
        size === 'sm'
          ? 'px-1.5 py-0.5 text-[10px] bg-amber-100/90 text-amber-800 border border-amber-300/80 shadow-xs'
          : 'px-2 py-0.5 text-xs bg-amber-100 text-amber-900 border border-amber-300 shadow-xs'
      }`}
      title="Bản ghi mẫu chuẩn hóa dùng để kiểm định tính năng (Seeded Demo Data)"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
      DEMO DATA
    </span>
  );
};
