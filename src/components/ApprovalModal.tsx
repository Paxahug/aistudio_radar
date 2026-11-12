import React, { useState } from 'react';
import { X, CheckCircle2, XCircle, Bookmark, Search } from 'lucide-react';
import type { ApprovalAction } from '../types/index.js';

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: 'niche' | 'product';
  entityId: string;
  entityTitle: string;
  onSubmit: (action: ApprovalAction, comment: string, reviewer: string) => Promise<void>;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({
  isOpen,
  onClose,
  entityType,
  entityId,
  entityTitle,
  onSubmit,
}) => {
  const [action, setAction] = useState<ApprovalAction>('approved');
  const [reviewer, setReviewer] = useState('Solo Business Owner (Admin)');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      alert('Vui lòng nhập lý do hoặc ghi chú phê duyệt');
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit(action, comment.trim(), reviewer.trim());
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const actionOptions: Array<{ id: ApprovalAction; label: string; icon: typeof CheckCircle2; color: string; desc: string }> = [
    {
      id: 'approved',
      label: 'Phê duyệt (Approve)',
      icon: CheckCircle2,
      color: 'text-emerald-700 border-emerald-300 bg-emerald-50',
      desc: entityType === 'niche' ? 'Cho phép khởi tạo khảo sát sản phẩm' : 'Sẵn sàng đưa vào bàn giao sản xuất nội dung',
    },
    {
      id: 'investigate_requested',
      label: 'Yêu cầu điều tra sâu (Investigate)',
      icon: Search,
      color: 'text-sky-700 border-sky-300 bg-sky-50',
      desc: 'Cần thêm bằng chứng về hoa hồng hoặc lưu lượng tìm kiếm',
    },
    {
      id: 'bookmarked',
      label: 'Lưu trữ theo dõi (Bookmark)',
      icon: Bookmark,
      color: 'text-amber-700 border-amber-300 bg-amber-50',
      desc: 'Chờ đợi xu hướng thị trường mùa vụ tiếp theo',
    },
    {
      id: 'rejected',
      label: 'Từ chối (Reject)',
      icon: XCircle,
      color: 'text-rose-700 border-rose-300 bg-rose-50',
      desc: 'Cạnh tranh quá khốc liệt hoặc hoa hồng không hấp dẫn',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-stone-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/70">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 font-semibold">
              Quy trình phê duyệt · {entityType === 'niche' ? 'Ngách thị trường' : 'Sản phẩm'}
            </span>
            <h3 className="text-base font-bold text-stone-900 leading-snug line-clamp-1">
              {entityTitle}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-2">
              Quyết định phê duyệt:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {actionOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = action === opt.id;
                return (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setAction(opt.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? `${opt.color} ring-2 ring-emerald-600/30 font-semibold shadow-xs`
                        : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold mb-0.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{opt.label.split(' ')[0]}</span>
                    </div>
                    <p className="text-[10px] text-stone-500 leading-tight">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Người phê duyệt (Reviewer):
            </label>
            <input
              type="text"
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Lý do hoặc ghi chú chỉ đạo (Comment / Rationale):
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ví dụ: Hoa hồng 8.5% đã đối soát Shopee Mall, nhu cầu tăng trưởng 38% quý, phù hợp triển khai video ngắn..."
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 resize-none"
              required
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-stone-100">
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
              className="px-4 py-2 text-xs font-semibold bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Đang lưu...' : 'Xác nhận quyết định'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
