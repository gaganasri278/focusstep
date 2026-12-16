import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  evaluateGameSession,
  evaluateTaskCompletion,
  recomputeChildProgress,
} from '../engines/rewardEngine.js';
import { authService, getDashboardRouteForRole, ROLE_ROUTES } from '../services/authService.js';
import { soundService } from '../services/soundService.js';
import { storageService } from '../storage/storageService.js';

const AppContext = createContext(null);

function parseHashRoute() {
  if (typeof window === 'undefined') return { roleRoute: null, subView: 'dashboard' };
  const hash = window.location.hash || '';
  if (hash.startsWith('#/child/task-helper')) {
    return { roleRoute: 'child', subView: 'task-helper' };
  }
  if (hash.startsWith('#/child/game')) {
    return { roleRoute: 'child', subView: 'game' };
  }
  if (hash.startsWith('#/child')) {
    return { roleRoute: 'child', subView: 'dashboard' };
  }
  if (hash.startsWith('#/parent')) {
    return { roleRoute: 'parent', subView: 'dashboard' };
  }
  if (hash.startsWith('#/therapist')) {
    return { roleRoute: 'therapist', subView: 'dashboard' };
  }
  return { roleRoute: null, subView: 'dashboard' };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    const initial = storageService.loadInitialSync();
    const storedAuth = authService.getStoredSession();
    if (!initial.currentUserId && storedAuth?.userId) {
      return { ...initial, currentUserId: storedAuth.userId };
    }
    return initial;
  });
  const [activeView, setActiveView] = useState(() => parseHashRoute().subView);
  const [activeGameLaunch, setActiveGameLaunch] = useState(null);
  const [authSession, setAuthSession] = useState(() => authService.getStoredSession());
  const [requestedRoleRoute, setRequestedRoleRoute] = useState(() => parseHashRoute().roleRoute);

  useEffect(() => {
    let mounted = true;
    storageService.hydrateFromIndexedDB().then((hydrated) => {
      if (mounted && hydrated) {
        setState(hydrated);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    soundService.setEnabled(state.settings?.soundEnabled ?? true);
  }, [state.settings?.soundEnabled]);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute();
      setRequestedRoleRoute(parsed.roleRoute);
      if (parsed.subView) {
        setActiveView(parsed.subView);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const updateAndPersist = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      storageService.saveState(next);
      return next;
    });
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.accounts.find((a) => a.id === state.currentUserId) || null;
  }, [state.accounts, state.currentUserId]);

  const navigateToOwnDashboard = useCallback(() => {
    if (!currentUser) {
      window.location.hash = ROLE_ROUTES.login;
      setRequestedRoleRoute(null);
      return;
    }
    const route = getDashboardRouteForRole(currentUser.role);
    window.location.hash = route;
    setRequestedRoleRoute(currentUser.role);
    setActiveView('dashboard');
    setActiveGameLaunch(null);
  }, [currentUser]);

  const navigateChildView = useCallback((viewName) => {
    setActiveView(viewName);
    if (viewName === 'task-helper') {
      window.location.hash = '#/child/task-helper';
    } else if (viewName === 'game') {
      window.location.hash = '#/child/game';
    } else {
      window.location.hash = '#/child';
    }
    setRequestedRoleRoute('child');
  }, []);

  const login = useCallback(
    async ({ accountId, pin, expectedRole = null }) => {
      const result = await authService.loginWithPin({
        accounts: state.accounts,
        accountId,
        pin,
        expectedRole,
      });
      if (!result.ok) {
        return result;
      }
      soundService.playSuccess();
      setAuthSession(result.session);
      updateAndPersist((prev) => ({
        ...prev,
        currentUserId: result.account.id,
      }));
      setActiveView('dashboard');
      setActiveGameLaunch(null);
      setRequestedRoleRoute(result.account.role);
      if (typeof window !== 'undefined') {
        window.location.hash = result.redirectRoute;
      }
      return result;
    },
    [state.accounts, updateAndPersist]
  );

  const logout = useCallback(async () => {
    soundService.playTap();
    await authService.logout();
    setAuthSession(null);
    updateAndPersist((prev) => ({
      ...prev,
      currentUserId: null,
    }));
    setActiveView('dashboard');
    setActiveGameLaunch(null);
    setRequestedRoleRoute(null);
    if (typeof window !== 'undefined') {
      window.location.hash = ROLE_ROUTES.login;
    }
  }, [updateAndPersist]);

  const toggleSound = useCallback(() => {
    updateAndPersist((prev) => {
      const nextEnabled = !(prev.settings?.soundEnabled ?? true);
      soundService.setEnabled(nextEnabled);
      if (nextEnabled) {
        soundService.playTap();
      }
      return {
        ...prev,
        settings: {
          ...prev.settings,
          soundEnabled: nextEnabled,
        },
      };
    });
  }, [updateAndPersist]);

  const resetDemoData = useCallback(async () => {
    await authService.logout();
    setAuthSession(null);
    const fresh = await storageService.resetToDemoData();
    setState(fresh);
    setActiveView('dashboard');
    setActiveGameLaunch(null);
    setRequestedRoleRoute(null);
    if (typeof window !== 'undefined') {
      window.location.hash = ROLE_ROUTES.login;
    }
  }, []);

  const recordGameCompletion = useCallback(
    (sessionInput) => {
      let outcome = null;
      updateAndPersist((prev) => {
        const childId = sessionInput.childId;
        const prevProgress = prev.progressByChild[childId];
        const childSessions = prev.sessions.filter((s) => s.childId === childId);
        outcome = evaluateGameSession({
          progress: prevProgress,
          childSessions,
          sessionInput,
        });

        const nextChildren = { ...prev.children };
        const assigned = nextChildren[childId]?.assignedNext;
        if (
          assigned &&
          assigned.gameId === sessionInput.gameId &&
          assigned.level === sessionInput.level &&
          outcome.rewardsSummary.starsEarned >= 2
        ) {
          nextChildren[childId] = {
            ...nextChildren[childId],
            assignedNext: null,
          };
        }

        return {
          ...prev,
          children: nextChildren,
          progressByChild: {
            ...prev.progressByChild,
            [childId]: outcome.updatedProgress,
          },
          sessions: [outcome.completedSession, ...prev.sessions],
        };
      });
      return outcome;
    },
    [updateAndPersist]
  );

  const addTaskPlan = useCallback(
    ({ childId, title, steps, timerMinutes }) => {
      const newTask = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        childId,
        title: title.trim(),
        steps: steps.map((text, idx) => ({
          id: `step-${Date.now()}-${idx}`,
          text: text.trim(),
          completed: false,
        })),
        timerMinutes: Number(timerMinutes) || 5,
        status: 'active',
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      updateAndPersist((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      return newTask;
    },
    [updateAndPersist]
  );

  const updateTaskPlan = useCallback(
    (taskId, updater) => {
      updateAndPersist((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) =>
          task.id === taskId ? updater(task) : task
        ),
      }));
    },
    [updateAndPersist]
  );

  const completeTaskPlan = useCallback(
    (taskId, childId) => {
      let badgeOutcome = { newlyEarnedBadges: [] };
      updateAndPersist((prev) => {
        const nextTasks = prev.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                status: 'completed',
                completedAt: new Date().toISOString(),
                steps: task.steps.map((s) => ({ ...s, completed: true })),
              }
            : task
        );
        const childSessions = prev.sessions.filter((s) => s.childId === childId);
        badgeOutcome = evaluateTaskCompletion({
          progress: prev.progressByChild[childId],
          childSessions,
        });
        return {
          ...prev,
          tasks: nextTasks,
          progressByChild: {
            ...prev.progressByChild,
            [childId]: badgeOutcome.updatedProgress,
          },
        };
      });
      return badgeOutcome;
    },
    [updateAndPersist]
  );

  const deleteTaskPlan = useCallback(
    (taskId) => {
      updateAndPersist((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
    },
    [updateAndPersist]
  );

  const addTherapistNote = useCallback(
    ({ childId, skillTag, content, sharedWithParent = false }) => {
      if (!currentUser || currentUser.role !== 'therapist') return;
      const nowIso = new Date().toISOString();
      const note = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        childId,
        therapistId: currentUser.id,
        therapistName: currentUser.name,
        skillTag: skillTag || 'general',
        content: content.trim(),
        sharedWithParent: Boolean(sharedWithParent),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      updateAndPersist((prev) => ({
        ...prev,
        notes: [note, ...prev.notes],
      }));
    },
    [currentUser, updateAndPersist]
  );

  const updateTherapistNote = useCallback(
    (noteId, { skillTag, content, sharedWithParent }) => {
      if (!currentUser || currentUser.role !== 'therapist') return;
      updateAndPersist((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === noteId
            ? {
                ...n,
                skillTag: skillTag || n.skillTag,
                content: content.trim(),
                sharedWithParent:
                  typeof sharedWithParent === 'boolean'
                    ? sharedWithParent
                    : n.sharedWithParent,
                updatedAt: new Date().toISOString(),
              }
            : n
        ),
      }));
    },
    [currentUser, updateAndPersist]
  );

  const deleteTherapistNote = useCallback(
    (noteId) => {
      updateAndPersist((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== noteId),
      }));
    },
    [updateAndPersist]
  );

  const setChildAssignedNext = useCallback(
    (childId, assignment) => {
      updateAndPersist((prev) => {
        const nextProgress = structuredClone(prev.progressByChild[childId]);
        if (assignment?.gameId && assignment?.level) {
          const targetLvl = nextProgress.levels[assignment.gameId][assignment.level];
          if (targetLvl) {
            targetLvl.therapistLocked = false;
            targetLvl.therapistUnlocked = true;
            targetLvl.unlocked = true;
          }
        }
        const childSessions = prev.sessions.filter((s) => s.childId === childId);
        const recomputed = recomputeChildProgress(nextProgress, childSessions);
        return {
          ...prev,
          children: {
            ...prev.children,
            [childId]: {
              ...prev.children[childId],
              assignedNext: assignment,
            },
          },
          progressByChild: {
            ...prev.progressByChild,
            [childId]: recomputed,
          },
        };
      });
    },
    [updateAndPersist]
  );

  const toggleTherapistLevelAccess = useCallback(
    (childId, gameId, level, mode) => {
      updateAndPersist((prev) => {
        const nextProgress = structuredClone(prev.progressByChild[childId]);
        const targetLvl = nextProgress.levels[gameId][level];
        if (!targetLvl || level === 1) return prev;

        if (mode === 'unlock') {
          targetLvl.therapistUnlocked = true;
          targetLvl.therapistLocked = false;
          targetLvl.unlocked = true;
        } else if (mode === 'lock') {
          targetLvl.therapistUnlocked = false;
          targetLvl.therapistLocked = true;
          targetLvl.unlocked = false;
        } else {
          targetLvl.therapistUnlocked = false;
          targetLvl.therapistLocked = false;
          const prevLvl = nextProgress.levels[gameId][level - 1];
          targetLvl.unlocked = (prevLvl?.bestStars || 0) >= 2;
        }

        const childSessions = prev.sessions.filter((s) => s.childId === childId);
        const recomputed = recomputeChildProgress(nextProgress, childSessions);
        return {
          ...prev,
          progressByChild: {
            ...prev.progressByChild,
            [childId]: recomputed,
          },
        };
      });
    },
    [updateAndPersist]
  );

  const openGame = useCallback(
    (gameId, level = null) => {
      soundService.playTap();
      setActiveGameLaunch({ gameId, level });
      navigateChildView('game');
    },
    [navigateChildView]
  );

  const value = {
    state,
    currentUser,
    authSession,
    requestedRoleRoute,
    activeView,
    setActiveView: navigateChildView,
    activeGameLaunch,
    setActiveGameLaunch,
    openGame,
    login,
    logout,
    navigateToOwnDashboard,
    toggleSound,
    resetDemoData,
    recordGameCompletion,
    addTaskPlan,
    updateTaskPlan,
    completeTaskPlan,
    deleteTaskPlan,
    addTherapistNote,
    updateTherapistNote,
    deleteTherapistNote,
    setChildAssignedNext,
    toggleTherapistLevelAccess,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
