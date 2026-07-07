import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { ChevronLeft, Minus, Plus } from 'lucide-react'
import BottomNav from '../components/BottomNav'

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: '久坐少动', desc: '几乎不运动', mult: '×1.2' },
  { value: 'light', label: '轻度活动', desc: '每周1-3次运动', mult: '×1.375' },
  { value: 'moderate', label: '中度活动', desc: '每周3-5次运动', mult: '×1.55' },
  { value: 'intense', label: '高强度', desc: '每周6-7次训练', mult: '×1.725' },
]

export default function SettingsPage() {
  const navigate = useNavigate()
  const { profile, updateProfile, clearAllData, bmr, dailyMaintenance } = useApp()
  const [gender, setGender] = useState(profile.gender || 'female')
  const [height, setHeight] = useState(profile.height || 165)
  const [weight, setWeight] = useState(profile.weight || 60)
  const [age, setAge] = useState(profile.age || 25)
  const [activityLevel, setActivityLevel] = useState(profile.activityLevel || 'light')
  const [deficit, setDeficit] = useState(profile.calorieDeficit || 500)
  const [waterGoal, setWaterGoal] = useState(profile.waterGoal || 2000)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    updateProfile({ gender, height, weight, age, activityLevel, calorieDeficit: deficit, waterGoal })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: '80px' }}>
      <div style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={() => navigate(-1)} style={{ background: 'white', border: 'none', borderRadius: '12px', padding: '8px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <ChevronLeft size={20} />
            </button>
            <h1 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e293b' }}>个人基础信息</h1>
          </div>
          <button onClick={handleSave}
            style={{ padding: '10px 20px', borderRadius: '12px', background: saved ? '#10b981' : '#F0A878', color: 'white', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
            {saved ? '✓ 已保存' : '保存'}
          </button>
        </div>

        {/* BMR / TDEE 展示 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
          <div style={{ background: 'linear-gradient(135deg, #FFF3E8, #FDE8D4)', borderRadius: '14px', padding: '16px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#B0A090', marginBottom: '4px' }}>基础代谢 BMR</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#5C4A3A' }}>{bmr}</p>
            <p style={{ fontSize: '11px', color: '#B0A090' }}>千卡/天</p>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #E8F4FF, #D4E8FD)', borderRadius: '14px', padding: '16px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#8B9BB0', marginBottom: '4px' }}>每日总消耗 TDEE</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#3B5C7A' }}>{dailyMaintenance}</p>
            <p style={{ fontSize: '11px', color: '#8B9BB0' }}>千卡/天</p>
          </div>
        </div>

        {/* 性别 */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', marginBottom: '10px' }}>性别</h3>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => setGender('female')}
              style={{ flex: '1', padding: '12px', borderRadius: '12px', border: '2px solid ' + (gender === 'female' ? '#F0A878' : '#e5e7eb'), background: gender === 'female' ? '#FFF0E6' : 'white', fontWeight: '500', cursor: 'pointer' }}>👩 女性</button>
            <button onClick={() => setGender('male')}
              style={{ flex: '1', padding: '12px', borderRadius: '12px', border: '2px solid ' + (gender === 'male' ? '#F0A878' : '#e5e7eb'), background: gender === 'male' ? '#E6F7EE' : 'white', fontWeight: '500', cursor: 'pointer' }}>👨 男性</button>
          </div>
        </div>

        {/* 身高/体重/年龄 */}
        {[
          ['身高', height, setHeight, 'cm', 130, 220],
          ['体重', weight, setWeight, 'kg', 30, 200],
          ['年龄', age, setAge, '岁', 14, 80],
        ].map(([label, val, setFn, unit, min, max]) => (
          <div key={label} style={{ background: 'white', borderRadius: '14px', padding: '14px', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>{label}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button onClick={() => setFn(v => Math.max(min, v - 1))}
                style={{ width: '28px', height: '28px', borderRadius: '50%', border: 'none', background: '#f1f5f9', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>-</button>
              <span style={{ fontSize: '18px', fontWeight: 'bold', minWidth: '44px', textAlign: 'center' }}>{val}</span>
              <button onClick={() => setFn(v => Math.min(max, v + 1))}
                style={{ width: '28px', height: '28px', borderRadius: '50%', border: 'none', background: '#f1f5f9', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
              <span style={{ fontSize: '13px', color: '#94a3b8', width: '24px' }}>{unit}</span>
            </div>
          </div>
        ))}

        {/* 活动系数 */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', marginBottom: '10px' }}>日常活动量</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {ACTIVITY_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setActivityLevel(opt.value)}
                style={{
                  padding: '12px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer',
                  border: '2px solid ' + (activityLevel === opt.value ? '#F0A878' : '#e5e7eb'),
                  background: activityLevel === opt.value ? '#FFF0E6' : 'white',
                }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{opt.label}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{opt.desc}</div>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#F0A878', marginTop: '4px' }}>{opt.mult}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 缺口 & 饮水 */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', marginBottom: '10px' }}>每日热量缺口（大卡）</h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[300, 500, 700].map(d => (
              <button key={d} onClick={() => setDeficit(d)}
                style={{ padding: '8px 16px', borderRadius: '20px', border: '1px solid ' + (deficit === d ? '#F0A878' : '#e5e7eb'), background: deficit === d ? '#FFF0E6' : 'white', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>{d}</button>
            ))}
            <button onClick={() => { const v = prompt('自定义缺口 (100-1500):', deficit); if (v) setDeficit(Math.max(100, Math.min(1500, +v))) }}
              style={{ padding: '8px 16px', borderRadius: '20px', border: '1px solid #e5e7eb', background: 'white', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>自定义</button>
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', marginBottom: '10px' }}>每日饮水目标（毫升）</h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[1500, 2000, 2500].map(w => (
              <button key={w} onClick={() => setWaterGoal(w)}
                style={{ padding: '8px 16px', borderRadius: '20px', border: '1px solid ' + (waterGoal === w ? '#3b82f6' : '#e5e7eb'), background: waterGoal === w ? '#eff6ff' : 'white', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>{w}</button>
            ))}
          </div>
        </div>

        {/* 清除数据 */}
        <button onClick={() => { if (confirm('确定清除所有数据？')) { clearAllData(); navigate('/') } }}
          style={{ width: '100%', padding: '14px', borderRadius: '14px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>
          清除所有数据
        </button>
      </div>
      <BottomNav />
    </div>
  )
}