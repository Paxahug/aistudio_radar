import React from 'react';
import { Coins, TrendingDown, DollarSign, Cpu, FileText } from 'lucide-react';
import type { CostEvent } from '../types/index.js';

interface CostCenterViewProps {
  summary: {
    total_runs: number;
    total_tokens_input: number;
    total_tokens_output: number;
    total_cost_usd: number;
    total_cost_vnd: number;
    exchange_rate: number;
  };
  events: CostEvent[];
}

export const CostCenterView: React.FC<CostCenterViewProps> = ({ summary, events }) => {
  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-stone-500 block mb-1">
            Tổng Chi Phí AI (USD)
          </span>
          <div className="text-2xl font-black text-stone-900 font-mono">
            ${summary.total_cost_usd}
          </div>
          <span className="text-[11px] text-stone-500 mt-1 block font-mono">
            gemini-3.8-flash pricing
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-stone-500 block mb-1">
            Quy Đổi VNĐ (Tỷ giá 25.400)
          </span>
          <div className="text-2xl font-black text-emerald-800 font-mono">
            {summary.total_cost_vnd.toLocaleString('vi-VN')} đ
          </div>
          <span className="text-[11px] text-emerald-700 mt-1 block font-medium">
            Tiết kiệm tối đa chi phí nghiên cứu
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-stone-500 block mb-1">
            Tokens Đầu Vào (Input)
          </span>
          <div className="text-2xl font-black text-stone-900 font-mono">
            {summary.total_tokens_input.toLocaleString()}
          </div>
          <span className="text-[11px] text-stone-500 mt-1 block font-mono">
            $0.10 / 1.000.000 tokens
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-stone-500 block mb-1">
            Tokens Đầu Ra (Output)
          </span>
          <div className="text-2xl font-black text-stone-900 font-mono">
            {summary.total_tokens_output.toLocaleString()}
          </div>
          <span className="text-[11px] text-stone-500 mt-1 block font-mono">
            $0.40 / 1.000.000 tokens
          </span>
        </div>
      </div>

      {/* Pricing Policy Box */}
      <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 text-xs text-stone-600 flex items-start gap-3">
        <Cpu className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-stone-900 block">
            Chính Sách Định Giá & Hạch Toán Token Gemini 3.8 Flash
          </span>
          <p className="leading-relaxed">
            Hệ thống tự động ghi nhận số lượng token thực tế từ phản hồi của API thông qua <code className="bg-stone-200/80 px-1 py-0.5 rounded font-mono">usageMetadata</code>. Chi phí được chuyển đổi theo tỷ giá cố định 25.400 VNĐ/USD và ghi vào sổ kiểm toán tài chính của từng tác vụ.
          </p>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-stone-100 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
            Sổ Nhật Ký Chi Phí Vận Hành (Cost Events Ledger)
          </h3>
          <span className="text-xs font-mono text-stone-400">{events.length} giao dịch</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-[10px] uppercase font-bold text-stone-500 border-b border-stone-100">
              <tr>
                <th className="p-3">Thời điểm</th>
                <th className="p-3">Danh mục</th>
                <th className="p-3">Nội dung chi phí</th>
                <th className="p-3 font-mono text-right">Tokens In/Out</th>
                <th className="p-3 font-mono text-right">Chi phí (USD)</th>
                <th className="p-3 font-mono text-right font-bold text-emerald-800">Chi phí (VNĐ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-stone-50/50 transition-colors">
                  <td className="p-3 font-mono text-stone-400 whitespace-nowrap">
                    {new Date(event.created_at).toLocaleString('vi-VN')}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase bg-stone-100 text-stone-700">
                      {event.category}
                    </span>
                  </td>
                  <td className="p-3 text-stone-800 font-medium">{event.description}</td>
                  <td className="p-3 font-mono text-right text-stone-600 whitespace-nowrap">
                    {event.tokens_input ? `${event.tokens_input} / ${event.tokens_output}` : '—'}
                  </td>
                  <td className="p-3 font-mono text-right text-stone-900 whitespace-nowrap">
                    ${event.cost_usd}
                  </td>
                  <td className="p-3 font-mono text-right font-bold text-emerald-800 whitespace-nowrap">
                    {event.cost_vnd.toLocaleString('vi-VN')} đ
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
