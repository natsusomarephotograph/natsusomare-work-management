'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Clock, Settings } from 'lucide-react'

// 仮のスタッフリスト（後でSupabaseから取得）
const STAFF_LIST = [
  { id: '1', name: '田中太郎' },
  { id: '2', name: '佐藤花子' },
  { id: '3', name: '鈴木一郎' },
  { id: '4', name: '高橋美咲' },
  { id: '5', name: '伊藤健太' },
]

export default function Home() {
  const router = useRouter()
  const [selectedStaff, setSelectedStaff] = useState('')

  const handleNavigate = (path: string) => {
    if (!selectedStaff) {
      alert('スタッフを選択してください')
      return
    }
    router.push(`${path}?staff=${selectedStaff}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      <div className="max-w-md mx-auto px-4 py-12">
        {/* ヘッダー */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            ナツソマレ
          </h1>
          <p className="text-gray-500">勤怠管理システム</p>
        </div>

        {/* スタッフ選択 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            あなたの名前を選択
          </label>
          <select
            value={selectedStaff}
            onChange={(e) => setSelectedStaff(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50"
          >
            <option value="">選択してください</option>
            {STAFF_LIST.map((staff) => (
              <option key={staff.id} value={staff.id}>
                {staff.name}
              </option>
            ))}
          </select>
        </div>

        {/* メニュー */}
        <div className="space-y-4">
          <button
            onClick={() => handleNavigate('/staff')}
            className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition-shadow"
          >
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-orange-600" />
            </div>
            <div className="text-left">
              <h2 className="font-semibold text-gray-800">シフト希望を出す</h2>
              <p className="text-sm text-gray-500">希望の日時を登録</p>
            </div>
          </button>

          <button
            onClick={() => handleNavigate('/staff/timecard')}
            className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition-shadow"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-left">
              <h2 className="font-semibold text-gray-800">タイムカード</h2>
              <p className="text-sm text-gray-500">出勤・退勤を記録</p>
            </div>
          </button>
        </div>

        {/* 管理者リンク */}
        <div className="mt-12 text-center">
          <button
            onClick={() => router.push('/admin')}
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600"
          >
            <Settings className="w-4 h-4" />
            管理者ページ
          </button>
        </div>
      </div>
    </div>
  )
}
