import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Camera, Clock, BookOpen, User } from 'lucide-react'

const tabs = [
  { path: '/', icon: Home, label: '首页' },
  { path: '/history', icon: Clock, label: '历史' },
  { path: '/camera', icon: Camera, label: '拍照' },
  { path: '/recipes', icon: BookOpen, label: '食谱' },
  { path: '/profile', icon: User, label: '我的' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div style={{
      position: 'fixed', bottom: '0', left: '0', right: '0', zIndex: '50',
      background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)',
      borderTop: '1px solid #f1f5f9',
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
      padding: '6px 0 env(safe-area-inset-bottom, 8px)',
    }}>
      {tabs.map(tab => {
        const isActive = tab.path === '/'
          ? location.pathname === '/'
          : location.pathname.startsWith(tab.path)
        const Icon = tab.icon
        return (
          <button key={tab.path}
            onClick={() => navigate(tab.path)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
              padding: '6px 12px', border: 'none', background: 'transparent', cursor: 'pointer',
              color: isActive ? '#F0A878' : '#94a3b8',
              transition: 'color 0.2s',
              minWidth: '56px',
            }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: isActive ? '#FFF3E8' : 'transparent',
              transition: 'background 0.2s',
            }}>
              <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
            </div>
            <span style={{ fontSize: '11px', fontWeight: isActive ? '600' : '400' }}>
              {tab.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
