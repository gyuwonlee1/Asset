import { useState, useEffect } from "react";
import {
  Package,
  PackageCheck,
  Calendar,
  TrendingUp,
  Wrench,
  Clock,
} from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { fetchAssets, fetchTickets } from "@/lib/api";

const getStatsFromData = (assetCount: number, inUseCount: number, openTicketsCount: number) => [
  { name: "총 자산", value: String(assetCount), change: "", icon: Package, color: "blue" },
  { name: "사용중", value: String(inUseCount), change: "", icon: PackageCheck, color: "green" },
  { name: "만료 임박", value: "23", change: "+3", icon: Calendar, color: "orange" },
  { name: "열린 티켓", value: String(openTicketsCount), change: "", icon: Clock, color: "purple" },
];

const categoryData = [
  { name: "IT 장비", value: 450, color: "#3b82f6" },
  { name: "사무기기", value: 280, color: "#8b5cf6" },
  { name: "소프트웨어", value: 320, color: "#10b981" },
  { name: "기타", value: 184, color: "#f59e0b" },
];

const statusData = [
  { name: "사용중", count: 856 },
  { name: "재고", count: 234 },
  { name: "수리", count: 78 },
  { name: "분실", count: 12 },
  { name: "폐기", count: 54 },
];

const recentActivities = [
  {
    id: 1,
    type: "assignment",
    asset: "MacBook Pro 16",
    user: "김철수",
    action: "배정됨",
    time: "10분 전",
  },
  {
    id: 2,
    type: "ticket",
    asset: "Dell Monitor",
    user: "이영희",
    action: "수리 요청",
    time: "1시간 전",
  },
  {
    id: 3,
    type: "status",
    asset: "iPad Air",
    user: "박민수",
    action: "상태 변경: 수리 → 사용중",
    time: "2시간 전",
  },
  {
    id: 4,
    type: "assignment",
    asset: "Office 365 라이선스",
    user: "정수진",
    action: "회수됨",
    time: "3시간 전",
  },
];

const expiringAssets = [
  {
    id: 1,
    name: "SSL 인증서 - example.com",
    type: "인증서",
    expiresIn: "7일",
    status: "urgent",
  },
  {
    id: 2,
    name: "Microsoft 365 구독",
    type: "구독",
    expiresIn: "15일",
    status: "warning",
  },
  {
    id: 3,
    name: "도메인 - company.kr",
    type: "도메인",
    expiresIn: "28일",
    status: "normal",
  },
];

export function Dashboard() {
  const [stats, setStats] = useState(() => getStatsFromData(0, 0, 0));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchAssets(), fetchTickets()])
      .then(([assets, tickets]) => {
        const inUse = assets.filter((a) => a.status === "InUse").length;
        const openTickets = tickets.filter((t) => t.status === "Open").length;
        setStats(getStatsFromData(assets.length, inUse, openTickets));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">대시보드</h1>
        <p className="text-gray-600 mt-1">자산 관리 현황을 한눈에 확인하세요</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isPositive = stat.change.startsWith("+");
          return (
            <div
              key={stat.name}
              className="bg-white rounded-xl border border-gray-200 p-6"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center bg-${stat.color}-50`}
                >
                  <Icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
                {stat.change && (
                  <span
                    className={`text-sm font-medium ${
                      isPositive ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {stat.change}
                  </span>
                )}
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-semibold text-gray-900">
                  {stat.value}
                </h3>
                <p className="text-gray-600 mt-1">{stat.name}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            카테고리별 자산 분포
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            상태별 자산 현황
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Activity & Expiring Assets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            최근 활동
          </h3>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    activity.type === "assignment"
                      ? "bg-blue-50"
                      : activity.type === "ticket"
                        ? "bg-orange-50"
                        : "bg-green-50"
                  }`}
                >
                  {activity.type === "assignment" ? (
                    <TrendingUp
                      className={`w-5 h-5 ${
                        activity.type === "assignment"
                          ? "text-blue-600"
                          : "text-orange-600"
                      }`}
                    />
                  ) : activity.type === "ticket" ? (
                    <Wrench className="w-5 h-5 text-orange-600" />
                  ) : (
                    <PackageCheck className="w-5 h-5 text-green-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.asset}
                  </p>
                  <p className="text-sm text-gray-600">
                    {activity.user} · {activity.action}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expiring Assets */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            만료 예정 자산
          </h3>
          <div className="space-y-4">
            {expiringAssets.map((asset) => (
              <div
                key={asset.id}
                className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    asset.status === "urgent"
                      ? "bg-red-50"
                      : asset.status === "warning"
                        ? "bg-orange-50"
                        : "bg-yellow-50"
                  }`}
                >
                  <Calendar
                    className={`w-5 h-5 ${
                      asset.status === "urgent"
                        ? "text-red-600"
                        : asset.status === "warning"
                          ? "text-orange-600"
                          : "text-yellow-600"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {asset.name}
                  </p>
                  <p className="text-sm text-gray-600">{asset.type}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        asset.status === "urgent"
                          ? "bg-red-100 text-red-700"
                          : asset.status === "warning"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {asset.expiresIn} 후 만료
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
