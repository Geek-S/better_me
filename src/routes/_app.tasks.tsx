import { useState, useCallback, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Card, Title, Button, Input, Select, Radio, Modal, Divider, Switch } from 'animal-island-ui'
import { useData, CATEGORIES, XP_MAP, type Category, type Difficulty } from '#/lib/store'

export const Route = createFileRoute('/_app/tasks')({
  component: TasksPage,
})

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

function TasksPage() {
  const { data, addTask, updateTask, completeTask, uncompleteTask, deleteTask, todayStr } = useData()
  const [showModal, setShowModal] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const { fire, layer } = useConfetti()

  const tasks = [...data.tasks].sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31') || a.name.localeCompare(b.name))
  const pending = tasks.filter(t => !t.completed)
  const done = tasks.filter(t => t.completed)

  /* form */
  const [name, setName] = useState('')
  const [cat, setCat] = useState('study')
  const [diff, setDiff] = useState('easy')
  const [note, setNote] = useState('')
  const [formDate, setFormDate] = useState(todayStr)

  /* edit form */
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editCat, setEditCat] = useState('study')
  const [editDiff, setEditDiff] = useState('easy')
  const [editNote, setEditNote] = useState('')
  const [editDate, setEditDate] = useState(todayStr)

  const openEdit = (task: typeof pending[number]) => {
    setEditId(task.id)
    setEditName(task.name)
    setEditCat(task.category || 'study')
    setEditDiff(task.difficulty || 'easy')
    setEditNote(task.note ?? '')
    setEditDate(task.date || todayStr)
  }

  const submitEdit = () => {
    if (!editId || !editName.trim()) return
    updateTask(editId, { name: editName.trim(), category: editCat as Category, difficulty: editDiff as Difficulty, note: editNote.trim() || undefined, date: editDate })
    setEditId(null)
  }

  const submit = () => {
    if (!name.trim()) return
    addTask({ name: name.trim(), category: cat as Category, difficulty: diff as Difficulty, date: formDate, note: note.trim() || undefined })
    setName(''); setNote(''); setFormDate(todayStr); setShowModal(false)
  }

  return (
    <>
    {layer}
    <div className="page-enter" style={{ maxWidth: 720, margin: '0 auto', padding: '20px 16px' }}>
      <Title size="large" color="app-blue" style={{ marginBottom: 30 }}>📋 我的任务</Title>

      <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, color: '#9f927d' }}>
          共 {tasks.length} 个任务 · 待完成 {pending.length}
        </span>
      </div>

      <Divider type="line-teal" style={{ margin: '20px 0' }} />

      {/* Pending */}
      {pending.length > 0 && (
        <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
          {pending.map(task => (
            <Card key={task.id} style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  onClick={() => { completeTask(task.id); fire(); }}
                  style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    padding: '8px', margin: '-8px',
                  }}
                >
                  <Switch
                    size="small"
                    checked={false}
                    onChange={() => { /* handled by wrapper */ }}
                  />
                </span>
                <span style={{ fontSize: 22, lineHeight: 1 }}>{(CATEGORIES[task.category] ?? CATEGORIES.study).icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: '#725d42', fontSize: 15 }}>{task.name}</div>
                  {task.note && <div style={{ fontSize: 11, color: '#9f927d', marginTop: 2 }}>{task.note}</div>}
                  <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: task.date === todayStr ? '#19c8b9' : '#9f927d' }}>{task.date ? (task.date === todayStr ? '今天' : task.date) : '未设日期'}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 50,
                      background: task.difficulty === 'easy' ? '#e6f9f6' : task.difficulty === 'medium' ? 'rgba(247,205,103,0.2)' : 'rgba(252,115,109,0.15)',
                      color: task.difficulty === 'easy' ? '#19c8b9' : task.difficulty === 'medium' ? '#d4a030' : '#e05a5a',
                    }}>
                      {task.difficulty === 'easy' ? '简单' : task.difficulty === 'medium' ? '中等' : '困难'}
                    </span>
                  </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#d4a030', background: 'rgba(247,205,103,0.2)', padding: '2px 8px', borderRadius: 50 }}>
                  +{XP_MAP[task.difficulty]} XP
                </span>
                <button
                  onClick={() => openEdit(task)}
                  style={{ background: 'none', border: 'none', fontSize: 15, padding: 4, color: '#9f927d' }}
                >
                  ✏️
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  style={{ background: 'none', border: 'none', fontSize: 16, padding: 4, color: '#c4b89e' }}
                >
                  🗑️
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Completed */}
      {done.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <button
            onClick={() => setShowDone(!showDone)}
            style={{ background: 'none', border: 'none', fontSize: 13, color: '#9f927d', fontWeight: 600, padding: '4px 0' }}
          >
            {showDone ? '▾' : '▸'} 已完成 ({done.length})
          </button>
          {showDone && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {done.map(task => (
                <Card key={task.id} style={{ padding: '10px 14px', opacity: 0.55 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      onClick={() => uncompleteTask(task.id)}
                      style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        padding: '8px', margin: '-8px',
                      }}
                    >
                      <Switch size="small" checked onChange={() => { /* handled by wrapper */ }} />
                    </span>
                    <span style={{ fontSize: 18, opacity: 0.6 }}>{(CATEGORIES[task.category] ?? CATEGORIES.study).icon}</span>
                    <span style={{ flex: 1, fontSize: 13, color: '#9f927d', textDecoration: 'line-through' }}>{task.name}</span>
                    <button onClick={() => deleteTask(task.id)} style={{ background: 'none', border: 'none', fontSize: 14, color: '#c4b89e' }}>🗑️</button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Empty */}
      {tasks.length === 0 && (
        <Card type="dashed" style={{ textAlign: 'center', padding: '48px 20px', marginTop: 16 }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>📝</div>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#794f27' }}>还没有任务</p>
          <p style={{ fontSize: 13, color: '#9f927d', marginBottom: 16 }}>点击下方按钮添加新任务</p>
        </Card>
      )}

      {/* Add Task Button */}
      <div style={{ marginTop: 16 }}>
        <Button type="dashed" block size="large" onClick={() => setShowModal(true)}>
          + 添加新任务
        </Button>
      </div>

      {/* Add Task Modal */}
      <Modal
        open={showModal}
        title="✨ 新建任务"
        onClose={() => setShowModal(false)}
        onOk={submit}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8 }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>任务名称</p>
            <Input placeholder="输入任务名称…" value={name} onChange={e => setName(e.target.value)} allowClear />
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
              value={cat}
              onChange={v => setCat(v as string)}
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
              value={diff}
              onChange={v => setDiff(v as string)}
            />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>备注（可选）</p>
            <Input placeholder="添加备注…" value={note} onChange={e => setNote(e.target.value)} allowClear />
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
            <Input placeholder="输入任务名称…" value={editName} onChange={e => setEditName(e.target.value)} allowClear />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>日期</p>
            <input
              type="date"
              value={editDate}
              onChange={e => setEditDate(e.target.value)}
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
              value={editCat}
              onChange={v => setEditCat(v as string)}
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
              value={editDiff}
              onChange={v => setEditDiff(v as string)}
            />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>备注（可选）</p>
            <Input placeholder="添加备注…" value={editNote} onChange={e => setEditNote(e.target.value)} allowClear />
          </div>
        </div>
      </Modal>
    </div>
    </>
  )
}
