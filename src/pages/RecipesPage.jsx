import BottomNav from '../components/BottomNav';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Clock, Users, Flame } from 'lucide-react';

const CATEGORIES = ['早餐', '午餐', '晚餐', '减脂加餐', '低卡零食'];

const RECIPES = {
  '早餐': [
    { name: '牛油果鸡蛋全麦吐司', kcal: 320, time: '10分钟', emoji: '🥑' },
    { name: '燕麦蓝莓酸奶杯', kcal: 250, time: '5分钟', emoji: '🫐' },
    { name: '鸡蛋白菜豆腐汤', kcal: 180, time: '15分钟', emoji: '🥚' },
  ],
  '午餐': [
    { name: '香煎鸡胸肉配西兰花', kcal: 350, time: '20分钟', emoji: '🥩' },
    { name: '三文鱼牛油果沙拉', kcal: 420, time: '15分钟', emoji: '🐟' },
  ],
  '晚餐': [
    { name: '番茄虾仁意面', kcal: 380, time: '25分钟', emoji: '🍝' },
    { name: '清蒸鲈鱼配时蔬', kcal: 280, time: '20分钟', emoji: '🐠' },
  ],
  '减脂加餐': [
    { name: '希腊酸奶果仁杯', kcal: 150, time: '3分钟', emoji: '🥜' },
    { name: '蛋白棒能量球', kcal: 180, time: '10分钟', emoji: '⚡' },
  ],
  '低卡零食': [
    { name: '烤紫菜脆片', kcal: 80, time: '10分钟', emoji: '🌿' },
    { name: '苹果肉桂脆片', kcal: 120, time: '30分钟', emoji: '🍎' },
  ],
};

export default function RecipesPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('早餐');

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: '80px' }}>
      <div style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <button onClick={() => navigate(-1)} style={{ background: 'white', border: 'none', borderRadius: '12px', padding: '8px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <ChevronLeft size={20} />
          </button>
          <h1 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e293b' }}>减脂专属健康食谱</h1>
        </div>

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '16px' }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveTab(cat)}
              style={{
                padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '500',
                border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
                background: cat === activeTab ? '#F0A878' : 'white',
                color: cat === activeTab ? 'white' : '#64748b',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              }}>
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(RECIPES[activeTab] || []).map((recipe, i) => (
            <div key={i} style={{ background: 'white', borderRadius: '16px', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', cursor: 'pointer' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ fontSize: '40px', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFF3E8', borderRadius: '14px' }}>
                  {recipe.emoji}
                </div>
                <div style={{ flex: '1' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '6px' }}>{recipe.name}</h4>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#94a3b8' }}>
                      <Flame size={14} /> {recipe.kcal} 千卡
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#94a3b8' }}>
                      <Clock size={14} /> {recipe.time}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}