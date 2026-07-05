import { useState, useMemo } from 'react'

interface InlineCalendarProps {
  value: string          // YYYY-MM-DD
  onChange: (date: string) => void
  taskDates?: string[]   // dates that have tasks, for dot indicator
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Get Monday of the week containing date d */
function getMonday(d: Date): Date {
  const day = d.getDay() // 0=Sun
  const diff = day === 0 ? -6 : 1 - day
  const mon = new Date(d)
  mon.setDate(d.getDate() + diff)
  mon.setHours(0, 0, 0, 0)
  return mon
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export function InlineCalendar({ value, onChange, taskDates = [] }: InlineCalendarProps) {
  const todayStr = toISO(new Date())
  const dateSet = useMemo(() => new Set(taskDates), [taskDates])

  // offset = how many weeks shifted from today's week
  const [weekOffset, setWeekOffset] = useState(0)

  const baseMonday = useMemo(() => {
    const todayMon = getMonday(new Date())
    return addDays(todayMon, weekOffset * 7)
  }, [weekOffset])

  // Build 3 weeks: prev, current, next
  const weeks = useMemo(() => {
    return [-1, 0, 1].map(offset => {
      const monday = addDays(baseMonday, offset * 7)
      return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
    })
  }, [baseMonday])

  // Month label for current (middle) week
  const midDate = weeks[1][3] // Thursday of current week
  const monthLabel = `${midDate.getFullYear()}年${midDate.getMonth() + 1}月`

  const goToday = () => {
    setWeekOffset(0)
    onChange(todayStr)
  }

  return (
    <div style={{
      background: 'rgba(247,243,223,0.6)', border: '2px solid #c4b89e',
      borderRadius: 16, padding: '12px 8px 8px', userSelect: 'none',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', marginBottom: 6 }}>
        <button onClick={() => setWeekOffset(o => o - 1)} style={navBtn}>▲</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#794f27' }}>{monthLabel}</span>
          {weekOffset !== 0 && <button onClick={goToday} style={todayBtn}>今天</button>}
        </div>
        <button onClick={() => setWeekOffset(o => o + 1)} style={navBtn}>▼</button>
      </div>

      {/* Weekday headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: 2 }}>
        {WEEKDAYS.map((w, i) => (
          <div key={w} style={{
            fontSize: 11, fontWeight: 600, padding: '4px 0',
            color: i >= 5 ? '#e05a5a' : '#9f927d',
          }}>{w}</div>
        ))}
      </div>

      {/* 3 week rows */}
      {weeks.map((week, wi) => (
        <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
          {week.map((d, di) => {
            const dateStr = toISO(d)
            const isSelected = dateStr === value
            const isToday = dateStr === todayStr
            const hasTask = dateSet.has(dateStr)
            const isWeekend = di >= 5
            const isCurrentMonth = d.getMonth() === midDate.getMonth()

            return (
              <button
                key={di}
                onClick={() => onChange(dateStr)}
                style={{
                  position: 'relative',
                  width: '100%', aspectRatio: '1', borderRadius: 10,
                  border: isSelected ? '2px solid #19c8b9' : isToday ? '2px solid #f7cd67' : '2px solid transparent',
                  background: isSelected ? '#19c8b9' : 'transparent',
                  color: isSelected ? '#fff'
                    : !isCurrentMonth ? '#c4b89e'
                    : isWeekend ? '#e05a5a' : '#725d42',
                  fontSize: 13,
                  fontWeight: isSelected || isToday ? 700 : 500,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.15s ease',
                  fontFamily: 'inherit',
                }}
              >
                {d.getDate()}
                {hasTask && !isSelected && (
                  <span style={{
                    position: 'absolute', bottom: 3, left: '50%', transform: 'translateX(-50%)',
                    width: 4, height: 4, borderRadius: '50%', background: '#19c8b9',
                  }} />
                )}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

const navBtn: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer', fontSize: 14,
  color: '#9f927d', padding: '4px 8px', fontFamily: 'inherit',
}

const todayBtn: React.CSSProperties = {
  background: 'rgba(247,205,103,0.3)', border: '1px solid #f7cd67', borderRadius: 8,
  fontSize: 11, fontWeight: 600, color: '#d4a030', padding: '2px 8px', cursor: 'pointer',
  fontFamily: 'inherit',
}
