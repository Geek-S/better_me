import initSqlJs, { type Database } from 'sql.js';
import { loadDbFile, saveDbFile } from './db-server';

/* ============================== Schema ============================== */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  avatar TEXT NOT NULL,
  color TEXT NOT NULL,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_settings (
  userId TEXT PRIMARY KEY,
  totalXP INTEGER NOT NULL DEFAULT 0,
  badges TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  date TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  important INTEGER NOT NULL DEFAULT 0,
  note TEXT
);

CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  completedDates TEXT NOT NULL DEFAULT '[]',
  streak INTEGER NOT NULL DEFAULT 0
);
`;

/* ============================== Database ============================== */

let db: Database | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

export async function initDB(): Promise<void> {
  const SQL = await initSqlJs({ locateFile: (file: string) => `/${file}` });
  const existing = await loadDbFile();
  if (existing && existing.length > 0) {
    db = new SQL.Database(new Uint8Array(existing));
  } else {
    db = new SQL.Database();
  }
  db.run('PRAGMA journal_mode=WAL');
  db.run(SCHEMA);
}

function persist() {
  if (!db) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (!db) return;
    const data = db.export();
    saveDbFile({ data: Array.from(data) }).catch(() => { /* ignore */ });
  }, 300);
}

function getDb(): Database {
  if (!db) throw new Error('Database not initialized');
  return db;
}

/** Sanitize params: sql.js rejects undefined. Convert undefined→'' for strings, keep numbers/null as-is */
function sanitize(params: unknown[]): (string | number | null)[] {
  return params.map(v => {
    if (v === undefined) return '';
    if (v === null) return null;
    return v as string | number;
  });
}

/* ============================== Profiles ============================== */

export interface ProfileRow {
  id: string; name: string; avatar: string; color: string; createdAt: string;
}

export function getProfiles(): ProfileRow[] {
  const rows = getDb().exec('SELECT * FROM profiles ORDER BY createdAt');
  if (!rows.length) return [];
  return rows[0].values.map(r => ({
    id: r[0] as string, name: r[1] as string, avatar: r[2] as string,
    color: r[3] as string, createdAt: r[4] as string,
  }));
}

export function insertProfile(p: ProfileRow): void {
  getDb().run('INSERT INTO profiles (id,name,avatar,color,createdAt) VALUES (?,?,?,?,?)',
    sanitize([p.id, p.name, p.avatar, p.color, p.createdAt]));
  persist();
}

export function updateProfile(id: string, updates: Partial<Pick<ProfileRow, 'name' | 'avatar' | 'color'>>): void {
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (updates.name !== undefined) { sets.push('name=?'); vals.push(updates.name); }
  if (updates.avatar !== undefined) { sets.push('avatar=?'); vals.push(updates.avatar); }
  if (updates.color !== undefined) { sets.push('color=?'); vals.push(updates.color); }
  if (!sets.length) return;
  vals.push(id);
  getDb().run(`UPDATE profiles SET ${sets.join(',')} WHERE id=?`, sanitize(vals));
  persist();
}

export function deleteProfile(id: string): void {
  getDb().run('DELETE FROM profiles WHERE id=?', sanitize([id]));
  getDb().run('DELETE FROM tasks WHERE userId=?', sanitize([id]));
  getDb().run('DELETE FROM habits WHERE userId=?', sanitize([id]));
  getDb().run('DELETE FROM user_settings WHERE userId=?', sanitize([id]));
  persist();
}

/* ============================== User Settings ============================== */

export function getUserSettings(userId: string): { totalXP: number; badges: string[] } {
  const rows = getDb().exec('SELECT totalXP, badges FROM user_settings WHERE userId=?', sanitize([userId]));
  if (!rows.length) return { totalXP: 0, badges: [] };
  return { totalXP: rows[0].values[0][0] as number, badges: JSON.parse(rows[0].values[0][1] as string) };
}

export function setUserSettings(userId: string, totalXP: number, badges: string[]): void {
  getDb().run('INSERT OR REPLACE INTO user_settings (userId,totalXP,badges) VALUES (?,?,?)',
    sanitize([userId, totalXP, JSON.stringify(badges)]));
  persist();
}

/* ============================== Tasks ============================== */

export interface TaskRow {
  id: string; userId: string; name: string; category: string;
  difficulty: string; completed: boolean; date: string;
  createdAt: string; important: boolean; note: string | null;
}

function taskFromRow(r: unknown[]): TaskRow {
  return {
    id: r[0] as string, userId: r[1] as string, name: r[2] as string,
    category: r[3] as string, difficulty: r[4] as string,
    completed: !!(r[5] as number), date: r[6] as string,
    createdAt: r[7] as string, important: !!(r[8] as number),
    note: r[9] as string | null,
  };
}

export function getTasks(userId: string): TaskRow[] {
  const rows = getDb().exec('SELECT * FROM tasks WHERE userId=? ORDER BY date DESC, createdAt DESC', sanitize([userId]));
  if (!rows.length) return [];
  return rows[0].values.map(taskFromRow);
}

export function insertTask(t: TaskRow): void {
  getDb().run('INSERT INTO tasks (id,userId,name,category,difficulty,completed,date,createdAt,important,note) VALUES (?,?,?,?,?,0,?,?,0,?)',
    sanitize([t.id, t.userId, t.name, t.category, t.difficulty, t.date, t.createdAt, t.note ?? null]));
  persist();
}

export function updateTaskCompleted(id: string, completed: boolean, xpDelta: number, userId: string): void {
  getDb().run('UPDATE tasks SET completed=? WHERE id=?', sanitize([completed ? 1 : 0, id]));
  // adjust XP
  const settings = getUserSettings(userId);
  const newXP = Math.max(0, settings.totalXP + xpDelta);
  setUserSettings(userId, newXP, settings.badges);
  persist();
}

export function deleteTaskById(id: string): void {
  getDb().run('DELETE FROM tasks WHERE id=?', sanitize([id]));
  persist();
}

export function updateTaskFields(id: string, updates: Partial<Pick<TaskRow, 'name' | 'category' | 'difficulty' | 'note' | 'date'>>): void {
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (updates.name !== undefined) { sets.push('name=?'); vals.push(updates.name); }
  if (updates.category !== undefined) { sets.push('category=?'); vals.push(updates.category); }
  if (updates.difficulty !== undefined) { sets.push('difficulty=?'); vals.push(updates.difficulty); }
  if (updates.note !== undefined) { sets.push('note=?'); vals.push(updates.note); }
  if (updates.date !== undefined) { sets.push('date=?'); vals.push(updates.date); }
  if (!sets.length) return;
  vals.push(id);
  getDb().run(`UPDATE tasks SET ${sets.join(',')} WHERE id=?`, sanitize(vals));
  persist();
}

export function updateTaskImportant(id: string, important: boolean): void {
  getDb().run('UPDATE tasks SET important=? WHERE id=?', sanitize([important ? 1 : 0, id]));
  persist();
}

/* ============================== Habits ============================== */

export interface HabitRow {
  id: string; userId: string; name: string; icon: string;
  color: string; completedDates: string[]; streak: number;
}

export function getHabits(userId: string): HabitRow[] {
  const rows = getDb().exec('SELECT * FROM habits WHERE userId=?', sanitize([userId]));
  if (!rows.length) return [];
  return rows[0].values.map(r => ({
    id: r[0] as string, userId: r[1] as string, name: r[2] as string,
    icon: r[3] as string, color: r[4] as string,
    completedDates: JSON.parse(r[5] as string),
    streak: r[6] as number,
  }));
}

export function insertHabit(h: HabitRow): void {
  getDb().run('INSERT INTO habits (id,userId,name,icon,color,completedDates,streak) VALUES (?,?,?,?,?,?,0)',
    sanitize([h.id, h.userId, h.name, h.icon, h.color, JSON.stringify([])]));
  persist();
}

export function updateHabitFields(id: string, updates: Partial<Pick<HabitRow, 'name' | 'icon' | 'color'>>): void {
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (updates.name !== undefined) { sets.push('name=?'); vals.push(updates.name); }
  if (updates.icon !== undefined) { sets.push('icon=?'); vals.push(updates.icon); }
  if (updates.color !== undefined) { sets.push('color=?'); vals.push(updates.color); }
  if (!sets.length) return;
  vals.push(id);
  getDb().run(`UPDATE habits SET ${sets.join(',')} WHERE id=?`, sanitize(vals));
  persist();
}

export function updateHabitCheck(id: string, completedDates: string[], streak: number): void {
  getDb().run('UPDATE habits SET completedDates=?, streak=? WHERE id=?',
    sanitize([JSON.stringify(completedDates), streak, id]));
  persist();
}

export function deleteHabitById(id: string): void {
  getDb().run('DELETE FROM habits WHERE id=?', sanitize([id]));
  persist();
}
