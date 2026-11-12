import React from 'react';
import {
  Compass,
  Layers,
  ShoppingBag,
  FileCheck2,
  Film,
  Coins,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Clock,
} from 'lucide-react';
import type { Niche, Product, EvidenceClaim, ContentJob } from '../types/index.js';
import { DemoBadge } from './DemoBadge.js';

interface DashboardViewProps {
  summary: {
    total_niches: number;
    approved_niches: number;
    niche_approval_rate: number;
    total_products: number;
    approved_products: number;
    total_claims: number;
    verified_claims: number;
    claim_verification_rate: number;
    total_content_jobs: number;
    ready_content_jobs: number;
    costs: {
      total_runs: number;
      total_tokens_input: number;
      total_tokens_output: number;
      total_cost_usd: number;
      total_cost_vnd: number;
      exchange_rate: number;
    };
  } | null;
  niches: Niche[];
  products: Product[];
  claims: EvidenceClaim[];
  contentJobs: ContentJob[];
  onNavigate: (tab: any) => void;
  onSelectNiche: (nicheId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  summary,
  niches,
  products,
  claims,
  contentJobs,
  onNavigate,
  onSelectNiche,
}) => {
  const topNiches = [...niches].sort((a, b) => b.opportunity_score - a.opportunity_score).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white p-6 sm:p-8 shadow-sm">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-700/50 border border-emerald-500/30 text-emerald-200 text-xs font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>Phân tích dữ liệu Tiếp thị Liên kết · Thị trường Việt Nam</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white mb-2">
            Affiliate Intelligence Hub — Giai đoạn 1
          </h2>
          <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed mb-5">
            Khám phá ngách kinh doanh sinh lời tại Shopee & TikTok Shop, đối soát bằng chứng độc lập, tách biệt hoa hồng giả định với hoa hồng thực tế và đóng gói hợp đồng bàn giao sang sản xuất nội dung.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('research')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-900 text-xs font-bold hover:bg-emerald-50 transition-colors shadow-sm"
            >
              <Compass className="w-4 h-4 text-emerald-700" />
              <span>Khởi tạo nghiên cứu ngách mới</span>
            </button>
            <button
              onClick={() => onNavigate('financial')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800/80 hover:bg-emerald-800 text-white border border-emerald-600/40 text-xs font-semibold transition-colors"
            >
              <span>Giả lập tài chính & ROI</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Niches */}
        <div
          onClick={() => onNavigate('niches')}
          className="bg-white p-4 rounded-xl border border-stone-200/80 hover:border-emerald-600/50 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Ngách Khảo Sát</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100 transition-colors">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-stone-900 tracking-tight font-mono">
            {summary?.total_niches ?? niches.length}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500 mt-1">
            <span className="text-emerald-700 font-semibold">{summary?.approved_niches ?? 1} đã duyệt</span>
            <span>·</span>
            <span>{summary?.niche_approval_rate ?? 33}% tỷ lệ duyệt</span>
          </div>
        </div>

        {/* Card 2: Products */}
        <div
          onClick={() => onNavigate('products')}
          className="bg-white p-4 rounded-xl border border-stone-200/80 hover:border-emerald-600/50 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Sản Phẩm Thẩm Định</span>
            <div className="p-1.5 rounded-lg bg-teal-50 text-teal-700 group-hover:bg-teal-100 transition-colors">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-stone-900 tracking-tight font-mono">
            {summary?.total_products ?? products.length}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500 mt-1">
            <span className="text-teal-700 font-semibold">{summary?.approved_products ?? 2} đã duyệt</span>
            <span>·</span>
            <span>Hoa hồng 8.0 - 12%</span>
          </div>
        </div>

        {/* Card 3: Evidence & Claims */}
        <div
          onClick={() => onNavigate('evidence')}
          className="bg-white p-4 rounded-xl border border-stone-200/80 hover:border-emerald-600/50 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Dữ Kiện Bằng Chứng</span>
            <div className="p-1.5 rounded-lg bg-sky-50 text-sky-700 group-hover:bg-sky-100 transition-colors">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-stone-900 tracking-tight font-mono">
            {summary?.total_claims ?? claims.length}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500 mt-1">
            <span className="text-sky-700 font-semibold">{summary?.verified_claims ?? 4} đã xác minh</span>
            <span>·</span>
            <span>Nguồn Hạng A</span>
          </div>
        </div>

        {/* Card 4: Content Jobs */}
        <div
          onClick={() => onNavigate('content-jobs')}
          className="bg-white p-4 rounded-xl border border-stone-200/80 hover:border-emerald-600/50 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Bàn Giao Nội Dung</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 group-hover:bg-indigo-100 transition-colors">
              <Film className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-stone-900 tracking-tight font-mono">
            {summary?.ready_content_jobs ?? contentJobs.length}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500 mt-1">
            <span className="text-indigo-700 font-semibold">Sẵn sàng Phase 2</span>
            <span>·</span>
            <span>Hợp đồng chuẩn</span>
          </div>
        </div>

        {/* Card 5: AI Cost */}
        <div
          onClick={() => onNavigate('costs')}
          className="bg-white p-4 rounded-xl border border-stone-200/80 hover:border-emerald-600/50 hover:shadow-xs transition-all cursor-pointer group col-span-2 md:col-span-1"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Chi Phí Token AI</span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700 group-hover:bg-amber-100 transition-colors">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-stone-900 tracking-tight font-mono">
            ${summary?.costs.total_cost_usd ?? '0.00043'}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500 mt-1">
            <span className="text-amber-700 font-semibold">~{summary?.costs.total_cost_vnd ?? 11} VNĐ</span>
            <span>·</span>
            <span>{(summary?.costs.total_tokens_input ?? 1840) + (summary?.costs.total_tokens_output ?? 620)} tokens</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Top Ranked Opportunities & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Opportunities List (2 Columns) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
            <div>
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <span>Top Ngách Tiềm Năng Được Xếp Hạng</span>
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Tính toán theo trọng số: Nhu cầu (25%), Tăng trưởng (20%), Tiềm năng hoa hồng (25%), Cạnh tranh (15%), Khả thi nội dung (15%)
              </p>
            </div>
            <button
              onClick={() => onNavigate('niches')}
              className="text-xs font-semibold text-emerald-800 hover:text-emerald-700 flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {topNiches.map((niche, idx) => (
              <div
                key={niche.id}
                onClick={() => onSelectNiche(niche.id)}
                className="p-4 rounded-xl border border-stone-200/70 hover:border-emerald-600/50 hover:bg-stone-50/50 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-700 font-mono text-xs flex items-center justify-center font-bold">
                      #{idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-stone-900 group-hover:text-emerald-800 transition-colors">
                      {niche.vietnamese_title}
                    </h4>
                    <DemoBadge isDemo={niche.is_demo} />
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-lg font-extrabold text-emerald-800 font-mono">
                      {niche.opportunity_score}
                    </span>
                    <span className="text-[11px] text-stone-400 font-medium">/100</span>
                  </div>
                </div>

                <p className="text-xs text-stone-600 line-clamp-2 mb-3 leading-relaxed">
                  {niche.notes}
                </p>

                {/* 5-pillar metric mini-bars */}
                <div className="grid grid-cols-5 gap-2 text-center pt-2 border-t border-stone-100 text-[10px]">
                  <div>
                    <span className="text-stone-400 block mb-0.5">Nhu cầu (25%)</span>
                    <span className="font-mono font-bold text-stone-700">{niche.demand_score}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5">Tăng trưởng (20%)</span>
                    <span className="font-mono font-bold text-stone-700">{niche.growth_score}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5">Hoa hồng (25%)</span>
                    <span className="font-mono font-bold text-emerald-700">{niche.affiliate_potential_score}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5">Cạnh tranh (15%)</span>
                    <span className="font-mono font-bold text-stone-700">{niche.competition_score}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block mb-0.5">Khả thi video (15%)</span>
                    <span className="font-mono font-bold text-stone-700">{niche.content_feasibility_score}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Evidence & Anti-Fake Integrations */}
        <div className="space-y-6">
          {/* Evidence Highlights */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-stone-100">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Bằng Chứng Độc Lập Mới Nhất</span>
              </h3>
              <button
                onClick={() => onNavigate('evidence')}
                className="text-xs font-semibold text-emerald-800 hover:text-emerald-700"
              >
                Đối soát
              </button>
            </div>

            <div className="space-y-2.5">
              {claims.slice(0, 3).map((claim) => (
                <div key={claim.id} className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/60 text-xs">
                  <div className="flex items-center justify-between text-[10px] text-stone-500 mb-1">
                    <span className="font-mono font-semibold uppercase text-emerald-800">
                      {claim.claim_type}
                    </span>
                    <span
                      className={`px-1.5 py-0.2 rounded font-mono font-medium ${
                        claim.verification_status === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {claim.verification_status === 'verified' ? 'Đã xác minh' : 'Chưa đối soát'}
                    </span>
                  </div>
                  <p className="text-stone-800 text-[11px] leading-relaxed line-clamp-2">
                    {claim.statement}
                  </p>
                  <div className="mt-1 text-[10px] font-mono text-stone-500 font-semibold">
                    Giá trị: <span className="text-stone-900">{claim.claim_value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Handoff Status */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 mb-2">
              <Film className="w-4 h-4 text-indigo-700" />
              <span>Sẵn Sàng Chuyển Giao Phase 2</span>
            </h3>
            <p className="text-xs text-stone-600 mb-3 leading-relaxed">
              Các sản phẩm đã phê duyệt hoa hồng và đối soát dữ kiện có thể xuất trực tiếp sang ứng dụng Content Production qua endpoint chuẩn REST:
            </p>
            <div className="p-2.5 rounded-lg bg-stone-900 text-emerald-400 font-mono text-[11px] mb-3 break-all">
              POST /api/v1/content-jobs
            </div>
            <button
              onClick={() => onNavigate('content-jobs')}
              className="w-full py-2 px-3 text-xs font-semibold rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Xem danh sách hợp đồng bàn giao</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
