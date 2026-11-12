import React, { useState } from 'react';
import { X, Film, Check, Sparkles } from 'lucide-react';
import type { Product, EvidenceClaim, TargetPlatform } from '../types/index.js';

interface ContentJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  claims: EvidenceClaim[];
  onSubmit: (payload: {
    product_id: string;
    niche_id: string;
    title: string;
    approved_claims: string[];
    evidence_refs: string[];
    target_platform: TargetPlatform;
    audience: string;
    content_brief: string;
    budget_limit_vnd: number;
  }) => Promise<void>;
}

export const ContentJobModal: React.FC<ContentJobModalProps> = ({
  isOpen,
  onClose,
  product,
  claims,
  onSubmit,
}) => {
  const [title, setTitle] = useState(
    `Video TikTok 45s: Trải nghiệm & Hướng dẫn sử dụng ${product.name.slice(0, 45)}`
  );
  const [platform, setPlatform] = useState<TargetPlatform>('tiktok');
  const [audience, setAudience] = useState('Khách hàng văn phòng và người trẻ quan tâm sản phẩm chính hãng');
  const [contentBrief, setContentBrief] = useState(
    `Mở đầu video bằng một nỗi đau thực tế (Hook 3s). Trải nghiệm 2 tính năng nổi bật nhất đã đối soát bằng chứng. Nêu rõ mức giá và kêu gọi bấm link Affiliate trên Showcase TikTok Shop.`
  );
  const [budgetLimit, setBudgetLimit] = useState(800000);
  const [selectedClaims, setSelectedClaims] = useState<string[]>(
    claims.slice(0, 2).map((c) => c.statement)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleClaim = (statement: string) => {
    if (selectedClaims.includes(statement)) {
      setSelectedClaims(selectedClaims.filter((s) => s !== statement));
    } else {
      setSelectedClaims([...selectedClaims, statement]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !contentBrief.trim()) {
      alert('Vui lòng điền đầy đủ tiêu đề và nội dung kịch bản brief');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        product_id: product.id,
        niche_id: product.niche_id,
        title: title.trim(),
        approved_claims: selectedClaims,
        evidence_refs: claims.map((c) => c.source_id).filter(Boolean),
        target_platform: platform,
        audience: audience.trim(),
        content_brief: contentBrief.trim(),
        budget_limit_vnd: Number(budgetLimit) || 500000,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-stone-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/70">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 font-semibold flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              Hợp đồng bàn giao Phase 2 · Content Production
            </span>
            <h3 className="text-sm font-bold text-stone-900 leading-snug line-clamp-1 mt-0.5">
              {product.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Tiêu đề kịch bản / Tên gói bàn giao (Handoff Title):
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Kênh mục tiêu (Platform):
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as TargetPlatform)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 bg-white"
              >
                <option value="tiktok">TikTok Video & Showcase</option>
                <option value="youtube_shorts">YouTube Shorts</option>
                <option value="facebook_reels">Facebook Reels</option>
                <option value="blog">SEO Blog & Review Website</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Ngân sách sản xuất tối đa (VNĐ):
              </label>
              <input
                type="number"
                step="50000"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Đối tượng khán giả mục tiêu (Target Audience):
            </label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Nội dung tóm tắt & Kịch bản yêu cầu (Content Brief):
            </label>
            <textarea
              rows={3}
              value={contentBrief}
              onChange={(e) => setContentBrief(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 resize-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center justify-between">
              <span>Các phát ngôn được phép sử dụng (Approved Claims):</span>
              <span className="text-[11px] text-stone-500 font-normal">
                {selectedClaims.length} đã chọn
              </span>
            </label>
            <div className="space-y-1.5 max-h-36 overflow-y-auto border border-stone-200 rounded-xl p-2 bg-stone-50/50">
              {claims.length === 0 ? (
                <p className="text-[11px] text-stone-500 italic p-1">
                  Chưa có dữ kiện nào được đính kèm cho sản phẩm này.
                </p>
              ) : (
                claims.map((claim) => {
                  const isChecked = selectedClaims.includes(claim.statement);
                  return (
                    <label
                      key={claim.id}
                      className={`flex items-start gap-2 p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        isChecked ? 'bg-emerald-50/80 text-emerald-950 font-medium' : 'hover:bg-stone-100 text-stone-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleClaim(claim.statement)}
                        className="mt-0.5 rounded text-emerald-700 focus:ring-emerald-700"
                      />
                      <span className="text-[11px] leading-relaxed flex-1">
                        {claim.statement}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
              <span>{isSubmitting ? 'Đang tạo hợp đồng...' : 'Đóng gói & Bàn giao sản xuất'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
