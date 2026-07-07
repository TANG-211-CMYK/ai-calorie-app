import { useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Beef, Wheat, Droplet, Check, ChevronLeft, Info } from 'lucide-react'

const FOOD_ICONS = {
  '主食': '🍚', '肉类': '🍖', '蔬菜': '🥬', '水果': '🍎', '海鲜': '🐟',
  '快餐': '🍔', '零食': '🍪', '外卖': '🥡', '蛋类': '🥚', '乳制品': '🧀',
  '豆制品': '🫘', '饮品': '🥤', '日料': '🍣', '小吃': '🍢', '家常菜': '🍳',
}

function getAnalysisComment(results) {
  const totalCal = results.reduce((s, r) => s + (r.calories || 0), 0)
  const totalProtein = results.reduce((s, r) => s + (r.protein || 0), 0)
  
  if (results.length === 0) return { icon: '❌', text: '未识别到食物', color: 'text-red-600' }
  if (totalCal < 200) return { icon: '🌱', text: '轻量级餐食，适合减脂期', color: 'text-green-600' }
  if (totalCal > 600) return { icon: '🍽️', text: '丰盛餐食，注意适量', color: 'text-orange-600' }
  if (totalProtein > 25) return { icon: '💪', text: '高蛋白，适合增肌', color: 'text-blue-600' }
  if (totalProtein < 10) return { icon: '🥗', text: '蛋白质偏少，建议补充', color: 'text-yellow-600' }
  return { icon: '✅', text: '营养搭配均衡', color: 'text-green-600' }
}

function NutritionCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${bg}`}>
      <Icon size={16} strokeWidth={2} className={color} />
      <span className={color}>{label} {value}g</span>
    </div>
  )
}

export default function ResultPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { addFoodRecord } = useApp()
  const { results, image } = location.state || {}

  if (!results || results.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="flex items-center px-6 pt-6 pb-4">
          <button onClick={() => navigate(-1)} className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center">
            <ChevronLeft size={20} strokeWidth={1.5} className="text-gray-600" />
          </button>
          <span className="flex-1 text-center font-semibold text-lg text-gray-900">识别结果</span>
          <div className="w-12" />
        </div>
        <div className="flex flex-col items-center justify-center py-20 px-6">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-6">
            <span className="text-3xl">❌</span>
          </div>
          <p className="text-xl font-bold text-gray-900 mb-2">未识别到食物</p>
          <p className="text-gray-600 text-center mb-6">换个角度，让食物在画面中更清晰一些试试</p>
          <button onClick={() => navigate('/camera')} className="px-8 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 active:scale-[0.98] transition-all">
            再去拍一张
          </button>
        </div>
      </div>
    )
  }

  const totalCalories = results.reduce((s, r) => s + (r.calories || 0), 0)
  const totalProtein = results.reduce((s, r) => s + (r.protein || 0), 0)
  const totalCarbs = results.reduce((s, r) => s + (r.carbs || 0), 0)
  const totalFat = results.reduce((s, r) => s + (r.fat || 0), 0)
  const analysisComment = getAnalysisComment(results)

  const handleAddAll = () => {
    results.forEach(r => {
      addFoodRecord({
        foodName: r.name || '未命名',
        weight: r.weight || 0,
        calories: r.calories || 0,
        protein: r.protein || 0,
        carbs: r.carbs || 0,
        fat: r.fat || 0,
        imageUrl: image || null,
      })
    })
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 顶部栏 */}
      <div className="flex items-center px-6 pt-6 pb-4">
        <button onClick={() => navigate(-1)} className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center">
          <ChevronLeft size={20} strokeWidth={1.5} className="text-gray-600" />
        </button>
        <span className="flex-1 text-center font-semibold text-lg text-gray-900">识别结果</span>
        <div className="w-12" />
      </div>

      <div className="px-6">
        {/* 分析评论 */}
        <div className="mb-6">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{analysisComment.icon}</span>
              <p className={`text-sm font-medium ${analysisComment.color}`}>{analysisComment.text}</p>
            </div>
          </div>
        </div>

        {/* 总热量卡片 */}
        <div className="mb-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600 mb-2">总热量</p>
              <p className="text-5xl font-bold text-gray-900 mb-1">{totalCalories}</p>
              <p className="text-sm text-gray-500">千卡</p>
            </div>
          </div>
        </div>

        {/* 营养素分析 */}
        <div className="mb-6">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-3">营养素分析</p>
            <div className="grid grid-cols-3 gap-3">
              <NutritionCard icon={Beef} label="蛋白质" value={totalProtein.toFixed(1)} color="text-red-500" bg="bg-red-50" />
              <NutritionCard icon={Wheat} label="碳水" value={totalCarbs.toFixed(1)} color="text-yellow-500" bg="bg-yellow-50" />
              <NutritionCard icon={Droplet} label="脂肪" value={totalFat.toFixed(1)} color="text-blue-500" bg="bg-blue-50" />
            </div>
          </div>
        </div>

        {/* 食物列表 */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-3">识别结果</p>
          <div className="space-y-3">
            {results.map((r, i) => {
              const emoji = FOOD_ICONS[r.category] || '🍽️'
              const sw = r.suggestedWeight || r.weight
              const sc = r.suggestedCalories || r.calories
              return (
                <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 animate-fade-in-up"
                  style={{ animationDelay: (0.1 * (i + 1)) + 's' }}>
                  {/* 食物信息 */}
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-xl">
                      {emoji}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">{r.name || '未识别'}</h3>
                        {r.category && (
                          <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">{r.category}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>约 {r.weight || 0}g</span>
                        <span>•</span>
                        <span className="font-medium text-gray-900">{r.calories || 0} 千卡</span>
                      </div>
                    </div>
                  </div>

                  {/* AI 建议 */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-start gap-2">
                      <Info size={16} strokeWidth={1.5} className="text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-800 mb-1">
                          建议食用 {sw}g（{sc} 千卡）
                        </p>
                        <p className="text-xs text-gray-600">
                          {sc < (r.calories || sc + 1) ? '适量减少，控制热量摄入' : '这个份量刚刚好'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="pb-6">
          <button onClick={handleAddAll}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold text-lg shadow-lg hover:shadow-xl active:scale-[0.98] transition-all mb-3">
            <div className="flex items-center justify-center gap-2">
              <Check size={20} strokeWidth={1.5} />
              全部加入今日饮食记录
            </div>
          </button>
          <p className="text-center text-xs text-gray-500 mb-3">
            加入后自动同步首页数据，本次识别计为 1 次饮食记录
          </p>
          <button onClick={() => navigate('/camera')}
            className="w-full py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 active:scale-[0.98] transition-all">
            继续拍照识别
          </button>
        </div>
      </div>
    </div>
  )
}