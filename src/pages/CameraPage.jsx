import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Image, X, ChevronLeft, Loader, Plus, Check, Flame, ThumbsUp, AlertTriangle } from 'lucide-react'
import { recognizeFood } from '../services/foodApi'
import { useApp } from '../context/AppContext'
import BottomNav from '../components/BottomNav'

const PROGRESS_STAGES = [
  { label: '正在识别食物...', detail: 'AI 视觉分析中' },
  { label: '正在估算重量...', detail: '计算食物份量' },
  { label: '正在分析营养...', detail: '蛋白质、碳水、脂肪' },
  { label: '正在评估热量...', detail: '判断是否适合减脂' },
]

const bubbleColors = [
  { bg: 'rgba(240,168,120,0.9)', text: 'white' },
  { bg: 'rgba(123,200,164,0.9)', text: 'white' },
  { bg: 'rgba(139,92,246,0.9)', text: 'white' },
  { bg: 'rgba(59,130,246,0.9)', text: 'white' },
]

export default function CameraPage() {
  const navigate = useNavigate()
  const { addFoodRecord } = useApp()
  const fileInputRef = useRef(null)
  const galleryInputRef = useRef(null)
  const [image, setImage] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progressStage, setProgressStage] = useState(0)
  const [error, setError] = useState('')
  const [results, setResults] = useState(null) // { foods, advice }
  const [addedItems, setAddedItems] = useState(new Set())
  const [showBubbles, setShowBubbles] = useState(false)

  // 进度条动画
  useEffect(() => {
    if (!isAnalyzing) { setProgressStage(0); return }
    const timers = PROGRESS_STAGES.map((_, i) =>
      setTimeout(() => setProgressStage(i), (i + 1) * 800)
    )
    return () => timers.forEach(clearTimeout)
  }, [isAnalyzing])

  // 气泡动画
  useEffect(() => {
    if (results?.foods?.length > 0) {
      const t = setTimeout(() => setShowBubbles(true), 300)
      return () => clearTimeout(t)
    }
    setShowBubbles(false)
  }, [results])

  const handleTakePhoto = () => fileInputRef.current?.click()
  const handlePickFromGallery = () => galleryInputRef.current?.click()

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setImage(ev.target.result)
      setResults(null)
      setAddedItems(new Set())
      setError('')
      setTimeout(() => handleAnalyzeWithImage(ev.target.result), 300)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleRetake = () => {
    setImage(null); setResults(null); setAddedItems(new Set()); setError('')
  }

  const handleAnalyzeWithImage = async (imgSrc) => {
    if (!imgSrc) return
    setIsAnalyzing(true)
    setError('')
    setResults(null)
    try {
      const data = await recognizeFood(imgSrc)
      // data is now { foods, advice } from server
      const positioned = (data.foods || data || []).map((f, i) => ({
        ...f,
        x: 15 + Math.random() * 50,
        y: 15 + i * 22 + Math.random() * 10,
      }))
      setResults({ foods: positioned, advice: data.advice || '' })
    } catch (err) {
      console.error(err)
      setError('识别失败，请重试')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleAddFood = (index) => {
    const food = results.foods[index]
    if (!food?.name) return
    addFoodRecord({
      name: food.name, calories: food.suggestedCalories || food.calories || 0,
      weight: food.suggestedWeight || food.weight || 0,
      protein: food.protein || 0, carbs: food.carbs || 0, fat: food.fat || 0,
      category: food.category || '其他',
    })
    setAddedItems(prev => new Set([...prev, index]))
  }

  const getEmoji = (cat) => {
    const m = { '肉类': '🥩', '蔬菜': '🥬', '主食': '🍚', '海鲜': '🐟', '水果': '🍎', '家常菜': '🍳' }
    return m[cat] || '🍽️'
  }

  const foods = results?.foods || []
  const advice = results?.advice || ''

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#000', position: 'relative', paddingBottom: '70px' }}>
      {/* 顶栏 */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 16px 8px', background: 'linear-gradient(180deg, rgba(0,0,0,0.5), transparent)' }}>
        <button onClick={() => navigate(-1)}
          style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(8px)', border: 'none', cursor: 'pointer' }}>
          <ChevronLeft size={22} color="white" />
        </button>
        <span style={{ color: 'white', fontWeight: 500, fontSize: 14 }}>
          {isAnalyzing ? 'AI 识别中...' : results ? '识别结果' : '拍照识别热量'}
        </span>
        <div style={{ width: 40 }} />
      </div>

      {/* 画面 */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        {image ? (
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <img src={image} alt="food" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />

            {/* 食物气泡 */}
            {foods.map((food, i) => {
              const color = bubbleColors[i % bubbleColors.length]
              const isAdded = addedItems.has(i)
              return (
                <div key={i} style={{
                  position: 'absolute', left: food.x + '%', top: food.y + '%', zIndex: 25,
                  opacity: showBubbles && !isAnalyzing ? 1 : 0,
                  transform: showBubbles && !isAnalyzing ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.5)',
                  transition: `all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.15}s`,
                }}>
                  <div onClick={() => !isAdded && handleAddFood(i)} style={{
                    background: isAdded ? 'rgba(255,255,255,0.25)' : color.bg,
                    backdropFilter: 'blur(12px)', borderRadius: 16, padding: '10px 14px',
                    color: isAdded ? 'rgba(255,255,255,0.6)' : color.text, fontSize: 13,
                    fontWeight: 600, whiteSpace: 'nowrap', boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                    display: 'flex', alignItems: 'center', gap: 8, cursor: isAdded ? 'default' : 'pointer',
                  }}>
                    <span style={{ fontSize: 22 }}>{getEmoji(food.category)}</span>
                    <div>
                      <div style={{ fontSize: 13, lineHeight: 1.2 }}>
                        {food.name}
                        {food.suitable !== undefined && (
                          <span style={{ marginLeft: 4, fontSize: 11, color: food.suitable ? '#4ade80' : '#fbbf24' }}>
                            {food.suitable ? '✓' : '!'}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>
                        {food.calories}
                        <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.8 }}> 千卡</span>
                      </div>
                      {food.calorieLevel && (
                        <div style={{ fontSize: 10, opacity: 0.8 }}>{food.calorieLevel}</div>
                      )}
                    </div>
                    {!isAdded ? (
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 4 }}>
                        <Plus size={14} />
                      </div>
                    ) : (
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 4 }}>
                        <Check size={14} />
                      </div>
                    )}
                  </div>
                  <div style={{ width: 0, height: 0, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderTop: '8px solid ' + (isAdded ? 'rgba(255,255,255,0.25)' : color.bg), marginLeft: 20, marginTop: -1 }} />
                </div>
              )
            })}

            {/* AI 减脂建议条 */}
            {advice && !isAnalyzing && (
              <div style={{
                position: 'absolute', top: 60, left: 16, right: 16, zIndex: 28,
                opacity: showBubbles ? 1 : 0, transform: showBubbles ? 'translateY(0)' : 'translateY(-10px)',
                transition: 'all 0.5s ease-out 0.3s',
              }}>
                <div style={{
                  background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(16px)',
                  borderRadius: 14, padding: '12px 16px',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{ fontSize: 20 }}>💡</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: 'white', fontSize: 13, fontWeight: 500, lineHeight: 1.3 }}>{advice}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.7)', padding: 20 }}>
            <Camera size={80} strokeWidth={1} style={{ margin: '0 auto 20px', display: 'block', opacity: 0.3 }} />
            <p style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>对准食物拍照</p>
            <p style={{ fontSize: 14, opacity: 0.5 }}>AI 视觉识别 · 实时分析热量</p>
          </div>
        )}

        {/* ===== 进度条覆盖层 ===== */}
        {isAnalyzing && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', zIndex: 50, padding: 40 }}>
            {/* AI 大脑图标 */}
            <div style={{ marginBottom: 24, animation: 'pulse 1.5s ease-in-out infinite' }}>
              <span style={{ fontSize: 48 }}>🧠</span>
            </div>

            {/* 进度步骤 */}
            <div style={{ width: '100%', maxWidth: 300 }}>
              {PROGRESS_STAGES.map((stage, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, opacity: i <= progressStage ? 1 : 0.3, transition: 'opacity 0.3s' }}>
                  {/* 状态图标 */}
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: i < progressStage ? '#10b981' : i === progressStage ? '#F0A878' : 'rgba(255,255,255,0.15)',
                    transition: 'background 0.3s',
                  }}>
                    {i < progressStage ? (
                      <Check size={16} color="white" />
                    ) : i === progressStage ? (
                      <Loader size={16} color="white" style={{ animation: 'spin 1s linear infinite' }} />
                    ) : (
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.3)' }} />
                    )}
                  </div>
                  {/* 文字 */}
                  <div>
                    <p style={{ color: 'white', fontSize: 14, fontWeight: 500 }}>{stage.label}</p>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>{stage.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* 进度条 */}
            <div style={{ width: '100%', maxWidth: 280, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginTop: 8, overflow: 'hidden' }}>
              <div style={{
                height: '100%', background: 'linear-gradient(90deg, #F0A878, #7BC8A4)',
                borderRadius: 2, width: ((progressStage + 1) / PROGRESS_STAGES.length * 100) + '%',
                transition: 'width 0.5s ease',
              }} />
            </div>
          </div>
        )}

        {error && (
          <div style={{ position: 'absolute', bottom: 140, left: 16, right: 16, zIndex: 50 }}>
            <div style={{ background: 'rgba(239,68,68,0.9)', color: 'white', fontSize: 14, borderRadius: 12, padding: '12px 16px', textAlign: 'center' }}>
              {error}
            </div>
          </div>
        )}
      </div>

      {/* 底部 */}
      <div style={{ padding: '12px 24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, background: 'linear-gradient(0deg, rgba(0,0,0,0.9), transparent)', zIndex: 30 }}>
        {!image ? (
          <>
            <button onClick={handlePickFromGallery}
              style={{ width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: 'none', cursor: 'pointer' }}>
              <Image size={22} color="white" />
            </button>
            <button onClick={handleTakePhoto}
              style={{ width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid rgba(255,255,255,0.6)', background: 'white', cursor: 'pointer', boxShadow: '0 0 30px rgba(255,255,255,0.2)' }}>
              <Camera size={36} strokeWidth={1.5} color="#F0A878" />
            </button>
            <div style={{ width: 48 }} />
          </>
        ) : results ? (
          <>
            <button onClick={handleRetake}
              style={{ width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: 'none', cursor: 'pointer' }}>
              <X size={22} color="white" />
            </button>
            <button onClick={() => navigate('/')}
              style={{ padding: '16px 32px', borderRadius: 16, fontSize: 16, fontWeight: 600, color: 'white', background: 'linear-gradient(135deg, #7BC8A4, #5BA88C)', border: 'none', cursor: 'pointer' }}>
              ✓ 完成，回首页
            </button>
          </>
        ) : (
          <>
            <button onClick={handleRetake}
              style={{ width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: 'none', cursor: 'pointer' }}>
              <X size={22} color="white" />
            </button>
            <button onClick={() => handleAnalyzeWithImage(image)} disabled={isAnalyzing}
              style={{ padding: '16px 40px', borderRadius: 16, fontSize: 16, fontWeight: 600, color: 'white', background: 'linear-gradient(135deg, #F0A878, #E89868)', border: 'none', cursor: isAnalyzing ? 'not-allowed' : 'pointer', opacity: isAnalyzing ? 0.7 : 1 }}>
              {isAnalyzing ? '识别中...' : '开始识别'}
            </button>
          </>
        )}
        <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileSelect} style={{ display: 'none' }} />
        <input ref={galleryInputRef} type="file" accept="image/*" onChange={handleFileSelect} style={{ display: 'none' }} />
      </div>

      <BottomNav />
    </div>
  )
}