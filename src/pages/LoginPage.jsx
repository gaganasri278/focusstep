import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Delete,
  HeartHandshake,
  Info,
  KeyRound,
  LockKeyhole,
  RotateCcw,
  Shield,
  Sparkles,
  UserCheck,
  Users,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const ROLE_TABS = [
  {
    id: 'child',
    label: 'Child',
    icon: Sparkles,
    description: 'Play calm learning games, earn stars & badges, and use your Task Helper.',
    bg: 'bg-[#E9F7F0]',
    border: 'border-[#BBE4CF]',
    text: 'text-[#1F5C47]',
  },
  {
    id: 'parent',
    label: 'Parent',
    icon: Users,
    description: 'See your child’s stars, completed levels, and learning progress.',
    bg: 'bg-[#EBF4FF]',
    border: 'border-[#BFD9F2]',
    text: 'text-[#234F75]',
  },
  {
    id: 'therapist',
    label: 'Therapist',
    icon: HeartHandshake,
    description: 'Support students, review sessions, write notes, and set focus levels.',
    bg: 'bg-[#F1EDFB]',
    border: 'border-[#D2C5F2]',
    text: 'text-[#4B3C82]',
  },
];

export default function LoginPage() {
  const { state, login, resetDemoData } = useApp();
  const [selectedRole, setSelectedRole] = useState('child');
  const [selectedAccountId, setSelectedAccountId] = useState('child-leo');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const roleAccounts = useMemo(
    () => state.accounts.filter((acc) => acc.role === selectedRole),
    [state.accounts, selectedRole]
  );

  const selectedAccount = useMemo(
    () => roleAccounts.find((a) => a.id === selectedAccountId) || roleAccounts[0] || null,
    [roleAccounts, selectedAccountId]
  );

  const handleRoleSwitch = (roleId) => {
    setSelectedRole(roleId);
    const first = state.accounts.find((a) => a.role === roleId);
    setSelectedAccountId(first ? first.id : '');
    setPin('');
    setError('');
  };

  const handleDigitPress = (digit) => {
    setError('');
    setPin((prev) => (prev.length < 4 ? prev + digit : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAccount) {
      setError('Please pick a profile first.');
      return;
    }
    setIsSubmitting(true);
    const res = await login({
      accountId: selectedAccount.id,
      pin,
      expectedRole: selectedRole,
    });
    setIsSubmitting(false);
    if (!res.ok) {
      setError(res.error);
    }
  };

  const handleQuickFillDemo = (account) => {
    setSelectedRole(account.role);
    setSelectedAccountId(account.id);
    setPin(account.pin);
    setError('');
  };

  const handleResetDemo = async () => {
    await resetDemoData();
    setPin('');
    setError('');
    setResetMessage('Sample accounts and progress have been reset.');
    setTimeout(() => setResetMessage(''), 3500);
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* FocusStep Branding Banner */}
        <div className="rounded-3xl border border-[#DCE6F2] bg-gradient-to-br from-white via-[#F5FAFF] to-[#F2FBF6] p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EBF4FF] text-[#3B729F] border-2 border-[#BFD9F2] shadow-xs">
                <Sparkles className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#1E293B]">
                  FocusStep
                </h1>
                <p className="text-sm font-medium text-[#475569] sm:text-base">
                  Calm Adaptive Learning &amp; Skill Practice for Students
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-[#BBE4CF] bg-[#E9F7F0] px-3.5 py-2 text-xs font-bold text-[#1F5C47]">
                <WifiOff className="h-4 w-4" />
                <span>Offline Ready</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-[#D2C5F2] bg-[#F1EDFB] px-3.5 py-2 text-xs font-bold text-[#4B3C82]">
                <LockKeyhole className="h-4 w-4" />
                <span>Role Protected</span>
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white/90 px-4 py-3 text-xs text-[#475569]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B729F]" />
            <span>
              <strong>Educational Practice Tool:</strong> FocusStep helps children practise working memory, attention, and pattern recognition calmly. It is not a medical diagnosis or treatment tool.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Role Selection + Profile + Large PIN Pad */}
          <div className="rounded-3xl border border-[#DCE6F2] bg-white p-6 shadow-xs lg:col-span-7 sm:p-7">
            <h2 className="text-xl font-bold text-[#1E293B]">1. Who is signing in?</h2>
            <p className="text-sm text-[#52637A]">
              Pick Child, Parent, or Therapist. Each role opens its own safe dashboard.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {ROLE_TABS.map((role) => {
                const Icon = role.icon;
                const active = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleRoleSwitch(role.id)}
                    className={`rounded-2xl border-2 p-4 text-left transition-colors ${
                      active
                        ? `${role.bg} ${role.border} ${role.text} shadow-xs`
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    <div className="mt-2.5 text-base font-bold">{role.label}</div>
                    <div className="mt-1 text-xs leading-snug opacity-90">
                      {role.description}
                    </div>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#1E293B]">2. Pick your name</h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {roleAccounts.map((acc) => {
                    const isSelected = selectedAccount?.id === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          setSelectedAccountId(acc.id);
                          setError('');
                        }}
                        className={`flex items-center gap-3.5 rounded-2xl border-2 px-4 py-3.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#3B729F] bg-[#EBF4FF]'
                            : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-xs">
                          {acc.avatar}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-base font-bold text-[#1E293B]">
                            {acc.name}
                          </div>
                          <div className="truncate text-xs font-medium text-[#52637A]">
                            {acc.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="pin-input"
                  className="flex items-center gap-2 text-xl font-bold text-[#1E293B]"
                >
                  <KeyRound className="h-5 w-5 text-[#3B729F]" />
                  <span>3. Tap or type your 4-number PIN</span>
                </label>

                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="flex-1 space-y-3">
                    <input
                      id="pin-input"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pin}
                      onChange={(e) => {
                        setError('');
                        setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                      }}
                      placeholder="••••"
                      className="w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-4 py-4 text-center text-3xl font-bold tracking-[0.5em] text-[#1E293B] focus:border-[#3B729F] focus:bg-white focus:outline-none"
                    />

                    {error && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-2xl border border-[#F4C2BA] bg-[#FDEEEB] px-4 py-3 text-sm font-semibold text-[#8C372B]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#3B729F] px-6 py-4 text-lg font-bold text-white transition-colors hover:bg-[#316188] disabled:opacity-60"
                    >
                      <UserCheck className="h-5 w-5" />
                      <span>
                        {isSubmitting ? 'Signing in...' : `Sign In as ${selectedAccount?.name || 'User'}`}
                      </span>
                    </button>
                  </div>

                  {/* Large Tap-Friendly PIN Pad */}
                  <div className="grid grid-cols-3 gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:w-56">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => handleDigitPress(d)}
                        className="rounded-xl border border-[#E2E8F0] bg-white py-3 text-lg font-bold text-[#1E293B] hover:bg-[#EBF4FF]"
                      >
                        {d}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPin('')}
                      className="rounded-xl border border-[#E2E8F0] bg-white py-3 text-xs font-bold text-[#52637A] hover:bg-[#F1F5F9]"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDigitPress('0')}
                      className="rounded-xl border border-[#E2E8F0] bg-white py-3 text-lg font-bold text-[#1E293B] hover:bg-[#EBF4FF]"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      aria-label="Backspace PIN digit"
                      onClick={() => setPin((p) => p.slice(0, -1))}
                      className="flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white py-3 text-[#52637A] hover:bg-[#F1F5F9]"
                    >
                      <Delete className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Right: Sample Demonstration Accounts */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-[#DCE6F2] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-[#2F8568]" />
                <h2 className="text-lg font-bold text-[#1E293B]">Sample Demo Accounts</h2>
              </div>
              <p className="mt-1 text-sm text-[#52637A]">
                Tap any account card below to fill its PIN automatically, or enter the PIN yourself.
              </p>

              <div className="mt-4 space-y-2.5">
                {state.accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleQuickFillDemo(acc)}
                    className="flex w-full items-center justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5 text-left transition-colors hover:border-[#3B729F] hover:bg-[#EBF4FF]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{acc.avatar}</span>
                      <div>
                        <div className="text-sm font-bold text-[#1E293B]">{acc.name}</div>
                        <div className="text-xs font-medium text-[#52637A] capitalize">
                          {acc.role} • {acc.subtitle}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#234F75] border border-[#BFD9F2]">
                      PIN: {acc.pin}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#1E293B]">Reset Demo Data</h3>
                  <p className="text-xs text-[#52637A]">
                    Restore fresh sample accounts, stars, and notes anytime.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#334155] hover:bg-[#EEF2F7]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              </div>
              {resetMessage && (
                <p className="mt-2 text-xs font-semibold text-[#2F8568]">{resetMessage}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
