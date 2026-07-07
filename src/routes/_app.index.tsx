import { useState, useCallback, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Card, Title, Button, Input, Select, Radio, Switch, Time, Divider, Modal, Cursor } from 'animal-island-ui'
import { useData, CATEGORIES, XP_MAP, type Category, type Difficulty } from '#/lib/store'
import { UserSelector } from '#/components/UserSelector'

export const Route = createFileRoute('/_app/')({
  component: HomePage,
})

/* Confetti hook */
const EMOJIS = ['🎉', '✨', '⭐', '💖', '🌟', '🎊', '🍃', '🦋']
function useConfetti() {
  const [pieces, setPieces] = useState<{ id: number; emoji: string; x: number; delay: number }[]>([])
  const fire = useCallback(() => {
    setPieces(Array.from({ length: 12 }, (_, i) => ({
      id: Date.now() + i, emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      x: 5 + Math.random() * 90, delay: Math.random() * 0.4,
    })))
  }, [])
  useEffect(() => { if (pieces.length) { const t = setTimeout(() => setPieces([]), 2000); return () => clearTimeout(t) } }, [pieces])
  return { fire, layer: pieces.length > 0 && (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 999 }}>
      {pieces.map(p => <span key={p.id} className="confetti-piece" style={{ left: `${p.x}%`, top: -30, fontSize: 22, animationDelay: `${p.delay}s` }}>{p.emoji}</span>)}
    </div>
  )}
}

function HomePage() {
  const { data, profiles, currentUserId, currentLevel, nextLevel, progress, todayStr, completeTask, uncompleteTask, addTask, updateTask, updateUser } = useData()
  const { fire, layer } = useConfetti()

  const currentUser = profiles.find(p => p.id === currentUserId)
  const userName = currentUser?.name ?? ''

  const now = new Date()
  const greeting = now.getHours() < 6 ? '夜深了' : now.getHours() < 12 ? '早上好' : now.getHours() < 18 ? '下午好' : '晚上好'
  // List to render: today + upcoming tasks, sorted by task date (not creation time)
  const upcomingTasks = [...data.tasks]
    .filter(t => !t.date || t.date >= todayStr)
    .sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31') || a.name.localeCompare(b.name))
  const completed = upcomingTasks.filter(t => t.completed).length
  const total = upcomingTasks.length
  const streaks = data.habits.filter(h => h.completedDates.includes(todayStr)).length

  const [showForm, setShowForm] = useState(false)
  const [formName, setFormName] = useState('')
  const [formCat, setFormCat] = useState('study')
  const [formDiff, setFormDiff] = useState('easy')
  const [formNote, setFormNote] = useState('')
  const [formDate, setFormDate] = useState(todayStr)
  const [editName, setEditName] = useState(false)
  const [nameVal, setNameVal] = useState('')
  const [showSwitcher, setShowSwitcher] = useState(false)

  /* edit task */
  const [editId, setEditId] = useState<string | null>(null)
  const [editFormName, setEditFormName] = useState('')
  const [editFormCat, setEditFormCat] = useState('study')
  const [editFormDiff, setEditFormDiff] = useState('easy')
  const [editFormNote, setEditFormNote] = useState('')
  const [editFormDate, setEditFormDate] = useState(todayStr)

  const openEdit = (task: typeof upcomingTasks[number]) => {
    setEditId(task.id)
    setEditFormName(task.name)
    setEditFormCat(task.category || 'study')
    setEditFormDiff(task.difficulty || 'easy')
    setEditFormNote(task.note ?? '')
    setEditFormDate(task.date || todayStr)
  }

  const submitEdit = () => {
    if (!editId || !editFormName.trim()) return
    updateTask(editId, { name: editFormName.trim(), category: editFormCat as Category, difficulty: editFormDiff as Difficulty, note: editFormNote.trim() || undefined, date: editFormDate })
    setEditId(null)
  }

  const handleComplete = (id: string, wasDone: boolean) => {
    if (wasDone) uncompleteTask(id); else { completeTask(id); fire() }
  }
  const handleAdd = () => {
    if (!formName.trim()) return
    addTask({ name: formName.trim(), category: formCat as Category, difficulty: formDiff as Difficulty, date: formDate, note: formNote.trim() || undefined })
    setFormName(''); setFormNote(''); setFormDate(todayStr); setShowForm(false)
  }

  return (
    <>
    {showSwitcher && (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        width: '100vw', height: '100vh', zIndex: 1000,
        background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            background: '#fff', borderRadius: 24, padding: '32px 24px',
            maxWidth: 500, width: '90%', maxHeight: '80vh', overflow: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#794f27', margin: 0 }}>切换用户</h2>
              <button
                onClick={() => setShowSwitcher(false)}
                style={{
                  width: 32, height: 32, borderRadius: '50%', border: 'none',
                  background: 'rgba(0,0,0,0.06)', fontSize: 16,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                ×
              </button>
            </div>
            <UserSelector onClose={() => setShowSwitcher(false)} />
          </div>
        </div>
      </div>
    )}
    <Cursor>
    {layer}
    <div className="page-enter" style={{ maxWidth: 720, margin: '0 auto', padding: '20px 16px' }}>

      {/* Header + Time */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <p style={{ color: '#9f927d', fontSize: 13, marginBottom: 2 }}>{greeting}，</p>
          {editName ? (
            <Input
              size="large" value={nameVal}
              onChange={e => setNameVal(e.target.value)}
              onBlur={() => { if (nameVal.trim() && currentUserId) updateUser(currentUserId, { name: nameVal.trim() }); setEditName(false) }}
              onKeyDown={e => { if (e.key === 'Enter' && nameVal.trim() && currentUserId) updateUser(currentUserId, { name: nameVal.trim() }); if (e.key === 'Enter') setEditName(false) }}
              autoFocus
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1
                onClick={() => { setNameVal(userName); setEditName(true) }}
                style={{ fontSize: 26, fontWeight: 800, color: '#794f27', margin: 0 }}
              >
                {userName} ✨
              </h1>
              {currentUser && (
                <button
                  onClick={() => setShowSwitcher(true)}
                  style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: `${currentUser.color}33`, border: `2px solid ${currentUser.color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                  }}
                  title="切换用户"
                >
                  ⇄
                </button>
              )}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
            <span style={{ fontSize: 18 }}>🔥</span>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#e59266' }}>{streaks}</span>
            <span style={{ fontSize: 11, color: '#9f927d' }}>打卡中</span>
          </div>
        </div>
        <Time />
      </div>

      {/* Level Card */}
      <Card pattern="app-yellow" style={{ marginBottom: 16, padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', background: 'rgba(247,205,103,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30,
            border: '2px solid #f7cd67',
          }}>
            {currentLevel.emoji}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 18, color: '#794f27' }}>{currentLevel.name}</div>
            <div style={{ fontSize: 12, color: '#9f927d' }}>Lv.{currentLevel.level} · {data.totalXP} XP</div>
          </div>
          {nextLevel && (
            <div style={{ textAlign: 'right', fontSize: 12, color: '#9f927d' }}>
              <span>{nextLevel.emoji} {nextLevel.name}</span>
            </div>
          )}
        </div>
        <div className="xp-track">
          <div className="xp-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
        {nextLevel && (
          <p style={{ textAlign: 'center', fontSize: 11, color: '#9f927d', marginTop: 6, marginBottom: 0 }}>
            还需 {nextLevel.xp - data.totalXP} XP 到达 {nextLevel.name}
          </p>
        )}
      </Card>

      {/* Stats */}
      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
        <Card color="app-blue" pattern="app-blue" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{completed}/{total}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>任务进度</div>
        </Card>
        <Card color="app-pink" pattern="app-pink" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{data.totalXP}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>今日 XP</div>
        </Card>
        <Card color="app-teal" pattern="app-teal" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{Math.max(0, ...data.habits.map(h => h.streak))}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>最高连续</div>
        </Card>
      </div>

      <Divider type="wave-yellow" style={{ margin: '24px 0' }} />

      {/* Upcoming & Today's Tasks, sorted by task date */}
      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Title size="small" color="app-green" style={{ marginBottom: 30 }}>任务列表</Title>
          {upcomingTasks.length > 0 && (
            <span style={{
              background: '#e6f9f6', color: '#19c8b9', fontSize: 12, fontWeight: 700,
              padding: '2px 10px', borderRadius: 50,
            }}>
              {completed}/{total}
            </span>
          )}
        </div>

        {upcomingTasks.length === 0 ? (
          <Card type="dashed" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🌱</div>
            <p style={{ color: '#9f927d', marginBottom: 12 }}>还没有任务</p>
            <Button type="primary" onClick={() => setShowForm(true)}>添加第一个任务</Button>
          </Card>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {upcomingTasks.slice(0, 10).map(task => (
              <Card key={task.id} style={{
                padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12,
                opacity: task.completed ? 0.6 : 1,
                background: task.completed ? 'rgba(134,214,122,0.1)' : undefined,
              }}>
                <span
                  onClick={() => handleComplete(task.id, task.completed)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    padding: '8px', margin: '-8px',
                  }}
                >
                  <Switch
                    size="small"
                    checked={task.completed}
                    onChange={() => { /* handled by wrapper */ }}
                    checkedChildren="✓"
                  />
                </span>
                <span style={{ fontSize: 20, lineHeight: 1 }}>{(CATEGORIES[task.category] ?? CATEGORIES.study).icon}</span>
                <span style={{
                  flex: 1, fontSize: 14, fontWeight: 500, color: '#725d42',
                  textDecoration: task.completed ? 'line-through' : 'none',
                  opacity: task.completed ? 0.5 : 1,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  {task.name}
                  {task.date && (
                    <span style={{
                      fontSize: 10, fontWeight: 600, color: task.date === todayStr ? '#19c8b9' : '#9f927d',
                      background: task.date === todayStr ? '#e6f9f6' : 'rgba(247,243,223,0.8)', padding: '1px 6px', borderRadius: 6,
                    }}>
                      {task.date === todayStr ? '今天' : task.date.slice(5)}
                    </span>
                  )}
                </span>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 50,
                  background: task.difficulty === 'easy' ? '#e6f9f6' : task.difficulty === 'medium' ? 'rgba(247,205,103,0.2)' : 'rgba(252,115,109,0.15)',
                  color: task.difficulty === 'easy' ? '#19c8b9' : task.difficulty === 'medium' ? '#d4a030' : '#e05a5a',
                }}>
                  +{XP_MAP[task.difficulty] ?? 0}
                </span>
                <button
                  onClick={() => openEdit(task)}
                  style={{ background: 'none', border: 'none', fontSize: 14, padding: 2, color: '#9f927d' }}
                >
                  ✏️
                </button>
              </Card>
            ))}
            {upcomingTasks.length > 10 && (
              <Link to="/tasks" style={{ textAlign: 'center', fontSize: 13, color: '#19c8b9', fontWeight: 600, marginTop: 4 }}>
                查看全部 {upcomingTasks.length} 个任务 →
              </Link>
            )}
          </div>
        )}
      </div>

      {/* All done celebration */}
      {completed === total && total > 0 && (
        <Card color="app-yellow" pattern="app-yellow" style={{ marginTop: 16, textAlign: 'center', padding: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🎉</div>
          <p style={{ fontSize: 18, fontWeight: 800, color: '#794f27', margin: 0 }}>太棒了！</p>
          <p style={{ fontSize: 13, color: '#725d42', margin: '4px 0 0' }}>所有任务全部完成！</p>
        </Card>
      )}

      <Divider type="line-teal" style={{ margin: '24px 0' }} />

      {/* Add Task Button */}
      <div style={{ marginTop: 16 }}>
        <Button type="dashed" block size="large" onClick={() => setShowForm(true)}>
          + 添加新任务
        </Button>
      </div>

      <Modal
        open={showForm}
        title="✨ 新建任务"
        onClose={() => setShowForm(false)}
        onOk={handleAdd}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8 }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>任务名称</p>
            <Input placeholder="输入任务名称…" value={formName} onChange={e => setFormName(e.target.value)} allowClear />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>日期</p>
            <input
              type="date"
              value={formDate}
              onChange={e => setFormDate(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 12, border: '2px solid #c4b89e',
                background: 'rgba(247,243,223,0.6)', fontSize: 14, color: '#725d42',
                fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>类别</p>
            <Select
              value={formCat}
              onChange={v => setFormCat(v as string)}
              options={Object.entries(CATEGORIES).map(([k, c]) => ({ key: k, label: `${c.icon} ${c.label}` }))}
            />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>难度</p>
            <Radio
              options={[
                { label: '🟢 简单 +10', value: 'easy' },
                { label: '🟡 中等 +25', value: 'medium' },
                { label: '🔴 困难 +50', value: 'hard' },
              ]}
              value={formDiff}
              onChange={v => setFormDiff(v as string)}
            />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>备注（可选）</p>
            <Input placeholder="添加备注…" value={formNote} onChange={e => setFormNote(e.target.value)} allowClear />
          </div>
        </div>
      </Modal>

      {/* Edit Task Modal */}
      <Modal
        open={editId !== null}
        title="✏️ 编辑任务"
        onClose={() => setEditId(null)}
        onOk={submitEdit}
      >
        <div key={editId} style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8 }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>任务名称</p>
            <Input placeholder="输入任务名称…" value={editFormName} onChange={e => setEditFormName(e.target.value)} allowClear />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>日期</p>
            <input
              type="date"
              value={editFormDate}
              onChange={e => setEditFormDate(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 12, border: '2px solid #c4b89e',
                background: 'rgba(247,243,223,0.6)', fontSize: 14, color: '#725d42',
                fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>类别</p>
            <Select
              value={editFormCat}
              onChange={v => setEditFormCat(v as string)}
              options={Object.entries(CATEGORIES).map(([k, c]) => ({ key: k, label: `${c.icon} ${c.label}` }))}
            />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>难度</p>
            <Radio
              options={[
                { label: '🟢 简单 +10', value: 'easy' },
                { label: '🟡 中等 +25', value: 'medium' },
                { label: '🔴 困难 +50', value: 'hard' },
              ]}
              value={editFormDiff}
              onChange={v => setEditFormDiff(v as string)}
            />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>备注（可选）</p>
            <Input placeholder="添加备注…" value={editFormNote} onChange={e => setEditFormNote(e.target.value)} allowClear />
          </div>
        </div>
      </Modal>

    </div>
    </Cursor>
    </>
  )
}
