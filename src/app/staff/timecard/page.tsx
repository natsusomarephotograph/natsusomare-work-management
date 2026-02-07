'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { ArrowLeft, Play, Pause, Coffee, LogOut } from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'

type TimeStatus = 'not_started' | 'working' | 'on_break' | 'finished'

interface TimeRecord {
  clockIn: string | null
  breakStart: string | null
  breakEnd: string | null
  clockOut: string | null
}

function TimecardContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const staffId = searchParams.get('staff')

  const [currentTime, setCurrentTime] = useState(new Date())
  const [status, setStatus] = useState<TimeStatus>('not_started')
  const [timeRecord, setTimeRecord] = useState<TimeRecord>({
    clockIn: null,
    breakStart: null,
    breakEnd: null,
    clockOut: null,
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editRecord, setEditRecord] = useState<TimeRecord>({
    clockIn: null,
    breakStart: null,
    breakEnd: null,
    clockOut: null,
  })

  // 現在時刻を更新
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleClockIn = () => {
    const now = format(new Date(), 'HH:mm')
    setTimeRecord({ ...timeRecord, clockIn: now })
    setStatus('working')
  }

  const handleBreakStart = () => {
    const now = format(new Date(), 'HH:mm')
    setTimeRecord({ ...timeRecord, breakStart: now })
    setStatus('on_break')
  }

  const handleBreakEnd = () => {
    const now = format(new Date(), 'HH:mm')
    setTimeRecord({ ...timeRecord, breakEnd: now })
    setStatus('working')
  }

  const handleClockOut = () => {
    const now = format(new Date(), 'HH:mm')
    setTimeRecord({ ...timeRecord, clockOut: now })
    setStatus('finished')
  }

  const handleSaveEdit = () => {
    setTimeRecord(editRecord)
    setIsEditing(false)
    // TODO: APIに送信
    alert('打刻を修正しました')
  }

  const openEditModal = () => {
    setEditRecord({ ...timeRecord })
    setIsEditing(true)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => router.push('/')} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-semibold text-gray-800">タイムカード</h1>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-6">
        {/* 現在時刻 */}
        <div className="text-center mb-8">
          <p className="text-gray-500 mb-1">
            {format(currentTime, 'yyyy年M月d日（E）', { locale: ja })}
          </p>
          <p className="text-5xl font-bold text-gray-800">
            {format(currentTime, 'HH:mm:ss')}
          </p>
        </div>

        {/* ステータス */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="text-center mb-6">
            <span className={`
              inline-block px-4 py-1 rounded-full text-sm font-medium
              ${status === 'not_started' ? 'bg-gray-100 text-gray-600' : ''}
              ${status === 'working' ? 'bg-green-100 text-green-700' : ''}
              ${status === 'on_break' ? 'bg-yellow-100 text-yellow-700' : ''}
              ${status === 'finished' ? 'bg-blue-100 text-blue-700' : ''}
            `}>
              {status === 'not_started' && '未出勤'}
              {status === 'working' && '勤務中'}
              {status === 'on_break' && '休憩中'}
              {status === 'finished' && '退勤済み'}
            </span>
          </div>

          {/* ボタン */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleClockIn}
              disabled={status !== 'not_started'}
              className="flex flex-col items-center gap-2 py-4 rounded-xl bg-green-500 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-green-600 transition-colors"
            >
              <Play className="w-6 h-6" />
              <span className="text-sm font-medium">出勤</span>
            </button>

            <button
              onClick={handleBreakStart}
              disabled={status !== 'working' || timeRecord.breakStart !== null}
              className="flex flex-col items-center gap-2 py-4 rounded-xl bg-yellow-500 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-yellow-600 transition-colors"
            >
              <Coffee className="w-6 h-6" />
              <span className="text-sm font-medium">休憩開始</span>
            </button>

            <button
              onClick={handleBreakEnd}
              disabled={status !== 'on_break'}
              className="flex flex-col items-center gap-2 py-4 rounded-xl bg-yellow-500 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-yellow-600 transition-colors"
            >
              <Pause className="w-6 h-6" />
              <span className="text-sm font-medium">休憩終了</span>
            </button>

            <button
              onClick={handleClockOut}
              disabled={status !== 'working'}
              className="flex flex-col items-center gap-2 py-4 rounded-xl bg-red-500 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-red-600 transition-colors"
            >
              <LogOut className="w-6 h-6" />
              <span className="text-sm font-medium">退勤</span>
            </button>
          </div>
        </div>

        {/* 本日の記録 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">本日の記録</h3>
            <button
              onClick={openEditModal}
              className="text-sm text-orange-500 hover:underline"
            >
              修正する
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-500">出勤</span>
              <span className="font-medium">{timeRecord.clockIn || '--:--'}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-500">休憩開始</span>
              <span className="font-medium">{timeRecord.breakStart || '--:--'}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-500">休憩終了</span>
              <span className="font-medium">{timeRecord.breakEnd || '--:--'}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-500">退勤</span>
              <span className="font-medium">{timeRecord.clockOut || '--:--'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 修正モーダル */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-semibold text-gray-800 mb-4">打刻を修正</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-500 mb-1">出勤</label>
                <input
                  type="time"
                  value={editRecord.clockIn || ''}
                  onChange={(e) => setEditRecord({ ...editRecord, clockIn: e.target.value || null })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">休憩開始</label>
                <input
                  type="time"
                  value={editRecord.breakStart || ''}
                  onChange={(e) => setEditRecord({ ...editRecord, breakStart: e.target.value || null })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">休憩終了</label>
                <input
                  type="time"
                  value={editRecord.breakEnd || ''}
                  onChange={(e) => setEditRecord({ ...editRecord, breakEnd: e.target.value || null })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">退勤</label>
                <input
                  type="time"
                  value={editRecord.clockOut || ''}
                  onChange={(e) => setEditRecord({ ...editRecord, clockOut: e.target.value || null })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                キャンセル
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex-1 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function TimecardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">読み込み中...</div>}>
      <TimecardContent />
    </Suspense>
  )
}
