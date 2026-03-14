import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase env missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env"
  );
}

export const supabase = createClient(supabaseUrl ?? "", supabaseAnonKey ?? "");

// DB 타입 (Supabase 테이블과 일치)
export type UserRow = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  department: string | null;
  assigned_assets_count: number;
  created_tickets_count: number;
  joined_at: string;
};

export type AssetRow = {
  id: number;
  asset_code: string;
  name: string;
  category: string;
  type: string;
  status: string;
  assignee_id: number | null;
  purchase_date: string | null;
  purchase_price: number | null;
  current_value: number | null;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;
  org_unit: string | null;
  description: string | null;
  depreciation_method: string | null;
  useful_life_months: number | null;
  monthly_depreciation: number | null;
  remaining_months: number | null;
  assigned_at: string | null;
  created_at: string;
};

export type TicketRow = {
  id: number;
  title: string;
  description: string | null;
  asset_id: number | null;
  requester_id: number;
  assignee_id: number | null;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
};

export type TicketActivityRow = {
  id: number;
  ticket_id: number;
  type: string;
  actor_name: string;
  content: string;
  created_at: string;
};
