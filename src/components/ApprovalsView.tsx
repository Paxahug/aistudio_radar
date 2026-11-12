import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  Search,
  Clock,
  ShieldCheck,
  User,
  History,
  FileText,
} from 'lucide-react';
import type { ApprovalEvent, AuditLog, Niche, Product } from '../types/index.js';
import { DemoBadge } from './DemoBadge.js';

interface ApprovalsViewProps {
  approvals: ApprovalEvent[];
  auditLogs: AuditLog[];
  niches: Niche[];
  products: Product[];
  onOpenApproval: (entityType: 'niche' | 'product', entityId: string, entityTitle: string) => void;
}

export const ApprovalsView: React.FC<ApprovalsViewProps> = ({
  approvals,
  auditLogs,
  niches,
  products,
  onOpenApproval,
}) => {
  const [activeTab, setActiveTab] = useState<'events' | 'audit'>('events');

  const pendingNiches = niches.filter((n) => n.status === 'discovered');
  const pendingProducts = products.filter((p) => p.status === 'discovered' || p.status === 'verified');

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'approved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'rejected':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'bookmarked':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-sky-100 text-sky-800 border-sky-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Pending Items Requiring Decision */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-stone-900 mb-3 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-700" />
            <span>Đối Tượng Đang Chờ Phê Duyệt (Awaiting Decision)</span>
          </span>
          <span className="text-xs font-mono text-stone-400">
            {pendingNiches.length} ngách · {pendingProducts.length} sản phẩm
          </span>
        </h3>

        {pendingNiches.length === 0 && pendingProducts.length === 0 ? (
          <p className="text-xs text-stone-500 italic p-4 text-center bg-stone-50 rounded-xl">
            Tất cả các ngách và sản phẩm hiện tại đã được đánh giá hoặc phê duyệt.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingNiches.map((n) => (
              <div
                key={n.id}
                className="p-3.5 rounded-xl border border-stone-200/80 bg-stone-50/50 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-stone-200 text-stone-700 uppercase font-bold">
                      Ngách
                    </span>
                    <DemoBadge isDemo={n.is_demo} />
                  </div>
                  <h4 className="text-xs font-bold text-stone-900 line-clamp-1">{n.vietnamese_title}</h4>
                  <span className="text-[11px] text-emerald-800 font-mono font-bold">
                    Điểm cơ hội: {n.opportunity_score}/100
                  </span>
                </div>
                <button
                  onClick={() => onOpenApproval('niche', n.id, n.vietnamese_title)}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white shrink-0 transition-colors shadow-xs"
                >
                  Ra quyết định
                </button>
              </div>
            ))}

            {pendingProducts.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-xl border border-stone-200/80 bg-stone-50/50 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-teal-100 text-teal-800 uppercase font-bold">
                      Sản phẩm
                    </span>
                    <DemoBadge isDemo={p.is_demo} />
                  </div>
                  <h4 className="text-xs font-bold text-stone-900 line-clamp-1">{p.name}</h4>
                  <span className="text-[11px] text-emerald-800 font-mono font-bold">
                    Hoa hồng: {p.is_commission_confirmed ? `${p.confirmed_commission_rate}% (Xác thực)` : `${p.assumed_commission_rate}% (Giả định)`}
                  </span>
                </div>
                <button
                  onClick={() => onOpenApproval('product', p.id, p.name)}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-teal-800 hover:bg-teal-700 text-white shrink-0 transition-colors shadow-xs"
                >
                  Ra quyết định
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabs: Approval Decision Events vs System Audit Logs */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
          <div className="flex items-center gap-2 p-1 bg-stone-200/60 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('events')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'events' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Quyết định phê duyệt ({approvals.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'audit' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Sổ nhật ký kiểm toán hệ thống ({auditLogs.length})</span>
            </button>
          </div>
        </div>

        {activeTab === 'events' ? (
          <div className="divide-y divide-stone-100">
            {approvals.length === 0 ? (
              <p className="p-8 text-center text-xs text-stone-500 italic">Chưa có quyết định phê duyệt nào.</p>
            ) : (
              approvals.map((appr) => (
                <div key={appr.id} className="p-4 hover:bg-stone-50/50 transition-colors text-xs">
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase border ${getActionBadge(
                          appr.action
                        )}`}
                      >
                        {appr.action}
                      </span>
                      <span className="font-mono text-stone-400 text-[11px]">
                        {appr.entity_type} · ID: {appr.entity_id}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-stone-400">
                      {new Date(appr.created_at).toLocaleString('vi-VN')}
                    </span>
                  </div>

                  <p className="text-stone-800 font-medium leading-relaxed mb-1.5">
                    "{appr.comment}"
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono">
                    <span className="flex items-center gap-1 text-stone-700">
                      <User className="w-3 h-3" />
                      <span>{appr.reviewer}</span>
                    </span>
                    <span>
                      {appr.previous_status} ➔ <strong className="text-stone-800">{appr.next_status}</strong>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="divide-y divide-stone-100 max-h-96 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 hover:bg-stone-50/50 transition-colors text-xs flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono font-bold text-stone-800 text-[11px]">{log.action}</span>
                    <span className="font-mono text-stone-400 text-[10px]">{log.entity_type}:{log.entity_id}</span>
                  </div>
                  <p className="text-stone-600 text-[11px]">{log.details}</p>
                </div>
                <div className="text-right text-[10px] font-mono text-stone-400">
                  {new Date(log.created_at).toLocaleTimeString('vi-VN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
