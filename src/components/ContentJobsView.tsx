import React from 'react';
import { Film, CheckCircle2, Clock, Sparkles, Send, Copy, AlertCircle } from 'lucide-react';
import type { ContentJob, Product } from '../types/index.js';

interface ContentJobsViewProps {
  contentJobs: ContentJob[];
  products: Product[];
}

export const ContentJobsView: React.FC<ContentJobsViewProps> = ({
  contentJobs,
  products,
}) => {
  const productMap = new Map<string, Product>();
  products.forEach((p) => productMap.set(p.id, p));

  const formatVnd = (num: number) => `${num.toLocaleString('vi-VN')} đ`;

  const copyPayload = (job: ContentJob) => {
    navigator.clipboard.writeText(JSON.stringify(job, null, 2));
    alert('Đã sao chép hợp đồng JSON bàn giao vào clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Banner on Phase 2 Handoff Architecture */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700">
                <Film className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-stone-900">
                Hợp Đồng Bàn Giao Sản Xuất Nội Dung (Content Production Handoff)
              </h3>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed max-w-2xl">
              Giai đoạn 1 chuẩn hóa toàn bộ dữ liệu (phát ngôn đã được duyệt, liên kết bằng chứng, ngân sách tối đa và kịch bản brief) thành hợp đồng REST API sẵn sàng chuyển giao cho ứng dụng Content Production ở Giai đoạn 2.
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="text-2xl font-black text-indigo-900 font-mono">
              {contentJobs.length}
            </span>
            <span className="text-[10px] text-stone-400 block font-medium">Hợp đồng sẵn sàng</span>
          </div>
        </div>

        <div className="mt-3 p-3 bg-stone-900 rounded-xl text-[11px] font-mono text-emerald-400 flex items-center justify-between">
          <span>POST /api/v1/content-jobs · Status: ready_for_handoff</span>
          <span className="text-stone-400 text-[10px]">Chuẩn OpenAPI REST v1</span>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {contentJobs.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-stone-200">
            <Film className="w-10 h-10 text-stone-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-stone-700">Chưa có hợp đồng bàn giao nào</p>
            <p className="text-xs text-stone-500 mt-1">
              Vào danh sách sản phẩm đã duyệt và bấm "Bàn giao Phase 2" để khởi tạo kịch bản brief.
            </p>
          </div>
        ) : (
          contentJobs.map((job) => {
            const prod = productMap.get(job.product_id);
            return (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs hover:border-indigo-600/40 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase bg-indigo-100 text-indigo-800">
                        {job.target_platform}
                      </span>
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase bg-emerald-100 text-emerald-800">
                        {job.status}
                      </span>
                      <span className="text-xs font-mono text-stone-400">ID: {job.id}</span>
                    </div>
                    <h4 className="text-base font-bold text-stone-900 leading-snug">
                      {job.title}
                    </h4>
                    {prod && (
                      <p className="text-xs text-emerald-800 font-medium mt-0.5">
                        Sản phẩm: {prod.name} ({prod.brand})
                      </p>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs text-stone-400 block font-medium">Ngân sách tối đa</span>
                    <span className="text-base font-extrabold text-stone-900 font-mono">
                      {formatVnd(job.budget_limit_vnd)}
                    </span>
                  </div>
                </div>

                {/* Brief & Audience */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                      Đối tượng khán giả (Target Audience):
                    </span>
                    <p className="text-stone-700 leading-relaxed">{job.audience}</p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                    <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                      Kịch bản tóm tắt (Content Brief):
                    </span>
                    <p className="text-stone-700 leading-relaxed">{job.content_brief}</p>
                  </div>
                </div>

                {/* Approved Claims */}
                <div>
                  <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1.5">
                    Dữ kiện bằng chứng được phê duyệt sử dụng trong kịch bản:
                  </span>
                  <div className="space-y-1">
                    {job.approved_claims.map((claim, idx) => (
                      <div
                        key={idx}
                        className="text-xs text-stone-700 flex items-start gap-2 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{claim}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-stone-400 font-mono">
                    Khởi tạo: {new Date(job.created_at).toLocaleString('vi-VN')}
                  </span>
                  <button
                    onClick={() => copyPayload(job)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép Payload JSON</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
