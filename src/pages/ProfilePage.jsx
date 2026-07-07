import BottomNav from '../components/BottomNav';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChevronLeft, User, TrendingUp, Clock, Settings, Target } from 'lucide-react';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { profile, todayIntake, recommendedLimit, latestWeight, foodRecords } = useApp();

  const bmr = profile.gender === 'male'
    ? Math.round(10 * (latestWeight || 60) + 6.25 * (profile.height || 165) - 5 * 25 + 5)
    : Math.round(10 * (latestWeight || 60) + 6.25 * (profile.height || 165) - 5 * 25 - 161);
  const maintenance = Math.round(bmr * 1.375);
  const deficit = profile.calorieDeficit || 500;
  const recommended = maintenance - deficit;

  const weekDays = 7;
  const weekIntake = todayIntake * weekDays; // approximate

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: '80px' }}>
      <div style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <button onClick={() => navigate(-1)} style={{ background: 'white', border: 'none', borderRadius: '12px', padding: '8px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <ChevronLeft size={20} />
          </button>
          <h1 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e293b' }}>我的</h1>
        </div>

        {/* 用户信息卡 */}
        <div style={{ background: 'linear-gradient(135deg, #FFF3E8, #FDE8D4)', borderRadius: '20px', padding: '24px', marginBottom: '20px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: '28px' }}>
            {profile.gender === 'male' ? '👨' : '👩'}
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#5C4A3A', marginBottom: '4px' }}>
            {profile.gender === 'male' ? '男' : '女'} · {profile.height}cm · {latestWeight}kg
          </h2>
          <p style={{ fontSize: '13px', color: '#B0A090' }}>BMR {bmr} · 
            每日推荐 {recommended} 千卡 · 已记录 {foodRecords.length} 餐
          </p>
        </div>

        {/* 报告卡 */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Target size={18} style={{ color: '#F0A878' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>本周减脂报告</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#F0A878' }}>{bmr}</p>
              <p style={{ fontSize: '11px', color: '#94a3b8' }}>基础代谢</p>
            </div>
            <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981' }}>{recommended}</p>
              <p style={{ fontSize: '11px', color: '#94a3b8' }}>每日推荐</p>
            </div>
            <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#ef4444' }}>-{deficit}</p>
              <p style={{ fontSize: '11px', color: '#94a3b8' }}>热量缺口</p>
            </div>
            <div style={{ textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px' }}>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#8b5cf6' }}>{(deficit * 7 / 7700).toFixed(1)}</p>
              <p style={{ fontSize: '11px', color: '#94a3b8' }}>预计周减(kg)</p>
            </div>
          </div>
        </div>

        {/* 功能入口 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button onClick={() => navigate('/settings')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'white', borderRadius: '14px', border: 'none', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <Settings size={20} style={{ color: '#64748b' }} />
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b', flex: '1', textAlign: 'left' }}>修改个人基础信息</span>
            <ChevronLeft size={16} style={{ color: '#94a3b8', transform: 'rotate(180deg)' }} />
          </button>
          <button onClick={() => navigate('/history')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'white', borderRadius: '14px', border: 'none', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <Clock size={20} style={{ color: '#64748b' }} />
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b', flex: '1', textAlign: 'left' }}>历史饮食记录查询</span>
            <ChevronLeft size={16} style={{ color: '#94a3b8', transform: 'rotate(180deg)' }} />
          </button>
          <button onClick={() => navigate('/weight')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'white', borderRadius: '14px', border: 'none', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <TrendingUp size={20} style={{ color: '#64748b' }} />
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b', flex: '1', textAlign: 'left' }}>体重变化趋势查看</span>
            <ChevronLeft size={16} style={{ color: '#94a3b8', transform: 'rotate(180deg)' }} />
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}