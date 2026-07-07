import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Camera, Droplets, Scale } from 'lucide-react'
import BottomNav from '../components/BottomNav'

function formatDate() {
  const now = new Date()
  return now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })
}

export default function HomePage() {
  const navigate = useNavigate()
  const {
    todayIntake, remainingCalories, recommendedLimit,
    todayWater, profile, addWaterRecord, latestWeight, addWeightRecord,
    dailyMaintenance, bmr, realDeficit,
  } = useApp()

  const [showWater, setShowWater] = useState(false)
  const [showWeight, setShowWeight] = useState(false)
  const [customWater, setCustomWater] = useState('')
  const [customWeight, setCustomWeight] = useState('')

  const dateStr = formatDate()
  const waterGoal = profile.waterGoal || 2000
  const targetDeficit = profile.calorieDeficit || 500  // 用户设定减脂缺口
  const remaining = Math.max(0, Math.round(remainingCalories))
  const eatenPct = recommendedLimit > 0 ? Math.min(100, (todayIntake / recommendedLimit) * 100) : 0

  const hour = new Date().getHours()
  const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好'
  const tip = hour < 12 ? '新的一天，元气满满' : hour < 18 ? '午后时光，保持活力' : '辛苦一天，注意营养'

  const handleQuickWater = (e) => { e.stopPropagation(); addWaterRecord(200) }
  const handleSaveWater = () => {
    const a = parseInt(customWater)
    if (a > 0 && a <= 5000) { addWaterRecord(a); setCustomWater(''); setShowWater(false) }
  }
  const handleSaveWeight = () => {
    const w = parseFloat(customWeight)
    if (w > 20 && w < 300) { addWeightRecord(w); setCustomWeight(''); setShowWeight(false) }
  }

  const waterPct = Math.min(100, Math.round((todayWater / waterGoal) * 100))

  return (
    <div style={{ padding: '16px', paddingBottom: '90px', background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', minHeight: '100vh' }}>
      
      {/* 问候 */}
      <div style={{ marginBottom: '18px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e293b', marginBottom: '2px' }}>{greeting}</h2>
        <p style={{ color: '#94a3b8', fontSize: '13px' }}>{tip} · {dateStr}</p>
      </div>

      {/* ===== 核心公式卡片 ===== */}
      <div style={{ background: 'white', borderRadius: '18px', padding: '20px', marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        
        {/* TDEE 大数字 */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>每日总消耗 TDEE</p>
          <p style={{ fontSize: '36px', fontWeight: '800', color: '#1e293b', lineHeight: '1' }}>{dailyMaintenance}</p>
          <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>BMR {bmr} × 活动系数</p>
        </div>

        {/* 公式：摄入目标 + 目标缺口 = TDEE */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
          {/* 摄入目标 */}
          <div style={{ 
            background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', borderRadius: '14px', 
            padding: '12px 16px', textAlign: 'center', flex: '1' 
          }}>
            <p style={{ fontSize: '11px', color: '#3b82f6', fontWeight: '500', marginBottom: '4px' }}>每日推荐摄入</p>
            <p style={{ fontSize: '24px', fontWeight: '800', color: '#1e40af' }}>{recommendedLimit}</p>
            <p style={{ fontSize: '10px', color: '#60a5fa' }}>千卡/天</p>
          </div>

          {/* + 号 */}
          <div style={{ fontSize: '20px', fontWeight: '800', color: '#94a3b8' }}>+</div>

          {/* 目标缺口 */}
          <div style={{ 
            background: 'linear-gradient(135deg, #fef2f2, #fecaca)', borderRadius: '14px', 
            padding: '12px 16px', textAlign: 'center', flex: '1' 
          }}>
            <p style={{ fontSize: '11px', color: '#ef4444', fontWeight: '500', marginBottom: '4px' }}>目标减脂缺口</p>
            <p style={{ fontSize: '24px', fontWeight: '800', color: '#dc2626' }}>{targetDeficit}</p>
            <p style={{ fontSize: '10px', color: '#f87171' }}>千卡/天</p>
          </div>

          {/* = 号 */}
          <div style={{ fontSize: '20px', fontWeight: '800', color: '#94a3b8' }}>=</div>

          {/* TDEE */}
          <div style={{ 
            background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', borderRadius: '14px', 
            padding: '12px 16px', textAlign: 'center', flex: '1' 
          }}>
            <p style={{ fontSize: '11px', color: '#10b981', fontWeight: '500', marginBottom: '4px' }}>总消耗</p>
            <p style={{ fontSize: '24px', fontWeight: '800', color: '#166534' }}>{dailyMaintenance}</p>
            <p style={{ fontSize: '10px', color: '#4ade80' }}>TDEE</p>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '11px', color: '#94a3b8', marginTop: '8px' }}>
          {recommendedLimit} + {targetDeficit} = {dailyMaintenance} ✓
        </p>
      </div>

      {/* ===== 今日已摄入 & 剩余 ===== */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        <div style={{ background: 'white', borderRadius: '14px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>今日已摄入</p>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: todayIntake > recommendedLimit ? '#ef4444' : '#1e293b' }}>
            {todayIntake.toLocaleString()}
          </p>
          <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: Math.min(100, eatenPct) + '%', background: eatenPct > 100 ? '#ef4444' : '#3b82f6', borderRadius: '2px' }} />
          </div>
          <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>
            {Math.round(eatenPct)}% · 目标 {recommendedLimit}
          </p>
        </div>
        <div style={{ background: 'white', borderRadius: '14px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>今日实际缺口</p>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: realDeficit >= 0 ? '#10b981' : '#ef4444' }}>
            {realDeficit >= 0 ? '-' : '+'}{Math.abs(realDeficit)}
          </p>
          <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>
            TDEE {dailyMaintenance} - 已摄入 {todayIntake}
          </p>
          <p style={{ fontSize: '10px', color: realDeficit >= 0 ? '#10b981' : '#ef4444', marginTop: '2px' }}>
            {realDeficit > 0 ? '↓ 正在减脂' : realDeficit < 0 ? '↑ 热量盈余' : '→ 刚好持平'}
          </p>
        </div>
      </div>

      {/* 喝水 & 体重 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        <div onClick={() => setShowWater(!showWater)}
          style={{ background: 'white', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Droplets size={16} strokeWidth={1.5} style={{ color: '#3b82f6' }} />
              <span style={{ fontSize: '12px', fontWeight: '500', color: '#1e293b' }}>喝水</span>
            </div>
            <span style={{ fontSize: '11px', color: '#64748b' }}>{todayWater}ml</span>
          </div>
          <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '2px', marginBottom: '6px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: waterPct + '%', background: '#3b82f6', borderRadius: '2px' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '10px', color: '#94a3b8' }}>目标{waterGoal}ml</span>
            <button onClick={handleQuickWater}
              style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '500', color: '#3b82f6', background: '#eff6ff', border: 'none', cursor: 'pointer' }}>+200ml</button>
          </div>
        </div>
        <div onClick={() => setShowWeight(!showWeight)}
          style={{ background: 'white', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <Scale size={16} strokeWidth={1.5} style={{ color: '#f59e0b' }} />
            <span style={{ fontSize: '12px', fontWeight: '500', color: '#1e293b' }}>体重</span>
          </div>
          <p style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e293b' }}>{latestWeight}</p>
          <p style={{ fontSize: '10px', color: '#94a3b8' }}>kg · 点击更新</p>
        </div>
      </div>

      {/* 拍照按钮 */}
      <button onClick={() => navigate('/camera')}
        style={{ width: '100%', padding: '16px', borderRadius: '14px', background: 'linear-gradient(135deg, #F0A878, #E89868)', color: 'white', fontSize: '16px', fontWeight: '600', boxShadow: '0 4px 14px rgba(240,168,120,0.35)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <Camera size={20} strokeWidth={1.5} />
        拍一拍，热量都知道
      </button>

      {/* 喝水弹窗 */}
      {showWater && (
        <div onClick={() => setShowWater(false)}
          style={{ position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: '50' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: 'white', borderTopLeftRadius: '18px', borderTopRightRadius: '18px', padding: '24px', width: '100%', maxWidth: '420px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px' }}>记录饮水量</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
              {[200, 300, 500].map(ml => (
                <button key={ml} onClick={() => { addWaterRecord(ml); setShowWater(false) }}
                  style={{ padding: '14px', borderRadius: '10px', fontSize: '15px', fontWeight: '500', color: '#3b82f6', background: '#eff6ff', border: 'none', cursor: 'pointer' }}>{ml}ml</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input type='number' value={customWater} onChange={e => setCustomWater(e.target.value)}
                placeholder='自定义 ml'
                style={{ flex: '1', padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: '14px', outline: 'none' }} />
              <button onClick={handleSaveWater}
                style={{ padding: '12px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: '500', color: 'white', background: '#3b82f6', border: 'none', cursor: 'pointer' }}>确认</button>
            </div>
          </div>
        </div>
      )}

      {/* 体重弹窗 */}
      {showWeight && (
        <div onClick={() => setShowWeight(false)}
          style={{ position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: '50' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: 'white', borderTopLeftRadius: '18px', borderTopRightRadius: '18px', padding: '24px', width: '100%', maxWidth: '420px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px' }}>记录体重</h3>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '14px' }}>上次记录：{latestWeight} kg</p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input type='number' step='0.1' value={customWeight} onChange={e => setCustomWeight(e.target.value)}
                placeholder={String(latestWeight) + ' kg'}
                style={{ flex: '1', padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: '16px', fontWeight: 'bold', textAlign: 'center', outline: 'none' }} />
              <button onClick={handleSaveWeight}
                style={{ padding: '12px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: '500', color: 'white', background: '#3b82f6', border: 'none', cursor: 'pointer' }}>保存</button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}