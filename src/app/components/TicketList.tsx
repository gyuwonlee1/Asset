import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Plus, Search, Clock, AlertCircle } from "lucide-react";
import { fetchTickets, type Ticket } from "@/lib/api";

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

export function TicketList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTickets()
      .then(setTickets)
      .catch((e) => setError(e?.message ?? "로드 실패"))
      .finally(() => setLoading(false));
  }, []);

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.requester.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || ticket.status === filterStatus;
    const matchesPriority =
      filterPriority === "all" || ticket.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  if (loading) return <div className="p-6 text-gray-600">티켓 목록 로딩 중...</div>;
  if (error) return <div className="p-6 text-red-600">오류: {error}</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">티켓 관리</h1>
          <p className="text-gray-600 mt-1">
            총 {tickets.length}개의 티켓
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          <span>티켓 생성</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="제목, 설명, 요청자 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">모든 상태</option>
            <option value="Open">열림</option>
            <option value="InProgress">진행중</option>
            <option value="Resolved">해결</option>
            <option value="Closed">닫힘</option>
          </select>

          {/* Priority Filter */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">모든 우선순위</option>
            <option value="Urgent">긴급</option>
            <option value="High">높음</option>
            <option value="Medium">보통</option>
            <option value="Low">낮음</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">
                {tickets.filter((t) => t.status === "Open").length}
              </p>
              <p className="text-sm text-gray-600">열림</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">
                {tickets.filter((t) => t.status === "InProgress").length}
              </p>
              <p className="text-sm text-gray-600">진행중</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">
                {tickets.filter((t) => t.status === "Resolved").length}
              </p>
              <p className="text-sm text-gray-600">해결</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">
                {tickets.filter((t) => t.priority === "Urgent").length}
              </p>
              <p className="text-sm text-gray-600">긴급</p>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-200">
          {filteredTickets.map((ticket) => {
            const status = statusConfig[ticket.status];
            const priority = priorityConfig[ticket.priority];
            return (
              <Link
                key={ticket.id}
                to={`/tickets/${ticket.id}`}
                className="block p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">
                        {ticket.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-xs rounded-full bg-${status.color}-100 text-${status.color}-700 flex-shrink-0`}
                      >
                        {status.label}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-xs rounded-full bg-${priority.color}-100 text-${priority.color}-700 flex-shrink-0`}
                      >
                        {priority.label}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{ticket.description}</p>
                    {ticket.asset && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-lg">
                        <span className="font-medium">{ticket.asset?.code}</span>
                        <span>·</span>
                        <span>{ticket.asset?.name}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                      <span>요청자: {ticket.requester}</span>
                      {ticket.assignee && (
                        <>
                          <span>·</span>
                          <span>담당자: {ticket.assignee}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>생성: {ticket.createdAt}</span>
                      <span>·</span>
                      <span>수정: {ticket.updatedAt}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            총 {filteredTickets.length}개 중 1-{filteredTickets.length}개 표시
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              이전
            </button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded-lg">
              1
            </button>
            <button className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50">
              다음
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
