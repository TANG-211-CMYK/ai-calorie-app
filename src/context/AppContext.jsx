import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AppContext = createContext(null)

const DEFAULT_PROFILE = {
  height: 165,
  weight: 65,
  calorieDeficit: 500, age: 25, activityLevel: 'light',
  waterGoal: 2000,
}

function calcBMR(weight, height, age = 25, gender = 'female') {
  if (gender === 'male') return 10 * weight + 6.25 * height - 5 * age + 5
  return 10 * weight + 6.25 * height - 5 * age - 161
}

function calcDailyMaintenance(weight, height, gender = 'female') {
  const bmr = calcBMR(weight, height, 25, gender)
  return Math.round(bmr * 1.375)
}

function getToday() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

function getWeekRange() {
  const now = new Date()
  const day = now.getDay() || 7
  const monday = new Date(now)
  monday.setDate(now.getDate() - day + 1)
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  const fmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
  return { start: fmt(monday), end: fmt(sunday) }
}

export function AppProvider({ children }) {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('calorie_profile')
      return saved ? JSON.parse(saved) : { ...DEFAULT_PROFILE, onboarded: false }
    } catch { return { ...DEFAULT_PROFILE, onboarded: false } }
  })

  const [foodRecords, setFoodRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('calorie_food_records')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })

  const [weightRecords, setWeightRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('calorie_weight_records')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })

  const [waterRecords, setWaterRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('calorie_water_records')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })

  useEffect(() => { localStorage.setItem('calorie_profile', JSON.stringify(profile)) }, [profile])
  useEffect(() => { localStorage.setItem('calorie_food_records', JSON.stringify(foodRecords)) }, [foodRecords])
  useEffect(() => { localStorage.setItem('calorie_weight_records', JSON.stringify(weightRecords)) }, [weightRecords])
  useEffect(() => { localStorage.setItem('calorie_water_records', JSON.stringify(waterRecords)) }, [waterRecords])

  const gender = profile.gender || 'female'
  const latestWeight = weightRecords.length > 0
    ? weightRecords.sort((a, b) => b.date.localeCompare(a.date))[0].weight
    : profile.weight


  const bmrRaw = gender === 'male' 
    ? 10 * latestWeight + 6.25 * profile.height - 5 * (profile.age || 25) + 5 
    : 10 * latestWeight + 6.25 * profile.height - 5 * (profile.age || 25) - 161
  const bmr = Math.round(bmrRaw)
  const dailyMaintenance = calcDailyMaintenance(latestWeight, profile.height, gender, profile.age || 25, profile.activityLevel || 'light')
  const today = getToday()

  const todayIntake = foodRecords
    .filter(r => r.date === today)
    .reduce((sum, r) => sum + r.calories, 0)

  const todayWater = waterRecords
    .filter(r => r.date === today)
    .reduce((sum, r) => sum + r.amount, 0)

  const todayExercise = 0

  const remainingCalories = dailyMaintenance - profile.calorieDeficit - todayIntake + todayExercise
  const realDeficit = dailyMaintenance - todayIntake // 真实当日缺口：正=减脂，负=盈余
  const recommendedLimit = dailyMaintenance - profile.calorieDeficit

  const initialWeight = profile.weight
  const totalWeightLoss = initialWeight - latestWeight

  const streakDays = (() => {
    if (foodRecords.length === 0) return 0
    const days = [...new Set(foodRecords.map(r => r.date))]
    return days.length
  })()

  const totalFoodRecords = foodRecords.length

  const healthyDays = (() => {
    const byDate = {}
    foodRecords.forEach(r => {
      byDate[r.date] = (byDate[r.date] || 0) + r.calories
    })
    return Object.values(byDate).filter(cals => cals <= recommendedLimit).length
  })()

  const weekReport = (() => {
    const { start, end } = getWeekRange()
    const weekRecords = foodRecords.filter(r => r.date >= start && r.date <= end)
    const weekWeights = weightRecords.filter(r => r.date >= start && r.date <= end)
    const recordDays = [...new Set(weekRecords.map(r => r.date))].length
    const totalCals = weekRecords.reduce((s, r) => s + r.calories, 0)
    const avgCals = recordDays > 0 ? Math.round(totalCals / recordDays) : 0
    const byDate = {}
    weekRecords.forEach(r => { byDate[r.date] = (byDate[r.date] || 0) + r.calories })
    const healthyDaysInWeek = Object.values(byDate).filter(c => c <= recommendedLimit).length
    let weightChange = 0
    if (weekWeights.length >= 2) {
      const sorted = weekWeights.sort((a, b) => a.date.localeCompare(b.date))
      weightChange = Math.round((sorted[sorted.length - 1].weight - sorted[0].weight) * 10) / 10
    }
    const good = healthyDaysInWeek >= 5
    let encouragement
    if (good) encouragement = '太棒了！这周你做得非常好，继续保持健康的节奏，你离目标越来越近了';
    else if (healthyDaysInWeek >= 3) encouragement = '不错哦，这周有进步！再坚持一下，良好的习惯正在养成中';
    else encouragement = '没关系，每一餐都是新的开始。慢慢来，健康减脂是场马拉松，不是短跑';
    return { recordDays, avgCals, weightChange, healthyDaysInWeek, encouragement }
  })()

  const updateProfile = useCallback((updates) => {
    setProfile(prev => ({ ...prev, ...updates }))
  }, [])

  const completeOnboarding = useCallback(() => {
    setProfile(prev => ({ ...prev, onboarded: true }))
  }, [])

  const addFoodRecord = useCallback((record) => {
    const newRecord = { ...record, date: record.date || getToday(), id: Date.now() }
    setFoodRecords(prev => [newRecord, ...prev])
    return newRecord
  }, [])

  const addWaterRecord = useCallback((amount) => {
    const newRecord = { date: getToday(), amount, id: Date.now() }
    setWaterRecords(prev => [newRecord, ...prev])
  }, [])

  const addWeightRecord = useCallback((weight) => {
    const newRecord = { date: getToday(), weight, id: Date.now() }
    setWeightRecords(prev => [newRecord, ...prev])
  }, [])

  const clearAllData = useCallback(() => {
    setFoodRecords([])
    setWaterRecords([])
    setWeightRecords([])
    setProfile({ ...DEFAULT_PROFILE, onboarded: false })
  }, [])

  const value = {
    profile, foodRecords, weightRecords, waterRecords,
    dailyMaintenance, bmr, todayIntake, todayWater, todayExercise,
    remainingCalories, recommendedLimit, realDeficit, latestWeight,
    totalWeightLoss, streakDays, totalFoodRecords,
    healthyDays, weekReport, today,
    updateProfile, completeOnboarding, addFoodRecord,
    addWaterRecord, addWeightRecord, clearAllData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
