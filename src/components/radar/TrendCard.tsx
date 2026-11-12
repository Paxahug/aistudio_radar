import React from 'react';
import {
  ExternalLink,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Clock,
  ShoppingBag,
  Zap,
  Image as ImageIcon,
} from 'lucide-react';
import type { TrendRecord } from '../../types/index.js';
import { DemoBadge } from '../DemoBadge.js';

interface TrendCardProps {
  trend: TrendRecord;
  onApproveToResearch: (trendId: string) => void;
  isApproving?: boolean;
}

export const TrendCard: React.FC<TrendCardProps> = ({
  trend,
  onApproveToResearch,
  isApproving = false,
}) => {
  const isApproved = trend.status === 'approved_for_product_research';
  const hasThumbnail = Boolean(trend.thumbnail_url && trend.thumbnail_url.trim() !== '');

  const getPlatformBadge = (platform: string) => {
    switch (platform) {
      case 'google_trends':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'shopee_trends':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'tiktok_creative':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  const getPlatformLabel = (platform: string) => {
    switch (platform) {
      case 'google_trends':
        return 'Google Trends';
      case 'shopee_trends':
        return 'Shopee Analytics';
      case 'tiktok_creative':
        return 'TikTok Creative Center';
      default:
        return platform;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs hover:border-emerald-600/50 transition-all flex flex-col justify-between group">
      <div>
        {/* Top Badges & Provenance */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${getPlatformBadge(
                trend.platform
              )}`}
            >
              {getPlatformLabel(trend.platform)}
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-stone-100 text-stone-600 font-semibold">
              {trend.market}
            </span>
            <DemoBadge isDemo={trend.is_demo} />
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                isApproved
                  ? 'bg-emerald-100 text-emerald-800'
                  : trend.status === 'shortlisted'
                  ? 'bg-sky-100 text-sky-800'
                  : 'bg-stone-100 text-stone-600'
              }`}
            >
              {isApproved ? 'Đã duyệt nghiên cứu' : trend.status}
            </span>
          </div>

          {/* Opportunity Score Pill */}
          <div className="text-right shrink-0">
            <span className="text-xl font-black text-emerald-800 font-mono">
              {trend.affiliate_opportunity_score}
            </span>
            <span className="text-[10px] text-stone-400 block font-medium">AOS / 100</span>
          </div>
        </div>

        {/* Thumbnail + Title Layout */}
        <div className="flex gap-3 mb-3">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200/70 relative">
            {hasThumbnail ? (
              <img
                src={trend.thumbnail_url}
                alt={trend.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-stone-300">
                <ImageIcon className="w-6 h-6" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold text-emerald-800 block mb-0.5">
              {trend.category}
            </span>
            <h4 className="text-sm font-bold text-stone-900 group-hover:text-emerald-850 leading-snug line-clamp-2">
              {trend.title}
            </h4>
            <div className="flex items-center gap-2 text-[10px] text-stone-400 font-mono mt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(trend.collected_at).toLocaleTimeString('vi-VN')}
              </span>
              <span>·</span>
              <a
                href={trend.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-stone-700 hover:underline flex items-center gap-0.5 text-stone-500 font-medium"
              >
                <span>Nguồn gốc</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Why it Matters (Snippet) */}
        <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-100 text-xs text-stone-600 leading-relaxed mb-3">
          <span className="text-[10px] font-bold uppercase text-stone-500 block mb-0.5">
            Bối cảnh & Tín hiệu thị trường:
          </span>
          <p className="line-clamp-2">{trend.snippet || 'Dữ liệu xu hướng ghi nhận mức tăng trưởng đột biến từ các truy vấn tìm kiếm người dùng.'}</p>
        </div>

        {/* Multi-metrics Row */}
        <div className="grid grid-cols-4 gap-1.5 p-2 bg-[#f8f7f4] rounded-xl text-center text-[10px] font-mono mb-3">
          <div>
            <span className="text-stone-400 block text-[9px]">Lưu lượng</span>
            <span className="font-bold text-stone-800">{trend.raw_metrics.traffic || '20K+'}</span>
          </div>
          <div>
            <span className="text-stone-400 block text-[9px]">Vận tốc</span>
            <span className="font-bold text-sky-700">{trend.velocity_score}/100</span>
          </div>
          <div>
            <span className="text-stone-400 block text-[9px]">Khả thi video</span>
            <span className="font-bold text-stone-800">{trend.content_potential_score}/100</span>
          </div>
          <div>
            <span className="text-stone-400 block text-[9px]">Tin cậy</span>
            <span className="font-bold text-emerald-800">{trend.evidence_confidence}%</span>
          </div>
        </div>

        {/* Potential Product Categories */}
        {trend.potential_categories.length > 0 && (
          <div className="mb-3">
            <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
              Sản phẩm liên kết tiềm năng:
            </span>
            <div className="flex flex-wrap gap-1">
              {trend.potential_categories.map((cat, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 text-[10px] rounded-md bg-stone-100 text-stone-700 font-medium"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Action */}
        <div className="text-[11px] text-stone-700 leading-snug mb-4 border-l-2 border-emerald-600 pl-2">
          <strong>Hành động đề xuất:</strong> {trend.recommended_action}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono text-stone-400">
          Layer {trend.filter_layer_passed} Filter Passed
        </span>

        <button
          disabled={isApproved || isApproving}
          onClick={() => onApproveToResearch(trend.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl shadow-xs transition-colors ${
            isApproved
              ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
              : 'bg-emerald-800 hover:bg-emerald-700 text-white'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{isApproved ? 'Đã đưa vào nghiên cứu' : isApproving ? 'Đang chuyển...' : 'Duyệt khảo sát sản phẩm'}</span>
        </button>
      </div>
    </div>
  );
};
