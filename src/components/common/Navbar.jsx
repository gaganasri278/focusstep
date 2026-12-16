import React from 'react';
import {
  LayoutDashboard,
  ListChecks,
  LogOut,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

export default function Navbar() {
  const { currentUser, state, activeView, setActiveView, toggleSound, logout } = useApp();
  const soundEnabled = state.settings?.soundEnabled ?? true;

  const roleLabels = {
    child: { text: 'Child Dashboard', bg: 'bg-[#E9F7F0]', color: 'text-[#1F5C47]' },
    parent: { text: 'Parent Dashboard', bg: 'bg-[#EBF4FF]', color: 'text-[#234F75]' },
    therapist: { text: 'Therapist Dashboard', bg: 'bg-[#F1EDFB]', color: 'text-[#4B3C82]' },
  };
  const roleBadge = roleLabels[currentUser?.role] || roleLabels.child;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className="flex items-center gap-2.5 rounded-2xl px-2 py-1 text-left transition-colors hover:bg-[#F0F5FA]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EBF4FF] text-[#3B729F] border border-[#BFD9F2]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <span className="block text-lg font-bold tracking-tight text-[#1E293B]">
                FocusStep
              </span>
              <span className="hidden text-xs text-[#52637A] sm:block">
                Calm Adaptive Learning
              </span>
            </div>
          </button>

          {currentUser && (
            <span
              className={`hidden rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex items-center gap-1.5 ${roleBadge.bg} ${roleBadge.color}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {roleBadge.text}
            </span>
          )}
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          {currentUser?.role === 'child' && (
            <>
              <button
                type="button"
                onClick={() => setActiveView('dashboard')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  activeView === 'dashboard' || activeView === 'game'
                    ? 'bg-[#EBF4FF] text-[#234F75]'
                    : 'text-[#52637A] hover:bg-[#F1F5F9]'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Home</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('task-helper')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  activeView === 'task-helper'
                    ? 'bg-[#E9F7F0] text-[#1F5C47]'
                    : 'text-[#52637A] hover:bg-[#F1F5F9]'
                }`}
              >
                <ListChecks className="h-4 w-4" />
                <span>Task Helper</span>
              </button>
            </>
          )}

          <span
            title="All progress is saved locally in your browser (IndexedDB + LocalStorage)"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#52637A]"
          >
            <WifiOff className="h-3.5 w-3.5 text-[#2F8568]" />
            <span>Offline Saved</span>
          </span>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute gentle sounds' : 'Turn on gentle sounds'}
            title={soundEnabled ? 'Sound On (Calm Chimes)' : 'Sound Muted'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#EEF2F7]"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-[#2F8568]" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-[#64748B]" />
                <span className="hidden sm:inline">Muted</span>
              </>
            )}
          </button>

          {currentUser && (
            <div className="flex items-center gap-2 pl-1">
              <div className="hidden items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-1.5 border border-[#E2E8F0] lg:flex">
                <span className="text-lg">{currentUser.avatar}</span>
                <span className="text-sm font-semibold text-[#1E293B]">{currentUser.name}</span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-bold text-[#475569] transition-colors hover:bg-[#FDEEEB] hover:text-[#8C372B] hover:border-[#F4C2BA]"
              >
                <LogOut className="h-4 w-4" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
