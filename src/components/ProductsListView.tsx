import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  Star,
  CheckCircle2,
  Film,
  Tag,
  ShieldCheck,
  AlertTriangle,
  Image as ImageIcon,
} from 'lucide-react';
import type { Product, Niche } from '../types/index.js';
import { DemoBadge } from './DemoBadge.js';

interface ProductsListViewProps {
  products: Product[];
  niches: Niche[];
  onOpenContentJobModal: (product: Product) => void;
  onOpenApproval: (entityType: 'product', entityId: string, entityTitle: string) => void;
}

export const ProductsListView: React.FC<ProductsListViewProps> = ({
  products,
  niches,
  onOpenContentJobModal,
  onOpenApproval,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNicheId, setSelectedNicheId] = useState<string>('all');
  const [commissionFilter, setCommissionFilter] = useState<'all' | 'confirmed' | 'assumed'>('all');

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchNiche = selectedNicheId === 'all' || p.niche_id === selectedNicheId;
    const matchCommission =
      commissionFilter === 'all'
        ? true
        : commissionFilter === 'confirmed'
        ? p.is_commission_confirmed
        : !p.is_commission_confirmed;

    return matchSearch && matchNiche && matchCommission;
  });

  const formatVnd = (num: number | null) => {
    if (num === null || num === undefined) return 'UNKNOWN';
    return `${num.toLocaleString('vi-VN')} đ`;
  };

  return (
    <div className="space-y-4">
      {/* Search and Filter controls */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên sản phẩm, nhãn hàng..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Niche Selector */}
          <select
            value={selectedNicheId}
            onChange={(e) => setSelectedNicheId(e.target.value)}
            className="px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          >
            <option value="all">Tất cả ngách thị trường</option>
            {niches.map((n) => (
              <option key={n.id} value={n.id}>
                {n.vietnamese_title}
              </option>
            ))}
          </select>

          {/* Commission Type Segments */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl text-xs font-medium">
            <button
              onClick={() => setCommissionFilter('all')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                commissionFilter === 'all' ? 'bg-white text-stone-900 shadow-xs font-bold' : 'text-stone-600'
              }`}
            >
              Tất cả hoa hồng
            </button>
            <button
              onClick={() => setCommissionFilter('confirmed')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                commissionFilter === 'confirmed' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'text-stone-600'
              }`}
            >
              Đã xác thực
            </button>
            <button
              onClick={() => setCommissionFilter('assumed')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                commissionFilter === 'assumed' ? 'bg-white text-amber-800 shadow-xs font-bold' : 'text-stone-600'
              }`}
            >
              Giả định
            </button>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-3 p-12 text-center bg-white rounded-2xl border border-dashed border-stone-200">
            <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-stone-700">Chưa có sản phẩm nào phù hợp</p>
            <p className="text-xs text-stone-500 mt-1">
              Hãy chọn một ngách đã duyệt và bấm "Khảo sát sản phẩm" để Gemini trích xuất dữ liệu.
            </p>
          </div>
        ) : (
          filtered.map((prod) => {
            const hasThumbnail = Boolean(prod.thumbnail_url && prod.thumbnail_url.trim() !== '');
            const isApproved = prod.status === 'approved';

            return (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-xs hover:border-emerald-700/40 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Thumbnail / Graceful Placeholder */}
                  <div className="w-full h-44 rounded-xl overflow-hidden bg-stone-100 relative mb-3 border border-stone-100">
                    {hasThumbnail ? (
                      <img
                        src={prod.thumbnail_url}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          // Fallback to placeholder if image link breaks
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 gap-1.5 p-4 text-center">
                        <ImageIcon className="w-8 h-8 text-stone-300" />
                        <span className="text-[11px] font-medium text-stone-500">
                          Chưa có ảnh kiểm định từ nhãn hàng
                        </span>
                      </div>
                    )}

                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <DemoBadge isDemo={prod.is_demo} />
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                          isApproved
                            ? 'bg-emerald-900/90 text-white'
                            : 'bg-stone-900/80 text-stone-200'
                        }`}
                      >
                        {prod.status}
                      </span>
                    </div>

                    <div className="absolute top-2 right-2 bg-stone-950/80 text-white px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold">
                      Điểm: {prod.opportunity_score}
                    </div>
                  </div>

                  {/* Product Title and Brand */}
                  <div className="mb-2">
                    <div className="flex items-center justify-between text-[11px] text-stone-500 mb-0.5 font-medium">
                      <span>{prod.brand}</span>
                      <span>{prod.category}</span>
                    </div>
                    <h3 className="text-sm font-bold text-stone-900 line-clamp-2 leading-snug">
                      {prod.name}
                    </h3>
                  </div>

                  {/* Price range */}
                  <div className="text-xs font-mono font-bold text-stone-900 mb-2">
                    {formatVnd(prod.price_min_vnd)}
                    {prod.price_max_vnd && prod.price_max_vnd !== prod.price_min_vnd && (
                      <span className="text-stone-500 font-normal"> - {formatVnd(prod.price_max_vnd)}</span>
                    )}
                  </div>

                  {/* Commission Callout: Assumed vs Confirmed */}
                  <div
                    className={`p-2.5 rounded-xl border text-xs mb-3 ${
                      prod.is_commission_confirmed
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50/70 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                      <span className="flex items-center gap-1">
                        {prod.is_commission_confirmed ? (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                        )}
                        <span>
                          {prod.is_commission_confirmed ? 'Hoa hồng đã đối soát' : 'Hoa hồng giả định'}
                        </span>
                      </span>
                      <span className="font-mono font-extrabold text-sm">
                        {prod.is_commission_confirmed
                          ? `${prod.confirmed_commission_rate}%`
                          : `${prod.assumed_commission_rate}%`}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {prod.is_commission_confirmed
                        ? 'Đã kiểm tra chứng từ từ Shopee Mall / TikTok Showcase.'
                        : 'Mức ước tính trung bình ngành hàng, cần đối soát trước khi duyệt.'}
                    </p>
                  </div>

                  {/* Rating & Sales Volume */}
                  <div className="flex items-center justify-between text-[11px] text-stone-500 mb-3">
                    <div className="flex items-center gap-1 text-amber-600 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{prod.rating ?? 'UNKNOWN'}</span>
                      <span className="text-stone-400 font-normal">({prod.review_count ?? 0})</span>
                    </div>
                    <div className="font-mono text-stone-600">
                      {prod.sales_volume_estimate ?? 'UNKNOWN'}
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onOpenApproval('product', prod.id, prod.name)}
                    className="text-xs font-semibold text-stone-600 hover:text-stone-900 px-2 py-1 rounded-lg hover:bg-stone-100 transition-colors"
                  >
                    Duyệt / Từ chối
                  </button>

                  <button
                    onClick={() => onOpenContentJobModal(prod)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition-colors"
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>Bàn giao Phase 2</span>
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
