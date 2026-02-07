'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Calendar, Users, Clock, Check, X, Bell } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns'
import { ja } from 'date-fns/locale'

// 仮のパスワード（本番では環境変数で管理）
const ADMIN_PASSWORD = 'natsu2024'

// 仮のスタッフリスト
const STAFF_LIST = [
  { id: '1', name: '田中太郎' },
  { id: '2', name: '佐藤花子' },
  { id: '3', name: '鈴木一郎' },
  { id: '4', name: '高橋美咲' },
  { id: '5', name: '伊藤健太' },
]

// 仮のシフト希望データ
const MOCK_REQUESTS = [
  { id: '1', staffId: '1', staffName: '田中太郎', date: '2025-02-10', startTime: '11:00', endTime: '18:00', status: 'pending' },
  { id: '2', staffId: '1', staffName: '田中太郎', date: '2025-02-11', startTime: '11:00', endTime: '18:00', status: 'pending' },
  { id: '3', staffId: '2', staffName: '佐藤花子', date: '2025-02-10', startTime: '14:00', endTime: '20:00', status: 'pending' },
  { id: '4', staffId: '3', staffName: '鈴木一郎', date: '2025-02-12', startTime: '11:00', endTime: '15:00', status: 'approved' },
]

type Tab = 'requests' | 'calendar' | 'staff'

export default function AdminPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('requests')
  const [requests, setRequests] = useState(MOCK_REQUESTS)
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true)
      setPasswordError(false)
    } else {
      setPasswordError(true)
    }
  }

  const handleApprove = (id: string) => {
    setRequests(requests.map(r =>
      r.id === id ? { ...r, status: 'approved' } : r
    ))
  }

  const handleReject = (id: string) => {
    setRequests(requests.map(r =>
      r.id === id ? { ...r, status: 'rejected' } : r
    ))
  }

  const handleNotifyLine = () => {
    // TODO: LINE通知を送信
    alert('LINEグループに通知を送信しました')
  }

  // 提出済みスタッフのチェック
  const submittedStaffIds = [...new Set(requests.map(r => r.staffId))]
  const pendingStaff = STAFF_LIST.filter(s => !submittedStaffIds.includes(s.id))

  // パスワード画面
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-sm">
          <h1 className="text-xl font-bold text-gray-800 mb-6 text-center">管理者ログイン</h1>

          <div className="mb-4">
            <label className="block text-sm text-gray-500 mb-2">パスワード</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                passwordError ? 'border-red-500' : 'border-gray-200'
              }`}
              placeholder="パスワードを入力"
            />
            {passwordError && (
              <p className="text-red-500 text-sm mt-2">パスワードが正しくありません</p>
            )}
          </div>

          <button
            onClick={handleLogin}
            className="w-full py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600"
          >
            ログイン
          </button>

          <button
            onClick={() => router.push('/')}
            className="w-full mt-4 text-sm text-gray-400 hover:text-gray-600"
          >
            戻る
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/')} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-gray-800">管理者ページ</h1>
          </div>
          <button
            onClick={handleNotifyLine}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
          >
            <Bell className="w-4 h-4" />
            LINE通知
          </button>
        </div>

        {/* タブ */}
        <div className="max-w-4xl mx-auto px-4 flex gap-4">
          <button
            onClick={() => setActiveTab('requests')}
            className={`py-3 px-1 border-b-2 text-sm font-medium transition-colors ${
              activeTab === 'requests'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            シフト希望
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`py-3 px-1 border-b-2 text-sm font-medium transition-colors ${
              activeTab === 'calendar'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            カレンダー
          </button>
          <button
            onClick={() => setActiveTab('staff')}
            className={`py-3 px-1 border-b-2 text-sm font-medium transition-colors ${
              activeTab === 'staff'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            スタッフ
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* シフト希望タブ */}
        {activeTab === 'requests' && (
          <div>
            {/* 未提出者 */}
            {pendingStaff.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                <h3 className="font-medium text-yellow-800 mb-2">未提出のスタッフ</h3>
                <div className="flex flex-wrap gap-2">
                  {pendingStaff.map(staff => (
                    <span key={staff.id} className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                      {staff.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 希望一覧 */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">シフト希望一覧</h2>
              </div>

              <div className="divide-y divide-gray-100">
                {requests.filter(r => r.status === 'pending').map(request => (
                  <div key={request.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{request.staffName}</p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(request.date), 'M/d（E）', { locale: ja })} {request.startTime}〜{request.endTime}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(request.id)}
                        className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleReject(request.id)}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}

                {requests.filter(r => r.status === 'pending').length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    保留中のシフト希望はありません
                  </div>
                )}
              </div>
            </div>

            {/* 承認済み */}
            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">承認済み</h2>
              </div>

              <div className="divide-y divide-gray-100">
                {requests.filter(r => r.status === 'approved').map(request => (
                  <div key={request.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{request.staffName}</p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(request.date), 'M/d（E）', { locale: ja })} {request.startTime}〜{request.endTime}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                      承認済み
                    </span>
                  </div>
                ))}

                {requests.filter(r => r.status === 'approved').length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    承認済みのシフトはありません
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* カレンダータブ */}
        {activeTab === 'calendar' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                ←
              </button>
              <h2 className="font-semibold">
                {format(currentMonth, 'yyyy年M月', { locale: ja })}
              </h2>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                →
              </button>
            </div>

            {/* 簡易カレンダー表示 */}
            <div className="grid grid-cols-7 gap-1">
              {['日', '月', '火', '水', '木', '金', '土'].map((day, i) => (
                <div key={day} className={`text-center text-sm py-2 ${i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : 'text-gray-500'}`}>
                  {day}
                </div>
              ))}
              {eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) }).map(day => {
                const dayRequests = requests.filter(r => r.date === format(day, 'yyyy-MM-dd') && r.status === 'approved')
                return (
                  <div key={day.toISOString()} className="aspect-square p-1 border border-gray-100 rounded">
                    <div className="text-sm text-gray-600">{format(day, 'd')}</div>
                    {dayRequests.length > 0 && (
                      <div className="text-xs text-orange-600">{dayRequests.length}人</div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* スタッフタブ */}
        {activeTab === 'staff' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-800">スタッフ一覧</h2>
              <button className="text-sm text-orange-500 hover:underline">
                + 追加
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              {STAFF_LIST.map(staff => (
                <div key={staff.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-orange-600" />
                    </div>
                    <span className="font-medium text-gray-800">{staff.name}</span>
                  </div>
                  <button className="text-sm text-gray-400 hover:text-gray-600">
                    編集
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
