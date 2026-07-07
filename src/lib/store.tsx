import { useState, useEffect, createContext, useContext, useCallback, type ReactNode } from 'react';
import * as db from './db';

/* ============================== Types ============================== */

export type Category = 'study' | 'exercise' | 'read' | 'chore' | 'create' | 'social';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Task {
  id: string;
  name: string;
  category: Category;
  difficulty: Difficulty;
  completed: boolean;
  date: string;
  createdAt: string;
  important: boolean;
  note?: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  completedDates: string[];
  streak: number;
}

export interface AppData {
  tasks: Task[];
  habits: Habit[];
  totalXP: number;
  badges: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  color: string;
  createdAt: string;
}

/* ============================== Constants ============================== */

export const CATEGORIES: Record<Category, { label: string; icon: string; color: string }> = {
  study:    { label: '学习', icon: '📚', color: '#818CF8' },
  exercise: { label: '运动', icon: '🏃‍♀️', color: '#34D399' },
  read:     { label: '阅读', icon: '📖', color: '#60A5FA' },
  chore:    { label: '家务', icon: '🧹', color: '#FBBF24' },
  create:   { label: '创作', icon: '🎨', color: '#F472B6' },
  social:   { label: '社交', icon: '💬', color: '#FB923C' },
};

export const XP_MAP: Record<Difficulty, number> = { easy: 10, medium: 25, hard: 50 };

export const LEVELS = [
  { level: 1, name: '小种子', emoji: '🌱', xp: 0 },
  { level: 2, name: '小花苞', emoji: '🌷', xp: 100 },
  { level: 3, name: '小花朵', emoji: '🌸', xp: 300 },
  { level: 4, name: '小星星', emoji: '🌟', xp: 600 },
  { level: 5, name: '小月亮', emoji: '🌙', xp: 1200 },
  { level: 6, name: '小太阳', emoji: '☀️', xp: 2400 },
  { level: 7, name: '小皇冠', emoji: '👑', xp: 4000 },
];

export const BADGES = [
  { id: 'first-task',     title: '迈出第一步', desc: '完成第一个任务',        icon: '🎯' },
  { id: 'ten-tasks',      title: '小能手',     desc: '累计完成 10 个任务',    icon: '💪' },
  { id: 'fifty-tasks',    title: '超级达人',   desc: '累计完成 50 个任务',    icon: '🏆' },
  { id: 'streak-3',       title: '三天打鱼',   desc: '连续打卡 3 天',         icon: '🔥' },
  { id: 'streak-7',       title: '一周坚持',   desc: '连续打卡 7 天',         icon: '⚡' },
  { id: 'streak-30',      title: '月度之星',   desc: '连续打卡 30 天',        icon: '🌟' },
  { id: 'all-categories', title: '全能选手',   desc: '完成所有类别的任务',    icon: '🎭' },
  { id: 'level-3',        title: '含苞待放',   desc: '达到等级 3',            icon: '🌸' },
  { id: 'level-5',        title: '皓月当空',   desc: '达到等级 5',            icon: '🌙' },
  { id: 'level-7',        title: '加冕为王',   desc: '达到最高等级',          icon: '👑' },
  { id: 'night-owl',      title: '夜猫子',     desc: '在晚上 10 点后完成任务', icon: '🦉' },
  { id: 'early-bird',     title: '早起鸟儿',   desc: '在早上 7 点前打卡',     icon: '🐦' },
];

/* ============================== Defaults ============================== */

const today = () => new Date().toISOString().split('T')[0];

const ACTIVE_KEY = 'sg-active-user';

const DEFAULT_HABITS = [
  { name: '早起',   icon: '🌅', color: '#FBBF24' },
  { name: '喝水',   icon: '💧', color: '#60A5FA' },
  { name: '运动',   icon: '🏃‍♀️', color: '#34D399' },
  { name: '阅读',   icon: '📖', color: '#818CF8' },
  { name: '早睡',   icon: '🌙', color: '#A78BFA' },
];

/* ============================== Store ============================== */

const EMPTY_DATA: AppData = { tasks: [], habits: [], totalXP: 0, badges: [] };

const Ctx = createContext<{
  ready: boolean;
  profiles: UserProfile[];
  currentUserId: string | null;
  data: AppData;
  currentLevel: typeof LEVELS[number];
  nextLevel: typeof LEVELS[number] | null;
  progress: number;
  todayTasks: Task[];
  todayStr: string;
  switchUser: (id: string) => void;
  addUser: (name: string, avatar: string, color: string) => void;
  updateUser: (id: string, updates: Partial<Pick<UserProfile, 'name' | 'avatar' | 'color'>>) => void;
  deleteUser: (id: string) => void;
  addXP: (amount: number) => void;
  addTask: (t: Omit<Task, 'id' | 'completed' | 'createdAt' | 'important'>) => void;
  updateTask: (id: string, updates: Partial<Pick<Task, 'name' | 'category' | 'difficulty' | 'note' | 'date'>>) => void;
  completeTask: (id: string) => void;
  uncompleteTask: (id: string) => void;
  deleteTask: (id: string) => void;
  toggleImportant: (id: string) => void;
  checkHabit: (id: string) => void;
  addHabit: (name: string, icon: string, color: string) => void;
  updateHabit: (id: string, updates: Partial<Pick<Habit, 'name' | 'icon' | 'color'>>) => void;
  deleteHabit: (id: string) => void;
  setUserName: (name: string) => void;
} | null>(null);

function useStore() {
  const [ready, setReady] = useState(false);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [data, setData] = useState<AppData>({ ...EMPTY_DATA });

  // Init database
  useEffect(() => {
    db.initDB().then(() => {
      const ps = db.getProfiles();
      setProfiles(ps);
      const activeId = localStorage.getItem(ACTIVE_KEY);
      if (activeId && ps.some(p => p.id === activeId)) {
        setCurrentUserId(activeId);
        setData(loadUserData(activeId));
      }
      setReady(true);
    });
  }, []);

  function loadUserData(userId: string): AppData {
    const tasks = db.getTasks(userId).map(t => ({
      id: t.id, name: t.name, category: t.category as Category,
      difficulty: t.difficulty as Difficulty, completed: t.completed,
      date: t.date, createdAt: t.createdAt, important: t.important,
      note: t.note ?? undefined,
    }));
    const habits = db.getHabits(userId).map(h => ({
      id: h.id, name: h.name, icon: h.icon, color: h.color,
      completedDates: h.completedDates, streak: h.streak,
    }));
    const settings = db.getUserSettings(userId);
    return { tasks, habits, totalXP: settings.totalXP, badges: settings.badges };
  }

  function refreshData() {
    if (!currentUserId) return;
    setData(loadUserData(currentUserId));
  }

  /* --- derived --- */
  const currentLevel = [...LEVELS].reverse().find(l => data.totalXP >= l.xp) ?? LEVELS[0];
  const nextLevel    = LEVELS.find(l => l.xp > data.totalXP) ?? null;
  const progress     = nextLevel
    ? ((data.totalXP - currentLevel.xp) / (nextLevel.xp - currentLevel.xp)) * 100
    : 100;
  const todayStr     = today();
  const todayTasks   = [...data.tasks]
    .filter(t => t.date === todayStr)
    .sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31') || a.createdAt.localeCompare(b.createdAt));

  /* --- user management --- */

  const switchUser = useCallback((id: string) => {
    const ps = db.getProfiles();
    if (!ps.some(p => p.id === id)) return;
    setCurrentUserId(id);
    setData(loadUserData(id));
    try { localStorage.setItem(ACTIVE_KEY, id); } catch { /* ignore */ }
  }, []);

  const addUser = useCallback((name: string, avatar: string, color: string) => {
    const id = crypto.randomUUID();
    const profile: UserProfile = { id, name, avatar, color, createdAt: new Date().toISOString() };
    db.insertProfile(profile);
    // init default habits
    DEFAULT_HABITS.forEach(h => {
      db.insertHabit({ id: crypto.randomUUID(), userId: id, name: h.name, icon: h.icon, color: h.color, completedDates: [], streak: 0 });
    });
    db.setUserSettings(id, 0, []);
    setProfiles(db.getProfiles());
    setCurrentUserId(id);
    setData(loadUserData(id));
    try { localStorage.setItem(ACTIVE_KEY, id); } catch { /* ignore */ }
  }, []);

  const updateUser = useCallback((id: string, updates: Partial<Pick<UserProfile, 'name' | 'avatar' | 'color'>>) => {
    db.updateProfile(id, updates);
    setProfiles(db.getProfiles());
  }, []);

  const deleteUser = useCallback((id: string) => {
    db.deleteProfile(id);
    const ps = db.getProfiles();
    setProfiles(ps);
    if (currentUserId === id) {
      const next = ps[0];
      if (next) {
        setCurrentUserId(next.id);
        setData(loadUserData(next.id));
        try { localStorage.setItem(ACTIVE_KEY, next.id); } catch { /* ignore */ }
      } else {
        setCurrentUserId(null);
        setData({ ...EMPTY_DATA });
        try { localStorage.removeItem(ACTIVE_KEY); } catch { /* ignore */ }
      }
    }
  }, [currentUserId]);

  /* --- data actions --- */

  const addXP = useCallback((amount: number) => {
    if (!currentUserId) return;
    const settings = db.getUserSettings(currentUserId);
    db.setUserSettings(currentUserId, settings.totalXP + amount, settings.badges);
    refreshData();
  }, [currentUserId]);

  const addTask = useCallback((t: Omit<Task, 'id' | 'completed' | 'createdAt' | 'important'>) => {
    if (!currentUserId) return;
    db.insertTask({
      id: crypto.randomUUID(), userId: currentUserId, name: t.name,
      category: t.category, difficulty: t.difficulty, completed: false,
      date: t.date, createdAt: new Date().toISOString(), important: false,
      note: t.note ?? null,
    });
    refreshData();
  }, [currentUserId]);

  const updateTask = useCallback((id: string, updates: Partial<Pick<Task, 'name' | 'category' | 'difficulty' | 'note' | 'date'>>) => {
    db.updateTaskFields(id, {
      name: updates.name,
      category: updates.category,
      difficulty: updates.difficulty,
      note: updates.note === undefined ? undefined : (updates.note ?? null),
      date: updates.date,
    });
    refreshData();
  }, [currentUserId]);

  const completeTask = useCallback((id: string) => {
    if (!currentUserId) return;
    const task = data.tasks.find(t => t.id === id);
    if (!task || task.completed) return;
    db.updateTaskCompleted(id, true, XP_MAP[task.difficulty], currentUserId);
    refreshData();
  }, [currentUserId, data.tasks]);

  const uncompleteTask = useCallback((id: string) => {
    if (!currentUserId) return;
    const task = data.tasks.find(t => t.id === id);
    if (!task || !task.completed) return;
    db.updateTaskCompleted(id, false, -XP_MAP[task.difficulty], currentUserId);
    refreshData();
  }, [currentUserId, data.tasks]);

  const deleteTask = useCallback((id: string) => {
    db.deleteTaskById(id);
    refreshData();
  }, [currentUserId]);

  const toggleImportant = useCallback((id: string) => {
    const task = data.tasks.find(t => t.id === id);
    if (!task) return;
    db.updateTaskImportant(id, !task.important);
    refreshData();
  }, [data.tasks]);

  const checkHabit = useCallback((id: string) => {
    const habit = data.habits.find(h => h.id === id);
    if (!habit) return;
    const d = today();
    let completedDates: string[];
    let streak: number;
    if (habit.completedDates.includes(d)) {
      completedDates = habit.completedDates.filter(x => x !== d);
      streak = Math.max(0, habit.streak - 1);
    } else {
      completedDates = [...habit.completedDates, d];
      streak = habit.streak + 1;
    }
    db.updateHabitCheck(id, completedDates, streak);
    refreshData();
  }, [data.habits]);

  const addHabit = useCallback((name: string, icon: string, color: string) => {
    if (!currentUserId) return;
    db.insertHabit({ id: crypto.randomUUID(), userId: currentUserId, name, icon, color, completedDates: [], streak: 0 });
    refreshData();
  }, [currentUserId]);

  const updateHabit = useCallback((id: string, updates: Partial<Pick<Habit, 'name' | 'icon' | 'color'>>) => {
    db.updateHabitFields(id, updates);
    refreshData();
  }, [currentUserId]);

  const deleteHabit = useCallback((id: string) => {
    db.deleteHabitById(id);
    refreshData();
  }, [currentUserId]);

  const setUserName = useCallback((name: string) => {
    if (!currentUserId) return;
    db.updateProfile(currentUserId, { name });
    setProfiles(db.getProfiles());
  }, [currentUserId]);

  return {
    ready, profiles, currentUserId, data, currentLevel, nextLevel, progress, todayTasks, todayStr,
    switchUser, addUser, updateUser, deleteUser,
    addXP, addTask, updateTask, completeTask, uncompleteTask, deleteTask, toggleImportant,
    checkHabit, addHabit, updateHabit, deleteHabit, setUserName,
  };
}

export function DataProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStore()}>{children}</Ctx.Provider>;
}

export function useData() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useData must be inside <DataProvider>');
  return ctx;
}
