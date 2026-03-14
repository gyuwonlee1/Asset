import { supabase } from "./supabase";
import type { UserRow, AssetRow, TicketRow, TicketActivityRow } from "./supabase";

export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  department: string;
  assignedAssets: number;
  createdTickets: number;
  joinedAt: string;
};

export type Asset = {
  id: number;
  assetCode: string;
  name: string;
  category: string;
  type: string;
  status: string;
  assignee: string;
  purchaseDate: string;
  value: string;
};

export type AssetDetail = AssetRow & {
  assignee_name?: string;
  assignee_email?: string;
  assigned_at?: string;
  depreciation?: {
    method: string;
    usefulLifeMonths: number;
    monthlyDepreciation: number;
    remainingMonths: number;
  };
};

export type Ticket = {
  id: number;
  title: string;
  description: string;
  asset: { id: number; code: string; name: string } | null;
  requester: string;
  assignee: string | null;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
};

export type TicketDetail = {
  id: number;
  title: string;
  description: string;
  asset: { id: number; code: string; name: string } | null;
  requester: { name: string; email: string };
  assignee: { name: string; email: string } | null;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
};

export type TicketActivity = {
  id: number;
  type: string;
  actor: string;
  content: string;
  timestamp: string;
};

function userRowToUser(r: UserRow): User {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    role: r.role,
    status: r.status,
    department: r.department ?? "",
    assignedAssets: r.assigned_assets_count,
    createdTickets: r.created_tickets_count,
    joinedAt: r.joined_at,
  };
}

function formatDate(iso: string) {
  return iso.slice(0, 10);
}

function formatDateTime(iso: string) {
  return iso.replace("T", " ").slice(0, 16);
}

function formatValue(price: number | null, isYearly?: boolean) {
  if (price == null) return "-";
  const s = price.toLocaleString();
  return isYearly ? `₩${s}/년` : `₩${s.toLocaleString()}`;
}

export async function fetchUsers(): Promise<User[]> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .order("id", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(userRowToUser);
}

export async function fetchAssets(): Promise<Asset[]> {
  const { data: assets, error: assetsError } = await supabase
    .from("assets")
    .select("*, assignee:users!assignee_id(name)")
    .order("id", { ascending: true });
  if (assetsError) throw assetsError;

  return (assets ?? []).map((a: AssetRow & { assignee?: { name: string } | { name: string }[] | null }) => {
    const assigneeObj = a.assignee;
    const assigneeName =
      assigneeObj && !Array.isArray(assigneeObj) && assigneeObj.name
        ? assigneeObj.name
        : Array.isArray(assigneeObj) && assigneeObj[0]
          ? (assigneeObj[0] as { name: string }).name
          : "—";
    const value =
      a.type === "INTANGIBLE" && a.purchase_price
        ? formatValue(a.purchase_price, true)
        : a.current_value != null
          ? formatValue(a.current_value)
          : a.purchase_price != null
            ? formatValue(a.purchase_price)
            : "—";
    return {
      id: a.id,
      assetCode: a.asset_code,
      name: a.name,
      category: a.category,
      type: a.type,
      status: a.status,
      assignee: assigneeName,
      purchaseDate: a.purchase_date ? formatDate(a.purchase_date) : "—",
      value,
    };
  });
}

export async function fetchAssetById(id: string): Promise<AssetDetail | null> {
  const { data, error } = await supabase
    .from("assets")
    .select("*, assignee:users!assignee_id(name, email)")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  const a = data as AssetRow & { assignee?: { name: string; email: string } | { name: string; email: string }[] | null };
  const assignee = a.assignee && !Array.isArray(a.assignee) ? a.assignee : Array.isArray(a.assignee) && a.assignee[0] ? a.assignee[0] : null;
  return {
    ...data,
    assignee_name: assignee?.name,
    assignee_email: assignee?.email,
    assigned_at: a.assigned_at ? formatDate(a.assigned_at) : undefined,
    depreciation:
      a.depreciation_method != null
        ? {
            method: a.depreciation_method,
            usefulLifeMonths: a.useful_life_months ?? 0,
            monthlyDepreciation: a.monthly_depreciation ?? 0,
            remainingMonths: a.remaining_months ?? 0,
          }
        : undefined,
  } as AssetDetail;
}

export async function fetchTickets(): Promise<Ticket[]> {
  const { data: tickets, error } = await supabase
    .from("tickets")
    .select(
      "*, requester:users!tickets_requester_id_fkey(name), assignee:users!tickets_assignee_id_fkey(name), asset:assets(id, asset_code, name)"
    )
    .order("id", { ascending: true });
  if (error) throw error;

  return (tickets ?? []).map((t: TicketRow & { requester?: { name: string }[]; assignee?: { name: string }[]; asset?: { id: number; asset_code: string; name: string } | null }) => {
    const requesterName = Array.isArray(t.requester) && t.requester[0] ? (t.requester[0] as { name: string }).name : "";
    const assigneeName = Array.isArray(t.assignee) && t.assignee[0] ? (t.assignee[0] as { name: string }).name : null;
    const asset = t.asset && !Array.isArray(t.asset) ? { id: (t.asset as { id: number }).id, code: (t.asset as { asset_code: string }).asset_code, name: (t.asset as { name: string }).name } : null;
    return {
      id: t.id,
      title: t.title,
      description: t.description ?? "",
      asset,
      requester: requesterName,
      assignee: assigneeName,
      status: t.status,
      priority: t.priority,
      createdAt: formatDate(t.created_at),
      updatedAt: formatDate(t.updated_at),
    };
  });
}

export async function fetchTicketById(id: string): Promise<{
  ticket: TicketDetail | null;
  activities: TicketActivity[];
}> {
  const { data: ticket, error: ticketError } = await supabase
    .from("tickets")
    .select(
      "*, requester:users!tickets_requester_id_fkey(name, email), assignee:users!tickets_assignee_id_fkey(name, email), asset:assets(id, asset_code, name)"
    )
    .eq("id", id)
    .single();
  if (ticketError || !ticket) {
    return { ticket: null, activities: [] };
  }

  const t = ticket as TicketRow & {
    requester?: { name: string; email: string }[] | { name: string; email: string };
    assignee?: { name: string; email: string }[] | { name: string; email: string } | null;
    asset?: { id: number; asset_code: string; name: string } | null;
  };
  const requester = Array.isArray(t.requester) ? t.requester[0] : t.requester;
  const assignee = Array.isArray(t.assignee) ? t.assignee[0] : t.assignee;
  const asset = t.asset && !Array.isArray(t.asset) ? t.asset : null;

  const ticketDetail: TicketDetail = {
    id: t.id,
    title: t.title,
    description: t.description ?? "",
    asset: asset ? { id: asset.id, code: asset.asset_code, name: asset.name } : null,
    requester: requester ? { name: requester.name, email: requester.email } : { name: "", email: "" },
    assignee: assignee ? { name: assignee.name, email: assignee.email } : null,
    status: t.status,
    priority: t.priority,
    createdAt: formatDateTime(t.created_at),
    updatedAt: formatDateTime(t.updated_at),
  };

  const { data: activities, error: actError } = await supabase
    .from("ticket_activities")
    .select("*")
    .eq("ticket_id", id)
    .order("created_at", { ascending: false });
  if (actError) return { ticket: ticketDetail, activities: [] };

  const activityList: TicketActivity[] = (activities ?? []).map((a: TicketActivityRow) => ({
    id: a.id,
    type: a.type,
    actor: a.actor_name,
    content: a.content,
    timestamp: formatDateTime(a.created_at),
  }));

  return { ticket: ticketDetail, activities: activityList };
}
