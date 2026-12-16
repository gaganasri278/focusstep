import React from 'react';

export default function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  bgClass = 'bg-white',
  borderClass = 'border-[#E2E8F0]',
  iconBgClass = 'bg-[#EBF4FF]',
  iconColorClass = 'text-[#3B729F]',
}) {
  return (
    <div className={`rounded-3xl border ${borderClass} ${bgClass} p-5 shadow-xs`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#52637A]">{label}</p>
          <p className="mt-1 text-2xl font-bold text-[#1E293B] sm:text-3xl">{value}</p>
          {subtext && <p className="mt-1 text-xs font-medium text-[#64748B]">{subtext}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconBgClass} ${iconColorClass}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
