import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'

export default function SplashPage() {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 300)
    const t2 = setTimeout(() => setPhase(2), 800)
    const t3 = setTimeout(() => setPhase(3), 1400)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* 粒子背景 */}
      <div style={{ position: 'absolute', inset: '0', overflow: 'hidden' }}>
        {[...Array(12)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.3)',
            left: (Math.random() * 100) + '%',
            top: (Math.random() * 100) + '%',
            animation: 'splash-float 3s ease-in-out infinite',
            animationDelay: (i * 0.25) + 's',
          }} />
        ))}
      </div>

      {/* 主Logo */}
      <div style={{
        opacity: phase >= 1 ? 1 : 0,
        transform: phase >= 1 ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.8)',
        transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
        marginBottom: '32px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '22px',
          background: 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '20px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
        }}>
          <Sparkles size={40} strokeWidth={1.5} style={{ color: 'white' }} />
        </div>

        {/* 标题 */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{
            fontSize: '36px',
            fontWeight: '800',
            color: 'white',
            letterSpacing: '0.02em',
            marginBottom: '8px',
            opacity: phase >= 2 ? 1 : 0,
            transform: phase >= 2 ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.6s ease-out 0.3s',
          }}>
            拍一拍
          </h1>
          <h1 style={{
            fontSize: '36px',
            fontWeight: '800',
            color: 'white',
            letterSpacing: '0.02em',
            marginBottom: '12px',
            opacity: phase >= 2 ? 1 : 0,
            transform: phase >= 2 ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.6s ease-out 0.5s',
          }}>
            热量都知道
          </h1>
        </div>

        <p style={{
          fontSize: '15px',
          color: 'rgba(255,255,255,0.8)',
          opacity: phase >= 3 ? 1 : 0,
          transition: 'opacity 0.6s ease-out 0.8s',
        }}>
          AI 智能识别 · 轻松管理饮食
        </p>
      </div>

      {/* 底部加载 */}
      <div style={{
        position: 'absolute',
        bottom: '60px',
        opacity: phase >= 3 ? 1 : 0,
        transition: 'opacity 0.6s ease-out 1s',
      }}>
        <div style={{
          width: '40px',
          height: '4px',
          borderRadius: '2px',
          background: 'rgba(255,255,255,0.3)',
          overflow: 'hidden',
        }}>
          <div style={{
            width: '100%',
            height: '100%',
            background: 'white',
            borderRadius: '2px',
            animation: 'splash-loading 1.5s ease-in-out infinite',
          }} />
        </div>
      </div>
    </div>
  )
}
