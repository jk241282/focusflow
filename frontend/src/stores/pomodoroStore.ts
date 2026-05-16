import { create } from 'zustand';
import { PomodoroSettings } from '../types';
import { pomodoroAPI } from '../services/api';
import { sendPomodoroNotification } from '../services/notification';
import { playSound } from '../services/sound';

type TimerStatus = 'idle' | 'running' | 'paused';

interface PomodoroState {
  // Timer state
  status: TimerStatus;
  currentType: 'focus' | 'shortBreak' | 'longBreak';
  timeRemaining: number;
  totalTime: number;
  completedPomodoros: number;
  sessionTaskId: string | null;
  sessionStartTime: Date | null;

  // Settings
  settings: PomodoroSettings;

  // Today stats
  todayPomodoros: number;
  todayFocusMinutes: number;
  todayTasks: number;

  // Actions
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  skipTimer: () => void;
  tick: () => void;
  setSessionTask: (taskId: string | null) => void;
  setSettings: (settings: PomodoroSettings) => void;
  fetchSettings: () => Promise<void>;
  updateSettings: (settings: PomodoroSettings) => Promise<void>;
  fetchTodayStats: () => Promise<void>;
}

const defaultSettings: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartBreak: true,
  autoStartFocus: false,
  sound: 'default',
  notificationEnabled: true,
};

export const usePomodoroStore = create<PomodoroState>((set, get) => ({
  status: 'idle',
  currentType: 'focus',
  timeRemaining: 25 * 60,
  totalTime: 25 * 60,
  completedPomodoros: 0,
  sessionTaskId: null,
  sessionStartTime: null,

  settings: { ...defaultSettings },
  todayPomodoros: 0,
  todayFocusMinutes: 0,
  todayTasks: 0,

  startTimer: () => {
    const { settings, currentType } = get();
    let minutes: number;
    switch (currentType) {
      case 'focus': minutes = settings.focusMinutes; break;
      case 'shortBreak': minutes = settings.shortBreakMinutes; break;
      case 'longBreak': minutes = settings.longBreakMinutes; break;
    }
    set({
      status: 'running',
      timeRemaining: minutes * 60,
      totalTime: minutes * 60,
      sessionStartTime: new Date(),
    });
  },

  pauseTimer: () => set({ status: 'paused' }),

  resumeTimer: () => set({ status: 'running' }),

  resetTimer: () => {
    const { settings, currentType } = get();
    let minutes: number;
    switch (currentType) {
      case 'focus': minutes = settings.focusMinutes; break;
      case 'shortBreak': minutes = settings.shortBreakMinutes; break;
      case 'longBreak': minutes = settings.longBreakMinutes; break;
    }
    set({
      status: 'idle',
      timeRemaining: minutes * 60,
      totalTime: minutes * 60,
      sessionStartTime: null,
    });
  },

  skipTimer: () => {
    const { currentType } = get();
    const state = get();
    set({ status: 'idle', sessionStartTime: null });

    // If focus was skipped, move to short break
    if (currentType === 'focus') {
      set({ currentType: 'shortBreak' });
      state.resetTimer();
    } else {
      set({ currentType: 'focus' });
      state.resetTimer();
    }
  },

  tick: () => {
    const { status, timeRemaining } = get();
    if (status !== 'running') return;

    if (timeRemaining <= 1) {
      // Timer complete
      const {
        currentType, completedPomodoros, settings,
        sessionTaskId, sessionStartTime, todayFocusMinutes,
      } = get();

      if (settings.notificationEnabled) {
        sendPomodoroNotification(
          currentType === 'focus' ? 'focus-complete' : 'break-complete'
        );
      }
      playSound(settings.sound);

      // Save session
      const endTime = new Date();
      let duration: number;
      switch (currentType) {
        case 'focus': duration = settings.focusMinutes; break;
        case 'shortBreak': duration = settings.shortBreakMinutes; break;
        case 'longBreak': duration = settings.longBreakMinutes; break;
      }

      pomodoroAPI.createSession({
        taskId: sessionTaskId,
        type: currentType,
        duration,
        startedAt: sessionStartTime || new Date(),
        endedAt: endTime,
        isCompleted: true,
      }).catch(console.error);

      if (currentType === 'focus') {
        const newCount = completedPomodoros + 1;
        set({
          completedPomodoros: newCount,
          todayPomodoros: get().todayPomodoros + 1,
          todayFocusMinutes: get().todayFocusMinutes + settings.focusMinutes,
        });

        // Determine next break type
        const isLongBreak = newCount % settings.longBreakInterval === 0;
        const nextType = settings.autoStartBreak
          ? (isLongBreak ? 'longBreak' : 'shortBreak')
          : 'focus';
        const nextMinutes = isLongBreak
          ? settings.longBreakMinutes
          : settings.shortBreakMinutes;

        if (settings.autoStartBreak) {
          set({
            currentType: nextType,
            timeRemaining: nextMinutes * 60,
            totalTime: nextMinutes * 60,
            status: 'running',
            sessionStartTime: new Date(),
          });
        } else {
          set({
            currentType: nextType,
            timeRemaining: nextMinutes * 60,
            totalTime: nextMinutes * 60,
            status: 'idle',
            sessionStartTime: null,
          });
        }
      } else {
        // Break complete
        const nextMinutes = settings.focusMinutes;
        if (settings.autoStartFocus) {
          set({
            currentType: 'focus',
            timeRemaining: nextMinutes * 60,
            totalTime: nextMinutes * 60,
            status: 'running',
            sessionStartTime: new Date(),
          });
        } else {
          set({
            currentType: 'focus',
            timeRemaining: nextMinutes * 60,
            totalTime: nextMinutes * 60,
            status: 'idle',
            sessionStartTime: null,
          });
        }
      }
    } else {
      set({ timeRemaining: timeRemaining - 1 });
    }
  },

  setSessionTask: (taskId) => set({ sessionTaskId: taskId }),

  setSettings: (settings) => {
    set({ settings });
    // Reset timer with new settings
    const { currentType } = get();
    let minutes: number;
    switch (currentType) {
      case 'focus': minutes = settings.focusMinutes; break;
      case 'shortBreak': minutes = settings.shortBreakMinutes; break;
      case 'longBreak': minutes = settings.longBreakMinutes; break;
    }
    set({
      timeRemaining: minutes * 60,
      totalTime: minutes * 60,
      status: 'idle',
    });
  },

  fetchSettings: async () => {
    try {
      const { data } = await pomodoroAPI.getSettings();
      get().setSettings(data.settings);
    } catch {
      // Use defaults
    }
  },

  updateSettings: async (settings) => {
    await pomodoroAPI.updateSettings(settings);
    get().setSettings(settings);
  },

  fetchTodayStats: async () => {
    try {
      const { data } = await pomodoroAPI.getToday();
      set({
        todayPomodoros: data.today.pomodoroCount,
        todayFocusMinutes: data.today.totalFocusMinutes,
        todayTasks: data.today.tasksCompleted,
      });
    } catch {
      // Silently fail
    }
  },
}));
