import React, { useState } from 'react';
import {
  Layers,
  Search,
  Filter,
  ShoppingBag,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';
import type { Niche } from '../types/index.js';
import { DemoBadge } from './DemoBadge.js';

interface NichesListViewProps {
  niches: Niche[];
  onSelectNiche: (nicheId: string) => void;
  onStartProductResearch: (niche: Niche) => void;
  onOpenApproval: (entityType: 'niche', entityId: string, entityTitle: string) => void;
}

export const NichesListView: React.FC<NichesListViewProps> = ({
  niches,
  onSelectNiche,
  onStartProductResearch,
  onOpenApproval,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'discovered' | 'approved' | 'rejected'>('all');

  const filtered = niches.filter((n) => {
    const matchSearch =
      n.vietnamese_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.primary_keywords.some((k) => k.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchStatus = statusFilter === 'all' || n.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên ngách, ngành hàng, từ khóa..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl text-xs font-medium self-stretch sm:self-auto justify-center">
          {(['all', 'approved', 'discovered', 'rejected'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg transition-colors capitalize ${
                statusFilter === st
                  ? 'bg-white text-stone-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {st === 'all' ? 'Tất cả' : st === 'approved' ? 'Đã duyệt' : st === 'discovered' ? 'Khảo sát' : 'Từ chối'}
            </button>
          ))}
        </div>
      </div>

      {/* Niches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-2 p-12 text-center bg-white rounded-2xl border border-dashed border-stone-200">
            <Layers className="w-10 h-10 text-stone-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-stone-700">Không tìm thấy ngách phù hợp</p>
            <p className="text-xs text-stone-500 mt-1">
              Thử tìm kiếm với từ khóa khác hoặc khởi tạo nghiên cứu ngách mới.
            </p>
          </div>
        ) : (
          filtered.map((niche) => {
            const isApproved = niche.status === 'approved';
            return (
              <div
                key={niche.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs hover:border-emerald-700/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-semibold text-stone-500">
                          {niche.category}
                        </span>
                        <DemoBadge isDemo={niche.is_demo} />
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-semibold uppercase ${
                            isApproved
                              ? 'bg-emerald-100 text-emerald-800'
                              : niche.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {niche.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-stone-900 tracking-tight leading-snug">
                        {niche.vietnamese_title}
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xl font-black text-emerald-800 font-mono">
                        {niche.opportunity_score}
                      </span>
                      <span className="text-[10px] text-stone-400 block font-medium">Điểm cơ hội</span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 line-clamp-2 mb-3 leading-relaxed">
                    {niche.notes}
                  </p>

                  {/* 5-Criteria Mini Grid */}
                  <div className="grid grid-cols-5 gap-1.5 p-2 bg-stone-50 rounded-xl text-center text-[10px] mb-3">
                    <div>
                      <span className="text-stone-400 block">Nhu cầu</span>
                      <span className="font-mono font-bold text-stone-800">{niche.demand_score}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Tăng trưởng</span>
                      <span className="font-mono font-bold text-stone-800">{niche.growth_score}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Hoa hồng</span>
                      <span className="font-mono font-bold text-emerald-700">{niche.affiliate_potential_score}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Cạnh tranh</span>
                      <span className="font-mono font-bold text-stone-800">{niche.competition_score}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Khả thi</span>
                      <span className="font-mono font-bold text-stone-800">{niche.content_feasibility_score}</span>
                    </div>
                  </div>

                  {/* Keywords */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {niche.primary_keywords.slice(0, 3).map((kw, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-stone-100 text-stone-600"
                      >
                        #{kw}
                      </span>
                    ))}
                    {niche.primary_keywords.length > 3 && (
                      <span className="text-[10px] text-stone-400 px-1 py-0.5">
                        +{niche.primary_keywords.length - 3} từ khóa
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onOpenApproval('niche', niche.id, niche.vietnamese_title)}
                    className="text-xs font-semibold text-stone-600 hover:text-stone-900 px-2 py-1 rounded-lg hover:bg-stone-100 transition-colors"
                  >
                    Duyệt / Ghi chú
                  </button>

                  <button
                    onClick={() => onStartProductResearch(niche)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Khảo sát sản phẩm</span>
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
