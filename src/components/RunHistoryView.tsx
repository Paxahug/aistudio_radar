import React, { useState } from 'react';
import { History, Clock, CheckCircle2, XCircle, AlertCircle, Terminal, Coins } from 'lucide-react';
import type { ResearchRun } from '../types/index.js';

interface RunHistoryViewProps {
  runs: ResearchRun[];
}

export const RunHistoryView: React.FC<RunHistoryViewProps> = ({ runs }) => {
  const [selectedRun, setSelectedRun] = useState<ResearchRun | null>(runs[0] || null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'running':
        return 'bg-sky-100 text-sky-800 border-sky-300 animate-pulse';
      case 'failed':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Runs List (1 col) */}
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-xs space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 pb-2 border-b border-stone-100 flex items-center justify-between">
            <span>Danh sách tác vụ ({runs.length})</span>
            <History className="w-4 h-4 text-stone-400" />
          </h3>

          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {runs.map((run) => {
              const isSelected = selectedRun?.id === run.id;
              return (
                <div
                  key={run.id}
                  onClick={() => setSelectedRun(run)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-emerald-50/70 border-emerald-600/50 shadow-xs'
                      : 'border-stone-200/80 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`px-1.5 py-0.2 rounded font-mono font-bold text-[10px] uppercase border ${getStatusBadge(
                        run.status
                      )}`}
                    >
                      {run.status}
                    </span>
                    <span className="font-mono text-stone-400 text-[10px]">
                      {new Date(run.created_at).toLocaleTimeString('vi-VN')}
                    </span>
                  </div>

                  <h4 className="font-bold text-stone-900 line-clamp-1 mb-1">
                    {run.query_keyword}
                  </h4>

                  <div className="flex items-center justify-between text-[10px] font-mono text-stone-500">
                    <span>{run.run_type}</span>
                    <span>{run.execution_ms}ms</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Run Details & Status Log (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          {selectedRun ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-stone-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`px-2 py-0.5 rounded font-mono font-bold text-xs border ${getStatusBadge(
                        selectedRun.status
                      )}`}
                    >
                      {selectedRun.status}
                    </span>
                    <span className="text-xs font-mono text-stone-400">ID: {selectedRun.id}</span>
                  </div>
                  <h3 className="text-base font-bold text-stone-900">
                    Từ khóa: "{selectedRun.query_keyword}"
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5 font-mono">
                    Loại: {selectedRun.run_type} · Mô hình: {selectedRun.model_used}
                  </p>
                </div>

                <div className="text-right shrink-0 font-mono text-xs">
                  <span className="text-stone-400 block text-[10px]">Chi phí ước tính</span>
                  <span className="text-base font-extrabold text-emerald-800">
                    ${selectedRun.estimated_cost_usd}
                  </span>
                  <span className="text-[10px] text-stone-500 block">
                    ~{Math.round(selectedRun.estimated_cost_usd * 25400)} VNĐ
                  </span>
                </div>
              </div>

              {/* Execution Metrics */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-stone-50 rounded-xl text-xs font-mono text-center">
                <div>
                  <span className="text-stone-400 block text-[10px]">Thời gian thực thi</span>
                  <span className="font-bold text-stone-900">{selectedRun.execution_ms} ms</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px]">Tokens Input</span>
                  <span className="font-bold text-stone-900">{selectedRun.tokens_input}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px]">Tokens Output</span>
                  <span className="font-bold text-stone-900">{selectedRun.tokens_output}</span>
                </div>
              </div>

              {/* Status Log Terminal Box */}
              <div>
                <span className="text-xs font-bold text-stone-700 block mb-2 flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-emerald-700" />
                  <span>Nhật Ký Từng Bước Thời Gian Thực (Execution Log)</span>
                </span>
                <div className="p-4 bg-stone-950 text-emerald-400 font-mono text-xs rounded-xl space-y-1.5 max-h-80 overflow-y-auto shadow-inner">
                  {selectedRun.status_log.map((log, i) => (
                    <div key={i} className="leading-relaxed">
                      {log}
                    </div>
                  ))}
                  {selectedRun.error_message && (
                    <div className="text-rose-400 font-bold">
                      [LỖI] {selectedRun.error_message}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-stone-200">
              <History className="w-10 h-10 text-stone-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-stone-700">Chọn một tác vụ để xem chi tiết</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
