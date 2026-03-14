import { useParams, Link } from "react-router";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Edit,
  QrCode,
  Printer,
  Trash2,
  User,
  Package,
  Clock,
  TrendingDown,
  FileText,
} from "lucide-react";
import { fetchAssetById } from "@/lib/api";
import type { AssetDetail as AssetDetailType } from "@/lib/api";

const assignmentHistoryPlaceholder = [
  { id: 1, assignee: "-", assignedAt: "-", unassignedAt: null as string | null, note: "" },
];

const statusConfig = {
  InUse: { label: "사용중", color: "green" },
  InStock: { label: "재고", color: "blue" },
  Repair: { label: "수리", color: "orange" },
  Lost: { label: "분실", color: "red" },
  Retired: { label: "폐기", color: "gray" },
};

const ticketStatusConfig = {
  Open: { label: "열림", color: "blue" },
  InProgress: { label: "진행중", color: "orange" },
  Resolved: { label: "해결", color: "green" },
  Closed: { label: "닫힘", color: "gray" },
};

const priorityConfig = {
  Low: { label: "낮음", color: "gray" },
  Medium: { label: "보통", color: "blue" },
  High: { label: "높음", color: "orange" },
  Urgent: { label: "긴급", color: "red" },
};

export function AssetDetail() {
  const { id } = useParams();
  const [asset, setAsset] = useState<AssetDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchAssetById(id)
      .then(setAsset)
      .catch((e) => setError(e?.message ?? "로드 실패"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-6 text-gray-600">자산 로딩 중...</div>;
  if (error) return <div className="p-6 text-red-600">오류: {error}</div>;
  if (!asset) return <div className="p-6 text-gray-600">자산을 찾을 수 없습니다.</div>;

  const status = statusConfig[asset.status];
  const assignmentHistory =
    asset.assignee_name && asset.assigned_at
      ? [{ id: 1, assignee: asset.assignee_name, assignedAt: asset.assigned_at, unassignedAt: null as string | null, note: "현재 담당자" }]
      : assignmentHistoryPlaceholder;
  const relatedTickets: { id: number; title: string; status: string; priority: string; createdAt: string; assignee: string }[] = [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/assets"
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              {asset.name}
            </h1>
            <p className="text-gray-600 mt-1">{asset.asset_code}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <QrCode className="w-4 h-4" />
            <span>QR 생성</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Printer className="w-4 h-4" />
            <span>라벨 인쇄</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Edit className="w-4 h-4" />
            <span>수정</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              기본 정보
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">자산 코드</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.asset_code}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">카테고리</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.category}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">제조사</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.manufacturer ?? "—"}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">모델</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.model ?? "—"}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">시리얼 번호</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.serial_number ?? "—"}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">조직</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.org_unit ?? "—"}
                </p>
              </div>
              <div className="md:col-span-2">
                <label className="text-sm text-gray-600">설명</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.description ?? "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Financial Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              재무 정보
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">구매일</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.purchase_date ?? "—"}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">구매가</label>
                <p className="font-medium text-gray-900 mt-1">
                  ₩{(asset.purchase_price ?? 0).toLocaleString()}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">현재 장부가 (추정)</label>
                <p className="font-medium text-gray-900 mt-1">
                  ₩{(asset.current_value ?? 0).toLocaleString()}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-600">감가상각률</label>
                <p className="font-medium text-gray-900 mt-1">
                  {asset.purchase_price && asset.current_value != null ? ((1 - asset.current_value / asset.purchase_price) * 100).toFixed(1) : "0"}%
                </p>
              </div>
            </div>

            {/* Depreciation Details */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start gap-3">
                <TrendingDown className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">
                    감가상각 정보
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">방법:</span>
                      <span className="ml-2 font-medium text-gray-900">
                        {asset.depreciation?.method ?? "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">내용연수:</span>
                      <span className="ml-2 font-medium text-gray-900">
                        {asset.depreciation?.usefulLifeMonths ?? "—"}개월
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">월 감가액:</span>
                      <span className="ml-2 font-medium text-gray-900">
                        ₩{(asset.depreciation?.monthlyDepreciation ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">잔여기간:</span>
                      <span className="ml-2 font-medium text-gray-900">
                        {asset.depreciation?.remainingMonths ?? "—"}개월
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Assignment History */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              배정 이력
            </h2>
            <div className="space-y-4">
              {assignmentHistory.map((history, index) => (
                <div
                  key={history.id}
                  className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">
                        {history.assignee}
                      </p>
                      {!history.unassignedAt && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                          현재
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      배정일: {history.assignedAt}
                      {history.unassignedAt &&
                        ` - 회수일: ${history.unassignedAt}`}
                    </p>
                    {history.note && (
                      <p className="text-sm text-gray-500 mt-1">
                        {history.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              담당자 변경
            </button>
          </div>

          {/* Related Tickets */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                연관 티켓
              </h2>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                티켓 생성
              </button>
            </div>
            {relatedTickets.length > 0 ? (
              <div className="space-y-3">
                {relatedTickets.map((ticket) => {
                  const ticketStatus = ticketStatusConfig[ticket.status];
                  const priority = priorityConfig[ticket.priority];
                  return (
                    <Link
                      key={ticket.id}
                      to={`/tickets/${ticket.id}`}
                      className="block p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {ticket.title}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span
                              className={`px-2 py-0.5 text-xs rounded-full bg-${ticketStatus.color}-100 text-${ticketStatus.color}-700`}
                            >
                              {ticketStatus.label}
                            </span>
                            <span
                              className={`px-2 py-0.5 text-xs rounded-full bg-${priority.color}-100 text-${priority.color}-700`}
                            >
                              {priority.label}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500">
                          {ticket.createdAt}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                연관된 티켓이 없습니다
              </p>
            )}
          </div>
        </div>

        {/* Right Column - Quick Info */}
        <div className="space-y-6">
          {/* Status Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">상태</h3>
            <span
              className={`inline-flex px-3 py-1.5 text-sm font-medium rounded-full bg-${status.color}-100 text-${status.color}-700`}
            >
              {status.label}
            </span>
          </div>

          {/* Current Assignee */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">
              현재 담당자
            </h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-700 font-medium">김</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {asset.assignee_name ?? "—"}
                </p>
                <p className="text-sm text-gray-500">
                  {asset.assignee_email ?? "—"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  배정일: {asset.assigned_at ?? "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">
              빠른 작업
            </h3>
            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 px-4 py-2 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <User className="w-4 h-4 text-gray-600" />
                <span className="text-sm">담당자 변경</span>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-2 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Package className="w-4 h-4 text-gray-600" />
                <span className="text-sm">상태 변경</span>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-2 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <FileText className="w-4 h-4 text-gray-600" />
                <span className="text-sm">티켓 생성</span>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-2 text-left border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                <Trash2 className="w-4 h-4" />
                <span className="text-sm">자산 폐기</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
