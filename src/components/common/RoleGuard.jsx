import React from 'react';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { canAccessRoleDashboard } from '../../services/authService.js';

export default function RoleGuard({ requiredRole, children }) {
  const { currentUser, navigateToOwnDashboard } = useApp();
  const check = canAccessRoleDashboard(currentUser, requiredRole);

  if (!check.allowed) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#F2DA91] bg-[#FFFDF7] p-8 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#FFF5D6] text-[#B7791F]">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-[#1E293B]">
          Role Access Protected
        </h2>
        <p className="mt-2 text-base text-[#475569]">{check.reason}</p>
        <button
          type="button"
          onClick={navigateToOwnDashboard}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#3B729F] px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#316188]"
        >
          <span>Go to My Dashboard</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
