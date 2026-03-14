import { useParams, Link } from "react-router";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Package,
  Clock,
  MessageSquare,
  Edit,
  Trash2,
} from "lucide-react";
import { fetchTicketById, type TicketDetail as TicketDetailType, type TicketActivity } from "@/lib/api";

const statusConfig = {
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

export function TicketDetail() {
  const { id } = useParams();
  const [ticket, setTicket] = useState<TicketDetailType | null>(null);
  const [activityLog, setActivityLog] = useState<TicketActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchTicketById(id)
      .then(({ ticket: t, activities }) => {
        setTicket(t);
        setActivityLog(activities);
      })
      .catch((e) => setError(e?.message ?? "로드 실패"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-6 text-gray-600">티켓 로딩 중...</div>;
  if (error) return <div className="p-6 text-red-600">오류: {error}</div>;
  if (!ticket) return <div className="p-6 text-gray-600">티켓을 찾을 수 없습니다.</div>;

  const status = statusConfig[ticket.status];
  const priority = priorityConfig[ticket.priority];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1">
          <Link
            to="/tickets"
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg mt-1"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-2xl font-semibold text-gray-900">
                {ticket.title}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-1 text-sm rounded-full bg-${status.color}-100 text-${status.color}-700`}
              >
                {status.label}
              </span>
              <span
                className={`px-2 py-1 text-sm rounded-full bg-${priority.color}-100 text-${priority.color}-700`}
              >
                {priority.label}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Edit className="w-4 h-4" />
            <span>수정</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-red-300 text-red-600 rounded-lg hover:bg-red-50">
            <Trash2 className="w-4 h-4" />
            <span>삭제</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details & Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">설명</h2>
            <p className="text-gray-700 whitespace-pre-wrap">
              {ticket.description}
            </p>
          </div>

          {/* Activity Log */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              활동 로그
            </h2>
            <div className="space-y-4">
              {[...activityLog].reverse().map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        activity.type === "comment"
                          ? "bg-blue-100"
                          : activity.type === "status_change"
                            ? "bg-orange-100"
                            : "bg-gray-100"
                      }`}
                    >
                      {activity.type === "comment" ? (
                        <MessageSquare
                          className={`w-5 h-5 ${
                            activity.type === "comment"
                              ? "text-blue-600"
                              : "text-gray-600"
                          }`}
                        />
                      ) : (
                        <Clock className="w-5 h-5 text-orange-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">
                          {activity.actor}
                        </span>
                        <span className="text-xs text-gray-500">
                          {activity.timestamp}
                        </span>
                      </div>
                      <p className="text-gray-700">{activity.content}</p>
                    </div>
                  </div>
                ))}
            </div>

            {/* Add Comment */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <textarea
                placeholder="댓글 작성..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <div className="flex justify-end mt-2">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  댓글 추가
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Info */}
        <div className="space-y-6">
          {/* Related Asset */}
          {ticket.asset && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-sm font-medium text-gray-600 mb-3">
                연관 자산
              </h3>
              <Link
                to={`/assets/${ticket.asset.id}`}
                className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {ticket.asset.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {ticket.asset.code}
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Requester */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">요청자</h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-gray-600 font-medium">김</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {ticket.requester.name}
                </p>
                <p className="text-sm text-gray-500">
                  {ticket.requester.email}
                </p>
              </div>
            </div>
          </div>

          {/* Assignee */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">담당자</h3>
            {ticket.assignee ? (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-700 font-medium">이</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {ticket.assignee.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {ticket.assignee.email}
                  </p>
                </div>
              </div>
            ) : (
              <button className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                담당자 지정
              </button>
            )}
          </div>

          {/* Timestamps */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">타임라인</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">생성:</span>
                <span className="text-gray-900">{ticket.createdAt}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">수정:</span>
                <span className="text-gray-900">{ticket.updatedAt}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">
              상태 변경
            </h3>
            <div className="space-y-2">
              <button className="w-full px-4 py-2 text-left border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                열림으로 변경
              </button>
              <button className="w-full px-4 py-2 text-left border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                진행중으로 변경
              </button>
              <button className="w-full px-4 py-2 text-left border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                해결됨으로 변경
              </button>
              <button className="w-full px-4 py-2 text-left border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                닫기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
