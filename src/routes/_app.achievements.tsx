import { createFileRoute } from '@tanstack/react-router'
import { Card, Title, Divider, Table } from 'animal-island-ui'
import { useData, LEVELS, BADGES } from '#/lib/store'

export const Route = createFileRoute('/_app/achievements')({
  component: AchievementsPage,
})

const BADGE_COLORS = [
  'app-pink', 'purple', 'app-blue', 'app-yellow', 'app-orange', 'app-teal',
  'app-green', 'app-red', 'lime-green', 'yellow-green', 'brown', 'warm-peach-pink',
] as const

function AchievementsPage() {
  const { data, currentLevel, nextLevel, progress } = useData()
  const earnedCount = data.badges.length
  const completedCount = data.tasks.filter(t => t.completed).length

  const tableColumns = [
    { title: '等级', dataIndex: 'emoji', key: 'emoji', width: 60 },
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '经验值', dataIndex: 'xp', key: 'xp', width: 80 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  ]

  const tableData = LEVELS.map(l => ({
    key: l.level,
    emoji: l.emoji,
    name: `${l.name} (Lv.${l.level})`,
    xp: `${l.xp} XP`,
    status: data.totalXP >= l.xp ? '✅ 已达成' : '🔒',
  }))

  return (
    <div className="page-enter" style={{ maxWidth: 720, margin: '0 auto', padding: '20px 16px' }}>
      <Title size="large" color="app-yellow" style={{ marginBottom: 30 }}>🏆 成就殿堂</Title>
      <p style={{ fontSize: 13, color: '#9f927d', marginTop: 12, marginBottom: 16 }}>每一份坚持，都值得骄傲</p>

      {/* Level Card */}
      <Card pattern="app-yellow" style={{ padding: 24, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'rgba(247,205,103,0.25)', border: '3px solid #f7cd67',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34,
          }}>
            {currentLevel.emoji}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 20, color: '#794f27' }}>{currentLevel.name}</div>
            <div style={{ fontSize: 13, color: '#9f927d', marginTop: 2 }}>Lv.{currentLevel.level} · {data.totalXP} XP</div>
          </div>
          {nextLevel && (
            <div style={{ textAlign: 'right', fontSize: 12, color: '#9f927d' }}>
              <div>下一级</div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#725d42' }}>{nextLevel.emoji} {nextLevel.name}</div>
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
        <Card color="purple" pattern="purple" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{currentLevel.level}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>当前等级</div>
        </Card>
        <Card color="app-pink" pattern="app-pink" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{earnedCount}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>已获徽章</div>
        </Card>
        <Card color="app-teal" pattern="app-teal" style={{ padding: '14px 8px', textAlign: 'center' }}>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{completedCount}</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>完成任务</div>
        </Card>
      </div>

      <Divider type="wave-yellow" style={{ margin: '24px 0' }} />

      {/* Badges */}
      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Title size="small" color="app-pink" style={{ marginBottom: 30 }}>徽章收集</Title>
          <span style={{
            fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 50,
            background: 'rgba(248,166,178,0.15)', color: '#e06880',
          }}>
            {earnedCount}/{BADGES.length}
          </span>
        </div>

        <div className="stagger" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          {BADGES.map((badge, i) => {
            const earned = data.badges.includes(badge.id)
            const color = BADGE_COLORS[i % BADGE_COLORS.length]
            return (
              <Card
                key={badge.id}
                color={earned ? color : 'default'}
                pattern={earned ? color : 'none'}
                style={{
                  padding: '16px 8px', textAlign: 'center',
                  opacity: earned ? 1 : 0.4,
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 6, filter: earned ? 'none' : 'grayscale(1)' }}>
                  {badge.icon}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{badge.title}</div>
                <div style={{ fontSize: 9, opacity: 0.8 }}>{badge.desc}</div>
              </Card>
            )
          })}
        </div>
      </div>

      <Divider type="line-teal" style={{ margin: '24px 0' }} />

      {/* Level milestones */}
      <div style={{ marginTop: 16 }}>
        <Title size="small" color="app-orange" style={{ marginBottom: 30 }}>🗺️ 成长之路</Title>
        <div style={{ marginTop: 12 }}>
          <Table
            columns={tableColumns}
            dataSource={tableData}
          />
        </div>
      </div>
    </div>
  )
}
