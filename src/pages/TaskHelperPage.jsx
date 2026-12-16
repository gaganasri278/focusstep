import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { generateStepBreakdown, TASK_TEMPLATES } from '../engines/taskBreakdownEngine.js';
import { soundService } from '../services/soundService.js';

function formatSeconds(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const STEP_ENCOURAGEMENTS = [
  'Nice job! One calm step finished — ready for the next small step.',
  'Great steady focus! Take a gentle breath before continuing.',
  'Awesome progress! Every tiny step brings you closer to done.',
];

export default function TaskHelperPage() {
  const {
    state,
    currentUser,
    setActiveView,
    addTaskPlan,
    updateTaskPlan,
    completeTaskPlan,
    deleteTaskPlan,
  } = useApp();

  const childId = currentUser?.linkedChildIds?.[0] || 'child-leo';
  const childTasks = state.tasks.filter((t) => t.childId === childId);
  const inProgressTasks = childTasks.filter((t) => t.status !== 'completed');
  const completedTasksHistory = childTasks.filter((t) => t.status === 'completed');

  const [taskTitle, setTaskTitle] = useState('');
  const [stepDraft, setStepDraft] = useState('');
  const [stepsList, setStepsList] = useState([]);
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [formError, setFormError] = useState('');

  // Active focused runner state
  const [activeTaskId, setActiveTaskId] = useState(() => {
    const existingActive = childTasks.find((t) => t.status === 'active');
    return existingActive ? existingActive.id : null;
  });
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [stepFeedbackMsg, setStepFeedbackMsg] = useState('');
  const [completionBanner, setCompletionBanner] = useState(null);

  // Simple countdown timer state
  const [chosenMinutes, setChosenMinutes] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const activeTask = childTasks.find((t) => t.id === activeTaskId) || null;

  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimerRunning(false);
          soundService.playCelebration();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const handleAutoBreak = () => {
    if (!taskTitle.trim()) {
      setFormError(
        'Please enter a task first (for example, "Complete mathematics homework") to break it into steps.'
      );
      return;
    }
    setFormError('');
    soundService.playTap();
    setStepsList(generateStepBreakdown(taskTitle));
  };

  const handleApplyTemplate = (tpl) => {
    soundService.playTap();
    setFormError('');
    setTaskTitle(tpl.title);
    setStepsList([...tpl.steps]);
    setTimerMinutes(tpl.timerMinutes);
  };

  const handleAddSingleStep = () => {
    if (!stepDraft.trim()) {
      setFormError('Please type a short step before clicking Add.');
      return;
    }
    setFormError('');
    soundService.playTap();
    setStepsList((prev) => [...prev, stepDraft.trim()]);
    setStepDraft('');
  };

  const handleRemoveDraftStep = (idx) => {
    setStepsList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleStartTaskPlan = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      setFormError('Please type a task name first.');
      return;
    }
    const finalSteps =
      stepsList.length > 0 ? stepsList : generateStepBreakdown(taskTitle);
    if (finalSteps.length === 0) {
      setFormError('Please add at least one small step.');
      return;
    }

    setFormError('');
    soundService.playSuccess();
    const created = addTaskPlan({
      childId,
      title: taskTitle,
      steps: finalSteps,
      timerMinutes,
    });

    setActiveTaskId(created.id);
    setCurrentStepIdx(0);
    setStepFeedbackMsg('');
    setChosenMinutes(timerMinutes);
    setSecondsLeft(timerMinutes * 60);
    setTimerRunning(false);
    setCompletionBanner(null);
    setTaskTitle('');
    setStepsList([]);
    setStepDraft('');
  };

  const handleCompleteCurrentStep = () => {
    if (!activeTask) return;
    const step = activeTask.steps[currentStepIdx];
    if (!step) return;

    soundService.playSuccess();
    const updatedSteps = activeTask.steps.map((s, idx) =>
      idx === currentStepIdx ? { ...s, completed: true } : s
    );

    const allDone = updatedSteps.every((s) => s.completed);

    if (allDone) {
      setTimerRunning(false);
      const outcome = completeTaskPlan(activeTask.id, childId);
      soundService.playCelebration();
      setStepFeedbackMsg('');
      setCompletionBanner({
        title: activeTask.title,
        stepCount: activeTask.steps.length,
        unlockedBadge: outcome.newlyEarnedBadges.includes('dedicated_learner'),
      });
      setActiveTaskId(null);
    } else {
      updateTaskPlan(activeTask.id, (prev) => ({
        ...prev,
        steps: updatedSteps,
      }));
      const doneTotal = updatedSteps.filter((s) => s.completed).length;
      setStepFeedbackMsg(
        STEP_ENCOURAGEMENTS[doneTotal % STEP_ENCOURAGEMENTS.length]
      );
      const nextIncomplete = updatedSteps.findIndex((s) => !s.completed);
      setCurrentStepIdx(nextIncomplete >= 0 ? nextIncomplete : currentStepIdx + 1);
    }
  };

  const handleResumeTask = (task) => {
    soundService.playTap();
    setActiveTaskId(task.id);
    const firstIncomplete = task.steps.findIndex((s) => !s.completed);
    setCurrentStepIdx(firstIncomplete >= 0 ? firstIncomplete : 0);
    const mins = task.timerMinutes || 5;
    setChosenMinutes(mins);
    setSecondsLeft(mins * 60);
    setTimerRunning(false);
    setStepFeedbackMsg('');
    setCompletionBanner(null);
  };

  const completedStepsInActive = activeTask
    ? activeTask.steps.filter((s) => s.completed).length
    : 0;
  const totalStepsInActive = activeTask ? activeTask.steps.length : 1;
  const overallProgressPct = Math.round(
    (completedStepsInActive / Math.max(1, totalStepsInActive)) * 100
  );

  const isTimerMidway = !timerRunning && secondsLeft > 0 && secondsLeft < chosenMinutes * 60;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveView('dashboard')}
          className="inline-flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="rounded-2xl border border-[#BBE4CF] bg-[#E9F7F0] px-4 py-2 text-xs font-bold text-[#1F5C47]">
          FocusStep Task Helper • Offline Step-by-Step Guide
        </div>
      </div>

      {/* Positive Task Completion Banner */}
      {completionBanner && (
        <div className="rounded-3xl border border-[#BBE4CF] bg-[#E9F7F0] p-6 shadow-xs sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#2F8568] shadow-xs">
              <Sparkles className="h-7 w-7" />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-[#1E293B]">
              Wonderful Work! Task Completed!
            </h2>
            <p className="mt-1 text-base text-[#1F5C47]">
              You completed all {completionBanner.stepCount} steps of{' '}
              <strong>&ldquo;{completionBanner.title}&rdquo;</strong> calmly and steadily!
            </p>
            {completionBanner.unlockedBadge && (
              <div className="mt-3 rounded-2xl bg-white px-4 py-2 text-sm font-bold text-[#1F5C47] shadow-xs">
                🏅 New Badge Unlocked: Dedicated Learner!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active One-Step-At-A-Time Runner + Focus Timer */}
      {activeTask ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#BFD9F2] bg-white p-6 shadow-xs lg:col-span-8 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#3B729F]">
                  Current Task
                </p>
                <h2 className="text-xl font-bold text-[#1E293B]">{activeTask.title}</h2>
              </div>
              <span className="rounded-full bg-[#EBF4FF] px-3.5 py-1 text-xs font-bold text-[#234F75]">
                Step {currentStepIdx + 1} of {activeTask.steps.length}
              </span>
            </div>

            {/* Overall Task Progress Bar */}
            <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#334155]">
                <span>Overall Task Progress</span>
                <span>
                  {completedStepsInActive} of {totalStepsInActive} steps done ({overallProgressPct}%)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#2F8568] transition-all duration-300"
                  style={{ width: `${overallProgressPct}%` }}
                />
              </div>
              <div className="mt-2.5 flex gap-2">
                {activeTask.steps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentStepIdx(idx)}
                    aria-label={`Jump to step ${idx + 1}`}
                    className={`h-2.5 flex-1 rounded-full transition-colors ${
                      s.completed
                        ? 'bg-[#2F8568]'
                        : idx === currentStepIdx
                        ? 'bg-[#3B729F]'
                        : 'bg-[#CBD5E1]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {stepFeedbackMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#BBE4CF] bg-[#E9F7F0] px-4 py-3 text-sm font-semibold text-[#1F5C47]">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>{stepFeedbackMsg}</span>
              </div>
            )}

            {/* Single Focused Step Card */}
            <div className="mt-5 rounded-3xl border-2 border-[#BFD9F2] bg-[#F5FAFF] p-6 text-center sm:p-10">
              <span className="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#3B729F] shadow-xs">
                Just Focus On Step {currentStepIdx + 1}
              </span>
              <p className="mt-4 text-2xl font-bold leading-snug text-[#1E293B]">
                {activeTask.steps[currentStepIdx]?.text}
              </p>
              {activeTask.steps[currentStepIdx]?.completed && (
                <p className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-[#2F8568]">
                  <CheckCircle2 className="h-4 w-4" />
                  Step Completed!
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentStepIdx === 0}
                onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-bold text-[#475569] disabled:opacity-45 hover:bg-[#F8FAFC]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous Step</span>
              </button>

              <div className="flex flex-wrap gap-2">
                {currentStepIdx < activeTask.steps.length - 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentStepIdx((i) => Math.min(activeTask.steps.length - 1, i + 1))
                    }
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-[#CBD5E1] bg-white px-4 py-3.5 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCompleteCurrentStep}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#2F8568] px-7 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#266E55]"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>
                    {activeTask.steps.filter((s) => !s.completed).length <= 1
                      ? 'Finish Final Step!'
                      : 'Mark Step Complete'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Countdown Focus Timer (Start, Pause, Resume, Reset) */}
          <div className="rounded-3xl border border-[#D2C5F2] bg-[#FAF8FE] p-6 shadow-xs lg:col-span-4">
            <div className="flex items-center gap-2 text-[#4B3C82]">
              <Clock className="h-5 w-5" />
              <h3 className="text-lg font-bold">Calm Focus Timer</h3>
            </div>
            <p className="mt-1 text-xs text-[#52637A]">
              Pick a comfortable duration. Pause, resume, or reset anytime!
            </p>

            <div className="mt-5 rounded-3xl border border-[#E5DDF9] bg-white p-6 text-center">
              <p className="text-4xl font-bold tracking-wider text-[#1E293B]">
                {formatSeconds(secondsLeft)}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-[#52637A]">
                {secondsLeft === 0
                  ? 'Timer finished — great calm effort!'
                  : timerRunning
                  ? 'Timer running calmly...'
                  : isTimerMidway
                  ? 'Paused — click Resume when ready'
                  : 'Ready to start'}
              </p>
            </div>

            <div className="mt-4">
              <p className="mb-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-[#52637A]">
                Choose Duration
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {[2, 5, 10, 15].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setChosenMinutes(mins);
                      setSecondsLeft(mins * 60);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      chosenMinutes === mins
                        ? 'border-[#6D5CAE] bg-[#6D5CAE] text-white'
                        : 'border-[#D2C5F2] bg-white text-[#4B3C82] hover:bg-[#F1EDFB]'
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#6D5CAE] px-4 py-3.5 text-sm font-bold text-white hover:bg-[#5B4B96]"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>
                  {timerRunning ? 'Pause' : isTimerMidway ? 'Resume' : 'Start Timer'}
                </span>
              </button>
              <button
                type="button"
                aria-label="Reset focus timer"
                title="Reset Timer"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(chosenMinutes * 60);
                }}
                className="inline-flex items-center gap-1 rounded-2xl border border-[#D2C5F2] bg-white px-4 py-3.5 text-xs font-bold text-[#4B3C82] hover:bg-[#F1EDFB]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setActiveTaskId(null);
              }}
              className="mt-5 w-full rounded-2xl border border-[#E2E8F0] bg-white py-3 text-xs font-bold text-[#52637A] hover:bg-[#F1F5F9]"
            >
              Create New or Switch Task
            </button>
          </div>
        </div>
      ) : (
        /* Task Creator + In-Progress / Completed Task History */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#DCE6F2] bg-white p-6 shadow-xs lg:col-span-7 sm:p-7">
            <h1 className="text-2xl font-bold text-[#1E293B]">
              Break a Big Task Into Tiny Steps
            </h1>
            <p className="mt-1 text-sm text-[#52637A]">
              Type any task (for example, <em>Complete mathematics homework</em>). FocusStep breaks it into short steps shown one at a time — 100% offline.
            </p>

            {/* Quick Predefined Templates */}
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#52637A]">
                Quick Task Templates
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {TASK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="rounded-xl border border-[#BFD9F2] bg-[#EBF4FF] px-3.5 py-2 text-xs font-bold text-[#234F75] hover:bg-[#DCEEFF]"
                  >
                    {tpl.title}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleStartTaskPlan} className="mt-5 space-y-4">
              <div>
                <label htmlFor="task-title" className="block text-sm font-bold text-[#1E293B]">
                  Enter your task
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="task-title"
                    type="text"
                    value={taskTitle}
                    onChange={(e) => {
                      setTaskTitle(e.target.value);
                      setFormError('');
                    }}
                    placeholder="e.g., Complete mathematics homework"
                    className="flex-1 rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm text-[#1E293B] focus:border-[#3B729F] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAutoBreak}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#D2C5F2] bg-[#F1EDFB] px-4 py-3 text-xs font-bold text-[#4B3C82] hover:bg-[#E5DDF9]"
                  >
                    <Wand2 className="h-4 w-4" />
                    <span>Break Into Steps</span>
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="custom-step" className="block text-sm font-bold text-[#1E293B]">
                  Steps ({stepsList.length})
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="custom-step"
                    type="text"
                    value={stepDraft}
                    onChange={(e) => setStepDraft(e.target.value)}
                    placeholder="Add your own small step..."
                    className="flex-1 rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#1E293B] focus:border-[#3B729F] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSingleStep}
                    className="inline-flex items-center gap-1 rounded-2xl border border-[#BBE4CF] bg-[#E9F7F0] px-4 py-2.5 text-xs font-bold text-[#1F5C47] hover:bg-[#D6F1E4]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add</span>
                  </button>
                </div>

                {stepsList.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {stepsList.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#1E293B]"
                      >
                        <span>
                          <strong className="text-[#3B729F]">Step {idx + 1}:</strong> {step}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove step ${idx + 1}`}
                          onClick={() => handleRemoveDraftStep(idx)}
                          className="rounded-lg p-1 text-[#64748B] hover:bg-white hover:text-[#8C372B]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-[#1E293B]">
                  Comfortable Focus Timer Duration
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {[2, 5, 10, 15].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setTimerMinutes(mins)}
                      className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
                        timerMinutes === mins
                          ? 'border-[#3B729F] bg-[#EBF4FF] text-[#234F75]'
                          : 'border-[#E2E8F0] bg-white text-[#52637A]'
                      }`}
                    >
                      {mins} minutes
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-[#F4C2BA] bg-[#FDEEEB] px-4 py-3 text-xs font-semibold text-[#8C372B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2F8568] px-6 py-4 text-base font-bold text-white transition-colors hover:bg-[#266E55]"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>Start Step-by-Step Guide</span>
              </button>
            </form>
          </div>

          {/* Active & Completed Task History */}
          <div className="space-y-5 lg:col-span-5">
            {inProgressTasks.length > 0 && (
              <div className="rounded-3xl border border-[#BFD9F2] bg-white p-6 shadow-xs">
                <h2 className="text-lg font-bold text-[#1E293B]">
                  In-Progress Tasks ({inProgressTasks.length})
                </h2>
                <div className="mt-3 space-y-3">
                  {inProgressTasks.map((task) => {
                    const doneCount = task.steps.filter((s) => s.completed).length;
                    return (
                      <div
                        key={task.id}
                        className="rounded-2xl border border-[#BFD9F2] bg-[#F7FAFE] p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-[#1E293B]">{task.title}</h3>
                            <p className="mt-0.5 text-xs text-[#52637A]">
                              {doneCount} / {task.steps.length} steps • {task.timerMinutes}m timer
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Delete task ${task.title}`}
                            onClick={() => deleteTaskPlan(task.id)}
                            className="rounded-lg p-1 text-[#64748B] hover:bg-white hover:text-[#8C372B]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleResumeTask(task)}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#3B729F] px-4 py-2 text-xs font-bold text-white hover:bg-[#316188]"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Continue</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-[#DCE6F2] bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#1E293B]">
                Completed Task History ({completedTasksHistory.length})
              </h2>
              <p className="text-xs text-[#52637A]">
                Every finished task is saved locally to celebrate your effort!
              </p>

              {completedTasksHistory.length === 0 ? (
                <p className="mt-4 text-sm text-[#64748B]">
                  No completed tasks yet — finish a step-by-step plan to see it here!
                </p>
              ) : (
                <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
                  {completedTasksHistory.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-2xl border border-[#BBE4CF] bg-[#F3FBF6] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-[#1E293B]">{task.title}</h3>
                          <p className="mt-0.5 text-xs text-[#52637A]">
                            {task.steps.length} steps completed •{' '}
                            {new Date(task.completedAt || task.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Delete task ${task.title}`}
                          onClick={() => deleteTaskPlan(task.id)}
                          className="rounded-lg p-1 text-[#64748B] hover:bg-white hover:text-[#8C372B]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#2F8568]">
                        <CheckCircle2 className="h-4 w-4" />
                        Completed
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
