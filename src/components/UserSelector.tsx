import { useState } from 'react'
import { Card, Input, Modal } from 'animal-island-ui'
import { useData, type UserProfile } from '#/lib/store'

const AVATARS = ['🐱', '🐶', '🐰', '🦊', '🐼', '🐨', '🦁', '🐯', '🐸', '🦋', '🌸', '🌟', '🎀', '🍓', '🧸', '🦄']
const COLORS = ['#F472B6', '#818CF8', '#60A5FA', '#34D399', '#FBBF24', '#FB923C', '#A78BFA', '#19c8b9']

export function UserSelector({ onClose }: { onClose?: () => void }) {
  const { profiles, currentUserId, switchUser, addUser, deleteUser } = useData()
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newAvatar, setNewAvatar] = useState('🐱')
  const [newColor, setNewColor] = useState('#F472B6')
  const inline = !!onClose

  const submit = () => {
    if (!newName.trim()) return
    addUser(newName.trim(), newAvatar, newColor)
    setNewName(''); setNewAvatar('🐱'); setNewColor('#F472B6')
    setShowAdd(false)
    onClose?.()
  }

  const handleSelect = (profile: UserProfile) => {
    switchUser(profile.id)
    onClose?.()
  }

  const handleDelete = (e: React.MouseEvent, profile: UserProfile) => {
    e.stopPropagation()
    deleteUser(profile.id)
  }

  return (
    <div style={inline ? { padding: '0' } : {
      minHeight: '100vh', background: 'linear-gradient(135deg, #fce4ec 0%, #e8eaf6 50%, #e0f2f1 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px',
    }}>
      {!inline && (
        <>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🏝️</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#794f27', margin: '0 0 4px' }}>动物岛屿</h1>
          <p style={{ fontSize: 13, color: '#9f927d', marginBottom: 32 }}>选择你的角色开始冒险</p>
        </>
      )}

      {/* User cards */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, maxWidth: 500, marginBottom: 24 }}>
        {profiles.map(profile => (
          <div
            key={profile.id}
            onClick={() => handleSelect(profile)}
            style={{
              width: 120, padding: '20px 12px', borderRadius: 20, cursor: 'pointer',
              background: currentUserId === profile.id ? `${profile.color}22` : 'rgba(255,255,255,0.8)',
              border: currentUserId === profile.id ? `3px solid ${profile.color}` : '3px solid transparent',
              textAlign: 'center', transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
              position: 'relative',
            }}
          >
            <div style={{
              width: 56, height: 56, borderRadius: '50%', margin: '0 auto 8px',
              background: `${profile.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 30, border: `2px solid ${profile.color}`,
            }}>
              {profile.avatar}
            </div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#725d42' }}>{profile.name}</div>
            {profiles.length > 1 && (
              <button
                onClick={(e) => handleDelete(e, profile)}
                style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 22, height: 22, borderRadius: '50%', border: 'none',
                  background: 'rgba(0,0,0,0.08)', color: '#9f927d',
                  fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                ×
              </button>
            )}
          </div>
        ))}

        {/* Add user card */}
        <div
          onClick={() => setShowAdd(true)}
          style={{
            width: 120, padding: '20px 12px', borderRadius: 20, cursor: 'pointer',
            background: 'rgba(255,255,255,0.5)', border: '3px dashed #c4b89e',
            textAlign: 'center', transition: 'all 0.2s ease',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div style={{
            width: 56, height: 56, borderRadius: '50%', margin: '0 auto 8px',
            background: 'rgba(247,243,223,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, color: '#c4b89e',
          }}>
            +
          </div>
          <div style={{ fontWeight: 600, fontSize: 13, color: '#9f927d' }}>新用户</div>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal
        open={showAdd}
        title="🎉 创建新角色"
        onClose={() => setShowAdd(false)}
        onOk={submit}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8 }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>名字</p>
            <Input placeholder="输入你的名字…" value={newName} onChange={e => setNewName(e.target.value)} allowClear />
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>头像</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {AVATARS.map(a => (
                <button
                  key={a}
                  onClick={() => setNewAvatar(a)}
                  style={{
                    width: 40, height: 40, borderRadius: 12,
                    border: newAvatar === a ? '2px solid #19c8b9' : '2px solid #e8e0cf',
                    background: newAvatar === a ? 'rgba(25,200,185,0.12)' : 'rgba(247,243,223,0.5)',
                    fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#794f27', marginBottom: 6 }}>颜色</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setNewColor(c)}
                  style={{
                    width: 36, height: 36, borderRadius: 10, background: c,
                    border: newColor === c ? '3px solid #725d42' : '3px solid transparent',
                    cursor: 'pointer', transition: 'all 0.15s ease',
                    boxShadow: newColor === c ? `0 0 0 2px ${c}44` : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
