import { useState } from 'react'
import { useApp } from '../context/AppContext'

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: '久坐少动', desc: '办公室工作，几乎不运动', mult: '×1.2' },
  { value: 'light', label: '轻度活动', desc: '每周1-3次散步或健身', mult: '×1.375' },
  { value: 'moderate', label: '中度活动', desc: '每周3-5次规律运动', mult: '×1.55' },
  { value: 'intense', label: '高强度活动', desc: '每周6-7次高强度训练', mult: '×1.725' },
]

export default function OnboardingPage({ onComplete }) {
  const { updateProfile, completeOnboarding } = useApp()

  const [step, setStep] = useState(1)
  const [gender, setGender] = useState(null)
  const [height, setHeight] = useState(165)
  const [weight, setWeight] = useState(60)
  const [age, setAge] = useState(25)
  const [activityLevel, setActivityLevel] = useState('light')
  const [deficit, setDeficit] = useState(500)

  const handleFinish = () => {
    updateProfile({
      gender: gender || 'female',
      height, weight, age,
      activityLevel,
      calorieDeficit: deficit,
      waterGoal: 2000,
    })
    completeOnboarding()
    onComplete()
  }

  const handleSkip = () => {
    updateProfile({
      gender: 'female', height: 165, weight: 60, age: 25,
      activityLevel: 'light',
      calorieDeficit: 500, waterGoal: 2000,
    })
    completeOnboarding()
    onComplete()
  }

  const progressBar = (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '40px' }}>
      {[1, 2, 3].map(i => (
        <div key={i} style={{
          flex: '1', height: '6px', borderRadius: '3px', transition: 'all 0.5s',
          background: i <= step ? '#F0A878' : '#FDE8D4'
        }} />
      ))}
    </div>
  )

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      padding: '24px 24px 0', background: 'linear-gradient(180deg, #FFF8F0 0%, #FFFCF8 100%)'
    }}>
      {progressBar}

      <div style={{ flex: '1' }}>
        {/* ===== Step 1: 基本信息 + 年龄 + 活动系数 ===== */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#5C4A3A', marginBottom: '8px' }}>基本信息</h2>
            <p style={{ fontSize: '14px', color: '#B0A090', marginBottom: '24px' }}>告诉我们你的身体数据，帮你精准计算热量</p>

            {/* 性别 */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <button onClick={() => setGender('female')}
                style={{
                  flex: '1', padding: '14px', borderRadius: '14px', textAlign: 'center',
                  fontWeight: '500', fontSize: '15px', border: '2px solid #FDE8D4', cursor: 'pointer',
                  background: gender === 'female' ? '#FFF0E6' : '#FFFCF8',
                  color: gender === 'female' ? '#5C4A3A' : '#B0A090',
                  borderColor: gender === 'female' ? '#F0A878' : '#FDE8D4',
                }}>👩 女性</button>
              <button onClick={() => setGender('male')}
                style={{
                  flex: '1', padding: '14px', borderRadius: '14px', textAlign: 'center',
                  fontWeight: '500', fontSize: '15px', border: '2px solid #FDE8D4', cursor: 'pointer',
                  background: gender === 'male' ? '#E6F7EE' : '#FFFCF8',
                  color: gender === 'male' ? '#5C4A3A' : '#B0A090',
                  borderColor: gender === 'male' ? '#7BC8A4' : '#FDE8D4',
                }}>👨 男性</button>
            </div>

            {/* 身高体重年龄 - 三行 */}
            {[
              { label: '身高', value: height, set: setHeight, unit: 'cm', min: 130, max: 220 },
              { label: '体重', value: weight, set: setWeight, unit: 'kg', min: 30, max: 200, step: 0.1 },
              { label: '年龄', value: age, set: setAge, unit: '岁', min: 14, max: 80 },
            ].map(item => (
              <div key={item.label} style={{ background: '#FFFCF8', borderRadius: '14px', padding: '16px', marginBottom: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '14px', fontWeight: '500', color: '#5C4A3A' }}>{item.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button onClick={() => item.set(v => Math.max(item.min, +(v - (item.step || 1)).toFixed(item.step ? 1 : 0)))}
                      style={{ width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold', background: '#FFF3E8', color: '#F0A878', border: 'none', cursor: 'pointer' }}>-</button>
                    <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#5C4A3A', minWidth: '48px', textAlign: 'center' }}>{item.value}</span>
                    <button onClick={() => item.set(v => Math.min(item.max, +(v + (item.step || 1)).toFixed(item.step ? 1 : 0)))}
                      style={{ width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold', background: '#FFF3E8', color: '#F0A878', border: 'none', cursor: 'pointer' }}>+</button>
                    <span style={{ fontSize: '13px', color: '#B0A090', width: '28px' }}>{item.unit}</span>
                  </div>
                </div>
              </div>
            ))}

            {/* 活动系数 */}
            <p style={{ fontSize: '14px', fontWeight: '500', color: '#5C4A3A', marginTop: '16px', marginBottom: '10px' }}>日常活动量</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {ACTIVITY_OPTIONS.map(opt => (
                <button key={opt.value} onClick={() => setActivityLevel(opt.value)}
                  style={{
                    padding: '12px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', border: '2px solid #FDE8D4',
                    background: activityLevel === opt.value ? '#FFF0E6' : '#FFFCF8',
                    borderColor: activityLevel === opt.value ? '#F0A878' : '#FDE8D4',
                  }}>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#5C4A3A' }}>{opt.label}</div>
                  <div style={{ fontSize: '11px', color: '#B0A090', marginTop: '2px' }}>{opt.desc}</div>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#F0A878', marginTop: '4px' }}>{opt.mult}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===== Step 2: 减脂目标 ===== */}
        {step === 2 && (
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#5C4A3A', marginBottom: '8px' }}>设定减脂目标</h2>
            <p style={{ fontSize: '14px', color: '#B0A090', marginBottom: '24px' }}>选择你每天的热量缺口</p>

            {[
              { label: '温和减脂', value: 300, desc: '每天少摄入 300 大卡，轻松不挨饿' },
              { label: '标准减脂', value: 500, desc: '每天少摄入 500 大卡，稳步掉秤' },
              { label: '快速减脂', value: 700, desc: '每天少摄入 700 大卡，快速见效' },
            ].map(opt => (
              <button key={opt.value} onClick={() => setDeficit(opt.value)}
                style={{
                  display: 'flex', alignItems: 'center', padding: '16px', borderRadius: '16px',
                  width: '100%', marginBottom: '12px', cursor: 'pointer',
                  background: deficit === opt.value ? '#FFF8F0' : '#FFFCF8',
                  border: deficit === opt.value ? '2px solid #F0A878' : '2px solid #FDE8D4',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                }}>
                <div style={{ flex: '1', textAlign: 'left' }}>
                  <div style={{ fontWeight: '600', fontSize: '16px', color: '#5C4A3A' }}>{opt.label}</div>
                  <div style={{ fontSize: '12px', color: '#B0A090', marginTop: '2px' }}>{opt.desc}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#F0A878' }}>-{opt.value}</div>
                  <div style={{ fontSize: '12px', color: '#B0A090' }}>大卡/天</div>
                </div>
                {deficit === opt.value && (
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#F0A878', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: '12px' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                )}
              </button>
            ))}

            <div style={{ background: '#FFFCF8', borderRadius: '16px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <label style={{ fontSize: '14px', fontWeight: '500', color: '#8B7B6B', display: 'block', marginBottom: '8px' }}>自定义缺口 (100-1500 大卡)</label>
              <input type="number" value={deficit} onChange={e => setDeficit(Math.max(100, Math.min(1500, +e.target.value || 100)))}
                style={{ width: '100%', textAlign: 'center', fontSize: '20px', fontWeight: 'bold', padding: '12px', borderRadius: '12px', border: '2px solid #FDE8D4', background: '#FFFCF8', color: '#5C4A3A', outline: 'none', boxSizing: 'border-box' }} />
            </div>
          </div>
        )}

        {/* ===== Step 3: 确认 ===== */}
        {step === 3 && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '64px', marginBottom: '24px' }}>🎯</div>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#5C4A3A', marginBottom: '12px' }}>为你定制完成！</h2>

            <div style={{ background: '#FFFCF8', borderRadius: '16px', padding: '20px', textAlign: 'left', marginBottom: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              {[
                ['性别', gender === 'male' ? '男' : '女'],
                ['身高', height + 'cm'],
                ['体重', weight + 'kg'],
                ['年龄', age + '岁'],
                ['活动量', ACTIVITY_OPTIONS.find(o => o.value === activityLevel)?.label || '轻度活动'],
                ['减脂缺口', '-' + deficit + ' 大卡'],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #FDE8D4' }}>
                  <span style={{ fontSize: '14px', color: '#8B7B6B' }}>{label}</span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#5C4A3A' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 底部按钮 */}
      <div style={{ padding: '24px 0' }}>
        {step < 3 ? (
          <button onClick={() => setStep(s => s + 1)}
            disabled={step === 1 && !gender}
            style={{
              width: '100%', padding: '16px', borderRadius: '14px', fontSize: '17px', fontWeight: '600',
              color: 'white', background: '#F0A878', border: 'none', opacity: step === 1 && !gender ? 0.5 : 1,
              cursor: step === 1 && !gender ? 'not-allowed' : 'pointer',
            }}>下一步</button>
        ) : (
          <button onClick={handleFinish} style={{
            width: '100%', padding: '16px', borderRadius: '14px', fontSize: '17px', fontWeight: '600',
            color: 'white', background: '#F0A878', border: 'none', cursor: 'pointer',
          }}>开始使用</button>
        )}
        <button onClick={handleSkip} style={{
          width: '100%', marginTop: '12px', padding: '12px', fontSize: '14px', fontWeight: '500',
          color: '#B0A090', background: 'transparent', border: 'none', cursor: 'pointer',
        }}>跳过，使用默认设置</button>
      </div>
    </div>
  )
}