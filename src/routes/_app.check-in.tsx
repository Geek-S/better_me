import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Card, Title, Switch, Divider, Input, Modal, Button } from 'animal-island-ui'
import { useData, type Habit } from '#/lib/store'

export const Route = createFileRoute('/_app/check-in')({
  component: CheckInPage,
})

const EMOJI_OPTIONS = ['🌅', '💧', '🏃‍♀️', '📖', '🌙', '🧘', '🎵', '✍️', '🥗', '🧹', '💊', '🌿', '🎨', '📝', '🦷', '🛁', '🐶', '🌸']

const COLOR_OPTIONS = [
  { value: '#FBBF24', label: '金色' },
  { value: '#60A5FA', label: '蓝色' },
  { value: '#34D399', label: '绿色' },
  { value: '#818CF8', label: '紫色' },
  { value: '#A78BFA', label: '薰衣草' },
  { value: '#F472B6', label: '粉色' },
  { value: '#FB923C', label: '橙色' },
  { value: '#19c8b9', label: '青色' },
]

function CheckInPage() {
  const { data, checkHabit, addHabit, updateHabit, deleteHabit, todayStr } = useData()

  /* modal state */
  const [showAdd, setShowAdd] = useState(false)
  const [editHabit, setEditHabit] = useState<Habit | null>(null)
  const [viewRecord, setViewRecord] = useState<Habit | null>(null)
  const [showAllRecords, setShowAllRecords] = useState(false)

  /* form state */
  const [formName, setFormName] = useState('')
  const [formIcon, setFormIcon] = useState('🌅')
  const [formColor, setFormColor] = useState('#FBBF24')

  const openAdd = () => {
    setFormName(''); setFormIcon('🌅'); setFormColor('#FBBF24')
    setEditHabit(null); setShowAdd(true)
  }

  const openEdit = (habit: Habit) => {
    setFormName(habit.name); setFormIcon(habit.icon); setFormColor(habit.color)
    setEditHabit(habit); setShowAdd(true)
  }

  const submit = () => {
    if (!formName.trim()) return
    if (editHabit) {
      updateHabit(editHabit.id, { name: formName.trim(), icon: formIcon, color: formColor })
    } else {
      addHabit(formName.trim(), formIcon, formColor)
    }
    setShowAdd(false); setEditHabit(null)
  }

  /* week calendar */
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay() + 1)
  const dayNames = ['一', '二', '三', '四', '五', '六', '日']
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + i)
    const ds = d.toISOString().split('T')[0]
    return { date: ds, day: dayNames[i], num: d.getDate(), isToday: ds === todayStr }
  })

  const totalStreak = data.habits.reduce((s, h) => s + h.streak, 0)
  const completedToday = data.habits.filter(h => h.completedDates.includes(todayStr)).length

  return (
    <div className="page-enter" style={{ maxWidth: 720, margin: '0 auto', padding: '20px 16px' }}>
      <Title size="large" color="app-green" style={{ marginBottom: 30 }}>✅ 每日打卡</Title>
      <p style={{ fontSize: 13, color: '#9f927d', marginTop: 12, marginBottom: 16 }}>坚持每一天，成为更棒的自己</p>

      {/* Week calendar */}
      <Card pattern="default" style={{ padding: '12px 8px', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-around' }}>
          {days.map(d => (
            <div
              key={d.date}
              style={{
                textAlign: 'center', padding: '8px 4px', borderRadius: 16, flex: 1,
                background: d.isToday ? 'rgba(25,200,185,0.15)' : 'transparent',
                border: d.isToday ? '2px solid #19c8b9' : '2px solid transparent',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: d.isToday ? '#19c8b9' : '#9f927d' }}>
                {d.day}
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: d.isToday ? '#19c8b9' : '#725d42', marginTop: 2 }}>
                {d.num}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Stats */}
      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
        <Card color="app-teal" pattern="app-teal" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{completedToday}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>今日打卡</div>
        </Card>
        <Card color="app-orange" pattern="app-orange" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{totalStreak}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>总连续天数</div>
        </Card>
        <Card color="purple" pattern="purple" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{data.habits.length}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>习惯总数</div>
        </Card>
      </div>

      <Divider type="line-teal" style={{ margin: '24px 0' }} />

      {/* Habits */}
      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Title size="small" color="app-teal" style={{ marginBottom: 10 }}>我的习惯</Title>
          <button
            onClick={() => setShowAllRecords(true)}
            style={{
              background: 'rgba(25,200,185,0.1)', border: '1px solid #19c8b9', borderRadius: 8,
              fontSize: 12, fontWeight: 600, color: '#19c8b9', padding: '4px 12px', cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            📅 打卡记录
          </button>
        </div>
        <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
          {data.habits.map(habit => {
            const done = habit.completedDates.includes(todayStr)
            return (
              <div key={habit.id} className="habit-card">
                <Card
                  pattern={done ? 'app-green' : 'default'}
                  style={{
                    padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16,
                    border: done ? '2px solid #6fba2c' : undefined,
                  }}
                >
                  <div
                    onClick={() => checkHabit(habit.id)}
                    style={{
                      width: 52, height: 52, borderRadius: 18,
                      background: done ? `${habit.color}22` : 'rgba(247,243,223,0.6)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 26, position: 'relative', flexShrink: 0,
                      transition: 'all 0.3s ease', cursor: 'pointer',
                      transform: done ? 'scale(1.08)' : 'scale(1)',
                    }}
                  >
                    {habit.icon}
                    {done && <div style={{
                      position: 'absolute', top: -3, right: -3, width: 10, height: 10,
                      borderRadius: '50%', background: '#6fba2c',
                    }} />}
                  </div>

                  <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => checkHabit(habit.id)}>
                    <div style={{ fontWeight: 700, fontSize: 16, color: done ? '#5a9e1e' : '#725d42' }}>
                      {habit.name}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4, alignItems: 'center' }}>
                      {habit.streak > 0 && (
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#e59266' }}>
                          🔥 {habit.streak} 天
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: '#9f927d' }}>
                        累计 {habit.completedDates.length} 天
                      </span>
                    </div>
                  </div>

                  <Switch
                    size="small"
                    checked={done}
                    onChange={() => checkHabit(habit.id)}
                    checkedChildren="✓"
                    unCheckedChildren=""
                  />

                  <button
                    onClick={() => setViewRecord(habit)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, padding: 4, color: '#c4b89e' }}
                    title="打卡记录"
                  >
                    📅
                  </button>
                  <button
                    onClick={() => openEdit(habit)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, padding: 4, color: '#c4b89e' }}
                    title="编辑"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, padding: 4, color: '#c4b89e' }}
                    title="删除"
                  >
                    🗑️
                  </button>
                </Card>
              </div>
            )
          })}
        </div>

        {data.habits.length === 0 && (
          <Card type="dashed" style={{ textAlign: 'center', padding: '48px 20px', marginTop: 16 }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>🌱</div>
            <p style={{ fontSize: 16, fontWeight: 700, color: '#794f27' }}>还没有习惯</p>
            <p style={{ fontSize: 13, color: '#9f927d', marginBottom: 16 }}>点击下方按钮添加新习惯</p>
          </Card>
        )}
      </div>

      {/* Add Habit Button */}
      <div style={{ marginTop: 16 }}>
        <Button type="dashed" block size="large" onClick={openAdd}>
          + 添加新习惯
        </Button>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={showAdd}
        title={editHabit ? '✏️ 编辑习惯' : '🌟 新建习惯'}
        onClose={() => { setShowAdd(false); setEditHabit(null) }}
        onOk={submit}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8 }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>习惯名称</p>
            <Input placeholder="输入习惯名称…" value={formName} onChange={e => setFormName(e.target.value)} allowClear />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>图标</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {EMOJI_OPTIONS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => setFormIcon(emoji)}
                  style={{
                    width: 40, height: 40, borderRadius: 12, border: formIcon === emoji ? '2px solid #19c8b9' : '2px solid #e8e0cf',
                    background: formIcon === emoji ? 'rgba(25,200,185,0.12)' : 'rgba(247,243,223,0.5)',
                    fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>颜色</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {COLOR_OPTIONS.map(c => (
                <button
                  key={c.value}
                  onClick={() => setFormColor(c.value)}
                  style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: c.value,
                    border: formColor === c.value ? '3px solid #725d42' : '3px solid transparent',
                    cursor: 'pointer', transition: 'all 0.15s ease',
                    boxShadow: formColor === c.value ? `0 0 0 2px ${c.value}44` : 'none',
                  }}
                  title={c.label}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Check-in Records Modal */}
      <Modal
        open={viewRecord !== null}
        title={`📅 ${viewRecord?.icon ?? ''} ${viewRecord?.name ?? ''} 打卡记录`}
        onClose={() => setViewRecord(null)}
        onOk={() => setViewRecord(null)}
      >
        {viewRecord && (
          <div style={{ paddingTop: 8 }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1, textAlign: 'center', padding: 12, background: 'rgba(25,200,185,0.08)', borderRadius: 12 }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#19c8b9' }}>{viewRecord.completedDates.length}</div>
                <div style={{ fontSize: 11, color: '#9f927d' }}>累计打卡</div>
              </div>
              <div style={{ flex: 1, textAlign: 'center', padding: 12, background: 'rgba(229,146,102,0.08)', borderRadius: 12 }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#e59266' }}>{viewRecord.streak}</div>
                <div style={{ fontSize: 11, color: '#9f927d' }}>当前连续</div>
              </div>
            </div>
            {viewRecord.completedDates.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#9f927d', fontSize: 13, padding: 20 }}>还没有打卡记录</p>
            ) : (
              <div style={{ maxHeight: 300, overflow: 'auto' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {[...viewRecord.completedDates].sort().reverse().map(date => (
                    <span
                      key={date}
                      style={{
                        fontSize: 12, padding: '4px 10px', borderRadius: 8,
                        background: date === todayStr ? '#19c8b9' : 'rgba(247,243,223,0.8)',
                        color: date === todayStr ? '#fff' : '#725d42',
                        border: '1px solid #e8e0cf',
                      }}
                    >
                      {date}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* All Records Modal */}
      <Modal
        open={showAllRecords}
        title="📅 所有打卡记录"
        onClose={() => setShowAllRecords(false)}
        onOk={() => setShowAllRecords(false)}
      >
        <div style={{ paddingTop: 8, maxHeight: 400, overflow: 'auto' }}>
          {data.habits.filter(h => h.completedDates.length > 0).map(habit => (
            <div key={habit.id} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 18 }}>{habit.icon}</span>
                <span style={{ fontWeight: 700, fontSize: 14, color: '#725d42' }}>{habit.name}</span>
                <span style={{ fontSize: 11, color: '#9f927d' }}>累计 {habit.completedDates.length} 天</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {[...habit.completedDates].sort().reverse().map(date => (
                  <span
                    key={date}
                    style={{
                      fontSize: 11, padding: '3px 8px', borderRadius: 6,
                      background: date === todayStr ? '#19c8b9' : 'rgba(247,243,223,0.8)',
                      color: date === todayStr ? '#fff' : '#725d42',
                      border: '1px solid #e8e0cf',
                    }}
                  >
                    {date}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {data.habits.every(h => h.completedDates.length === 0) && (
            <p style={{ textAlign: 'center', color: '#9f927d', fontSize: 13, padding: 20 }}>还没有任何打卡记录</p>
          )}
        </div>
      </Modal>
    </div>
  )
}
