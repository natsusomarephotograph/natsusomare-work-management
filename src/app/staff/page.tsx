'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { ArrowLeft, Plus, Trash2, Calendar, Clock } from 'lucide-react'
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isBefore } from 'date-fns'
import { ja } from 'date-fns/locale'

interface ShiftEntry {
  id: string
  date: string
  startTime: string
  endTime: string
}

function ShiftRequestContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const staffId = searchParams.get('staff')

  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [shifts, setShifts] = useState<ShiftEntry[]>([])
  const [startTime, setStartTime] = useState('11:00')
  const [endTime, setEndTime] = useState('18:00')

  // カレンダーの日付を取得
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // 曜日ヘッダー
  const weekDays = ['日', '月', '火', '水', '木', '金', '土']

  // 月初めの空白を埋める
  const startDayOfWeek = monthStart.getDay()
  const emptyDays = Array(startDayOfWeek).fill(null)

  const handleAddShift = () => {
    if (!selectedDate) return

    const newShift: ShiftEntry = {
      id: Date.now().toString(),
      date: format(selectedDate, 'yyyy-MM-dd'),
      startTime,
      endTime,
    }

    setShifts([...shifts, newShift])
    setSelectedDate(null)
  }

  const handleRemoveShift = (id: string) => {
    setShifts(shifts.filter(s => s.id !== id))
  }

  const handleSubmit = () => {
    if (shifts.length === 0) {
      alert('シフト希望を追加してください')
      return
    }
    // TODO: APIに送信
    alert('シフト希望を提出しました')
    router.push('/')
  }

  const getShiftsForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return shifts.filter(s => s.date === dateStr)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => router.push('/')} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-semibold text-gray-800">シフト希望</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* カレンダー */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setCurrentMonth(addDays(monthStart, -1))}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              ←
            </button>
            <h2 className="font-semibold">
              {format(currentMonth, 'yyyy年M月', { locale: ja })}
            </h2>
            <button
              onClick={() => setCurrentMonth(addDays(monthEnd, 1))}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              →
            </button>
          </div>

          {/* 曜日 */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day, i) => (
              <div
                key={day}
                className={`text-center text-sm py-2 ${
                  i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : 'text-gray-500'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* 日付 */}
          <div className="grid grid-cols-7 gap-1">
            {emptyDays.map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {days.map((day) => {
              const dayShifts = getShiftsForDate(day)
              const isPast = isBefore(day, new Date()) && !isToday(day)
              const isSelected = selectedDate && format(selectedDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => !isPast && setSelectedDate(day)}
                  disabled={isPast}
                  className={`
                    aspect-square rounded-lg flex flex-col items-center justify-center text-sm relative
                    ${isPast ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-orange-50'}
                    ${isToday(day) ? 'ring-2 ring-orange-500' : ''}
                    ${isSelected ? 'bg-orange-500 text-white' : ''}
                  `}
                >
                  {format(day, 'd')}
                  {dayShifts.length > 0 && (
                    <div className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-orange-500'}`} />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* 時間選択（日付選択時のみ表示） */}
        {selectedDate && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-4">
              {format(selectedDate, 'M月d日（E）', { locale: ja })}の希望時間
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-500 mb-1">開始</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <span className="text-gray-400 mt-6">〜</span>
              <div className="flex-1">
                <label className="block text-sm text-gray-500 mb-1">終了</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
            </div>
            <button
              onClick={handleAddShift}
              className="mt-4 w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              追加
            </button>
          </div>
        )}

        {/* 登録済みシフト一覧 */}
        {shifts.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-4">登録済みの希望</h3>
            <div className="space-y-2">
              {shifts
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((shift) => (
                  <div
                    key={shift.id}
                    className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{format(new Date(shift.date), 'M/d（E）', { locale: ja })}</span>
                      <Clock className="w-4 h-4 text-gray-400 ml-2" />
                      <span>{shift.startTime} 〜 {shift.endTime}</span>
                    </div>
                    <button
                      onClick={() => handleRemoveShift(shift.id)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* 提出ボタン */}
        <button
          onClick={handleSubmit}
          disabled={shifts.length === 0}
          className="w-full py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          シフト希望を提出
        </button>
      </div>
    </div>
  )
}

export default function ShiftRequestPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">読み込み中...</div>}>
      <ShiftRequestContent />
    </Suspense>
  )
}
