import React from 'react';
import Navbar from './components/common/Navbar.jsx';
import RoleGuard from './components/common/RoleGuard.jsx';
import { AppProvider, useApp } from './context/AppContext.jsx';
import ChildDashboard from './pages/ChildDashboard.jsx';
import GamePlayPage from './pages/GamePlayPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ParentDashboard from './pages/ParentDashboard.jsx';
import TaskHelperPage from './pages/TaskHelperPage.jsx';
import TherapistDashboard from './pages/TherapistDashboard.jsx';

function AppShell() {
  const { currentUser, activeView, requestedRoleRoute } = useApp();

  if (!currentUser) {
    return <LoginPage />;
  }

  const effectiveRoleRoute = requestedRoleRoute || currentUser.role;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 overflow-x-hidden px-4 py-6 sm:px-6 sm:py-8">
        {effectiveRoleRoute === 'child' && (
          <RoleGuard requiredRole="child">
            {activeView === 'dashboard' && <ChildDashboard />}
            {activeView === 'game' && <GamePlayPage />}
            {activeView === 'task-helper' && <TaskHelperPage />}
          </RoleGuard>
        )}

        {effectiveRoleRoute === 'parent' && (
          <RoleGuard requiredRole="parent">
            <ParentDashboard />
          </RoleGuard>
        )}

        {effectiveRoleRoute === 'therapist' && (
          <RoleGuard requiredRole="therapist">
            <TherapistDashboard />
          </RoleGuard>
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white/80 py-4 text-center text-xs text-[#64748B]">
        FocusStep — Educational Adaptive Learning Practice Tool (Not a Medical Diagnosis or Treatment Application) • Saved Locally Offline
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
