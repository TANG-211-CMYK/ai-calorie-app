import { useLocation } from 'react-router-dom'
import { Home, UtensilsCrossed, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const tabs = [
  { path: '/', label: '首页', icon: Home },
  { path: '/recipes', label: '食谱', icon: UtensilsCrossed },
  { path: '/profile', label: '我的', icon: User },
]

export default function TabBar() {
  const location = useLocation()
  const navigate = useNavigate()

  const hideTabs = ['/splash', '/camera', '/result', '/onboarding'].some(
    p => location.pathname === p || location.pathname.startsWith(p)
  )

  if (hideTabs) return null

  return (
    <div className="tab-bar">
      {tabs.map(tab => {
        const isActive = (tab.path === '/profile' || tab.path === '/recipes')
          ? location.pathname.startsWith(tab.path)
          : location.pathname === tab.path
        const Icon = tab.icon
        return (
          <button
            key={tab.path}
            className={`tab-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(tab.path)}
          >
            <Icon size={22} strokeWidth={1.8} />
            <span>{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}