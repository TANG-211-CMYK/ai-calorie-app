import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { ChevronLeft, TrendingDown, TrendingUp, Scale } from 'lucide-react'
import BottomNav from '../components/BottomNav'

function formatDate(dateStr) {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  return parts[1] + '/' + parts[2]
}

function formatFullDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return (d.getMonth() + 1) + '月' + d.getDate() + '日'
}

function SmoothLineChart({ records }) {
  if (!records || records.length < 2) return null

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const weights = sorted.map(r => r.weight)
  const minW = Math.floor(Math.min(...weights) - 1)
  const maxW = Math.ceil(Math.max(...weights) + 1)
  const range = maxW - minW || 1

  const W = 340; const H = 200; const PAD = { top: 16, right: 24, bottom: 32, left: 40 }
  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom

  const points = sorted.map((r, i) => ({
    x: PAD.left + (i / Math.max(sorted.length - 1, 1)) * plotW,
    y: PAD.top + plotH - ((r.weight - minW) / range) * plotH,
    weight: r.weight,
    date: formatDate(r.date),
    fullDate: formatFullDate(r.date),
  }))

  // 生成平滑曲线路径
  let pathD = ''
  let fillD = ''
  points.forEach((p, i) => {
    if (i === 0) {
      pathD += `M ${p.x} ${p.y} `
      fillD += `M ${p.x} ${H - PAD.bottom} L ${p.x} ${p.y} `
    } else {
      const prev = points[i - 1]
      const cpx1 = prev.x + (p.x - prev.x) * 0.4
      const cpx2 = prev.x + (p.x - prev.x) * 0.6
      pathD += `C ${cpx1} ${prev.y}, ${cpx2} ${p.y}, ${p.x} ${p.y} `
      fillD += `C ${cpx1} ${prev.y}, ${cpx2} ${p.y}, ${p.x} ${p.y} `
    }
  })
  const last = points[points.length - 1]
  fillD += `L ${last.x} ${H - PAD.bottom} Z`

  // Y轴刻度
  const yTicks = [minW, Math.round((minW + maxW) / 2), maxW]

  // 趋势判断
  const firstW = sorted[0].weight
  const lastW = sorted[sorted.length - 1].weight
  const trend = lastW - firstW
  const trendIcon = trend < -0.1 ? '↓' : trend > 0.1 ? '↑' : '→'
  const trendColor = trend < -0.1 ? '#10b981' : trend > 0.1 ? '#ef4444' : '#94a3b8'

  return (
    <div style={{ background: 'white', borderRadius: 20, padding: '20px 16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      {/* 图表标题 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>体重变化趋势</h3>
          <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
            {sorted[0]?.date} ~ {sorted[sorted.length - 1]?.date}
          </p>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: trendColor === '#10b981' ? '#f0fdf4' : trendColor === '#ef4444' ? '#fef2f2' : '#f8fafc',
          borderRadius: 12, padding: '6px 12px',
        }}>
          <span style={{ fontSize: 18 }}>{trendIcon}</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: trendColor }}>
            {Math.abs(trend).toFixed(1)} kg
          </span>
        </div>
      </div>

      {/* SVG 图表 */}
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
        {/* 渐变定义 */}
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0A878" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F0A878" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F0A878" />
            <stop offset="100%" stopColor="#E89868" />
          </linearGradient>
        </defs>

        {/* 网格线 */}
        {yTicks.map(v => {
          const y = PAD.top + plotH - ((v - minW) / range) * plotH
          return (
            <g key={v}>
              <line x1={PAD.left} y1={y} x2={W - PAD.right} y2={y}
                stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4,4" />
              <text x={PAD.left - 6} y={y + 4} textAnchor="end"
                fill="#94a3b8" fontSize="10">{v}</text>
            </g>
          )
        })}

        {/* 渐变填充 */}
        <path d={fillD} fill="url(#lineGrad)" />

        {/* 曲线 */}
        <path d={pathD} fill="none" stroke="url(#lineStroke)" strokeWidth="2.5" strokeLinecap="round" />

        {/* 数据点 + 标签 */}
        {points.map((p, i) => (
          <g key={i}>
            {/* 悬停区域 */}
            <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
            {/* 外圈 */}
            <circle cx={p.x} cy={p.y} r="5" fill="white" stroke="#F0A878" strokeWidth="2" />
            {/* 内点 */}
            <circle cx={p.x} cy={p.y} r="2" fill="#F0A878" />
            {/* 数值标签（隔一个显示避免拥挤） */}
            {i % Math.max(1, Math.floor(points.length / 5)) === 0 && (
              <>
                <rect x={p.x - 18} y={p.y - 28} width="36" height="18" rx="6"
                  fill="rgba(0,0,0,0.75)" />
                <text x={p.x} y={p.y - 15} textAnchor="middle"
                  fill="white" fontSize="11" fontWeight="600">{p.weight}</text>
              </>
            )}
            {/* 日期标签 */}
            {i % Math.max(1, Math.floor(points.length / 4)) === 0 && (
              <text x={p.x} y={H - 8} textAnchor="middle"
                fill="#94a3b8" fontSize="10">{p.date}</text>
            )}
          </g>
        ))}
      </svg>

      {/* 图例 */}
      <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#F0A878' }} />
          <span style={{ fontSize: 11, color: '#94a3b8' }}>起始 {firstW}kg</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#E89868' }} />
          <span style={{ fontSize: 11, color: '#94a3b8' }}>当前 {lastW}kg</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: trendColor, fontWeight: 600 }}>
            {trend < -0.1 ? '↓减重' : trend > 0.1 ? '↑增重' : '→持平'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function WeightTrendPage() {
  const navigate = useNavigate()
  const { weightRecords, latestWeight, addWeightRecord } = useApp()
  const [showInput, setShowInput] = useState(false)
  const [newWeight, setNewWeight] = useState(latestWeight)

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: 80 }}>
      <div style={{ padding: '20px 20px 0' }}>
        {/* 顶栏 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <button onClick={() => navigate(-1)}
            style={{ background: 'white', border: 'none', borderRadius: 12, padding: 8, cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <ChevronLeft size={20} />
          </button>
          <h1 style={{ fontSize: 22, fontWeight: 'bold', color: '#1e293b' }}>体重变化趋势</h1>
        </div>

        {/* 当前体重卡片 */}
        <div style={{
          background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderRadius: 20,
          padding: 24, marginBottom: 20, textAlign: 'center',
        }}>
          <Scale size={28} style={{ color: '#d97706', marginBottom: 8 }} />
          <p style={{ fontSize: 13, color: '#92400e', marginBottom: 4 }}>当前体重</p>
          <p style={{ fontSize: 40, fontWeight: 800, color: '#78350f', lineHeight: 1 }}>{latestWeight}</p>
          <p style={{ fontSize: 13, color: '#92400e', marginTop: 4 }}>kg</p>
          <button onClick={() => { setShowInput(true); setNewWeight(latestWeight) }}
            style={{ marginTop: 12, padding: '8px 20px', borderRadius: 20, background: 'white', color: '#d97706', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            记录今日体重
          </button>
        </div>

        {/* 折线图 */}
        {weightRecords.length >= 2 ? (
          <SmoothLineChart records={weightRecords} />
        ) : (
          <div style={{ background: 'white', borderRadius: 20, padding: 40, textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>
              {weightRecords.length === 0 ? '暂无体重记录' : '需要至少 2 条记录'}
            </p>
            <p style={{ fontSize: 13, color: '#94a3b8' }}>
              {weightRecords.length === 0
                ? '回首页点击体重卡片开始记录'
                : '再记录一次体重即可查看趋势图'}
            </p>
            {weightRecords.length > 0 && (
              <div style={{ marginTop: 16, background: '#f8fafc', borderRadius: 12, padding: 12 }}>
                <p style={{ fontSize: 12, color: '#64748b' }}>
                  已有 {weightRecords.length} 条记录 · 最新：{latestWeight}kg
                </p>
              </div>
            )}
          </div>
        )}

        {/* 历史记录列表 */}
        {weightRecords.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#1e293b', marginBottom: 12 }}>历史记录</h3>
            {[...weightRecords].sort((a, b) => b.date.localeCompare(a.date)).map((r, i) => (
              <div key={i} style={{
                background: 'white', borderRadius: 14, padding: '14px 16px', marginBottom: 8,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, background: '#fef3c7',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Scale size={18} style={{ color: '#d97706' }} />
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: '#1e293b' }}>{formatFullDate(r.date)}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: 20, fontWeight: 700, color: '#1e293b' }}>{r.weight}</span>
                  <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 4 }}>kg</span>
                  {i > 0 && (
                    <div style={{ fontSize: 11, color: r.weight < [...weightRecords].sort((a, b) => b.date.localeCompare(a.date))[i - 1]?.weight ? '#10b981' : '#ef4444' }}>
                      {r.weight < [...weightRecords].sort((a, b) => b.date.localeCompare(a.date))[i - 1]?.weight ? '↓' : '↑'}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showInput && (
        <div onClick={() => setShowInput(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 50 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: 'white', borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 24, width: '100%', maxWidth: 420 }}>
            <h3 style={{ fontSize: 17, fontWeight: 'bold', color: '#1e293b', marginBottom: 16 }}>记录体重</h3>
            <p style={{ fontSize: 14, color: '#64748b', marginBottom: 14 }}>上次：{latestWeight} kg</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="number" step="0.1" value={newWeight} onChange={e => setNewWeight(e.target.value)}
                placeholder={String(latestWeight) + ' kg'}
                style={{ flex: 1, padding: 12, borderRadius: 10, border: '1px solid #e5e7eb', fontSize: 18, fontWeight: 'bold', textAlign: 'center', outline: 'none' }} />
              <button onClick={() => { const w = parseFloat(newWeight); if (w > 20 && w < 300) { addWeightRecord(w); setShowInput(false) } }}
                style={{ padding: '12px 24px', borderRadius: 10, fontSize: 14, fontWeight: 500, color: 'white', background: '#F0A878', border: 'none', cursor: 'pointer' }}>
                保存
              </button>
            </div>
          </div>
        </div>
      )}
      <BottomNav />
    </div>
  )
}