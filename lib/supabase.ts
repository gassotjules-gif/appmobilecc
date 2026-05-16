import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Company = {
  id: string
  name: string
  email: string
  is_admin: boolean
  is_active: boolean
  created_at: string
}

export type MenuItem = {
  id: string
  category: string
  name: string
  description: string | null
  price: number
  is_available: boolean
}

export type Order = {
  id: string
  order_number: number
  client_name: string
  client_phone: string | null
  company_id: string | null
  is_company_order: boolean
  status: 'pending' | 'preparing' | 'ready' | 'delivered'
  total: number
  notes: string | null
  created_at: string
  updated_at: string
  companies?: Company
  order_items?: OrderItem[]
}

export type OrderItem = {
  id: string
  order_id: string
  menu_item_id: string | null
  item_name: string
  item_price: number
  quantity: number
}

export type Review = {
  id: string
  client_name: string
  employee_name: string | null
  rating: number
  comment: string | null
  created_at: string
}

export type Reservation = {
  id: string
  client_name: string
  client_phone: string | null
  table_number: number
  reservation_date: string
  reservation_time: string
  guests: number
  status: 'confirmed' | 'cancelled'
  notes: string | null
  created_at: string
}
