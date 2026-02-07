import { createClient, SupabaseClient } from '@supabase/supabase-js'

let supabaseInstance: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (supabaseInstance) {
    return supabaseInstance
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase環境変数が設定されていません')
  }

  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey)
  return supabaseInstance
}

// 型定義
export interface Staff {
  id: string
  name: string
  is_active: boolean
  created_at: string
}

export interface ShiftRequest {
  id: string
  staff_id: string
  date: string
  start_time: string
  end_time: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export interface ShiftPeriod {
  id: string
  start_date: string
  end_date: string
  deadline: string
  is_confirmed: boolean
  created_at: string
}

export interface TimeRecord {
  id: string
  staff_id: string
  date: string
  clock_in: string | null
  break_start: string | null
  break_end: string | null
  clock_out: string | null
  created_at: string
  updated_at: string
}
