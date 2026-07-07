import BottomNav from '../components/BottomNav';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChevronLeft, Camera, Calendar } from 'lucide-react';

function groupByDate(records) {
  const map = {};
  records.forEach(r => {
    const d = r.date || 'unknown';
    if (!map[d]) map[d] = [];
    map[d].push(r);
  });
  return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
}

export default function HistoryPage() {
  const navigate = useNavigate();
  const { foodRecords } = useApp();

  const grouped = groupByDate(foodRecords);

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: '80px' }}>
      <div style={{ padding: '20px 20px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <button onClick={() => navigate(-1)} style={{ background: 'white', border: 'none', borderRadius: '12px', padding: '8px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <ChevronLeft size={20} />
          </button>
          <h1 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e293b' }}>历史饮食记录</h1>
        </div>

        {foodRecords.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📋</div>
            <p style={{ color: '#94a3b8', fontSize: '15px' }}>暂无饮食记录</p>
            <button onClick={() => navigate('/camera')}
              style={{ marginTop: '20px', padding: '12px 24px', borderRadius: '12px', background: 'linear-gradient(135deg, #F0A878, #E89868)', color: 'white', border: 'none', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>
              <Camera size={18} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              拍照识别食物
            </button>
          </div>
        ) : (
          grouped.map(([date, items]) => (
            <div key={date} style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <Calendar size={16} style={{ color: '#94a3b8' }} />
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748b' }}>{date}</span>
              </div>
              {items.map((item, i) => (
                <div key={i} style={{ background: 'white', borderRadius: '12px', padding: '14px', marginBottom: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b' }}>{item.name}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{item.weight}g · {item.category || '其他'}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#F0A878' }}>{item.calories}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>千卡</div>
                  </div>
                </div>
              ))}
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#94a3b8', padding: '4px 8px' }}>
                小计：{items.reduce((s, i) => s + (i.calories || 0), 0)} 千卡
              </div>
            </div>
          ))
        )}
      </div>
      <BottomNav />
    </div>
  );
}