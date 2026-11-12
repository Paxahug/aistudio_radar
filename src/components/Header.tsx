import React from 'react';
import { Compass, RotateCcw, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import type { TabId } from './Sidebar.js';

interface HeaderProps {
  activeTab: TabId;
  demoFilter: 'all' | 'live' | 'demo';
  onDemoFilterChange: (filter: 'all' | 'live' | 'demo') => void;
  onQuickResearch: () => void;
  onResetDemo: () => void;
  isGeminiConfigured: boolean;
}

const TAB_TITLES: Record<TabId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Bảng Điều Hành & Chỉ Số Cơ Hội',
    subtitle: 'Thống kê tổng quan ngách thị trường, sản phẩm đã thẩm định, bằng chứng và chi phí AI',
  },
  radar: {
    title: 'Radar Xu Hướng & Tình Báo Affiliate (Trend Radar)',
    subtitle: 'Theo dõi tín hiệu xu hướng từ Google Trends VN & TMĐT, lọc 3 lớp, tính điểm cơ hội AOS và chuyển đổi ngách',
  },
  research: {
    title: 'Khám Phá & Nghiên Cứu Ngách AI',
    subtitle: 'Phân tích trực tiếp thị trường Việt Nam bằng Gemini 3.8 Flash, tính điểm cơ hội và trích xuất bằng chứng',
  },
  niches: {
    title: 'Quản Lý Ngách Thị Trường',
    subtitle: 'Danh sách ngách xếp hạng theo Điểm Cơ Hội (Demand 25%, Growth 20%, Affiliate 25%, Competition 15%, Feasibility 15%)',
  },
  products: {
    title: 'Thẩm Định Sản Phẩm Chủ Lực',
    subtitle: 'Đối soát giá bán, hoa hồng giả định vs xác thực, điều kiện mở bán và sản lượng tiêu thụ',
  },
  evidence: {
    title: 'Kho Bằng Chứng & Đối Soát Dữ Kiện',
    subtitle: 'Phân loại nguồn tin cậy Hạng A/B/C và cho phép chuyên viên xác minh hoặc bác bỏ phát biểu',
  },
  approvals: {
    title: 'Quy Trình Phê Duyệt & Nhật Ký Kiểm Toán',
    subtitle: 'Phê duyệt 2 cấp cho ngách & sản phẩm trước khi khởi tạo hợp đồng bàn giao sản xuất nội dung',
  },
  financial: {
    title: 'Bộ Giả Lập Tài Chính & Phân Tích Độ Nhạy',
    subtitle: 'Mô phỏng 3 kịch bản (Thận trọng - Cơ sở - Tối ưu) dựa trên số liệu thực tế thay vì lời hứa ảo',
  },
  'content-jobs': {
    title: 'Hợp Đồng Bàn Giao Sản Xuất Nội Dung',
    subtitle: 'Gói brief và bằng chứng kiểm định chuẩn REST /api/v1/content-jobs chuyển giao sang Phase 2',
  },
  history: {
    title: 'Lịch Sử Thực Thi Tác Vụ (Run History)',
    subtitle: 'Nhật ký tiến trình từng giây, số token tiêu thụ và trạng thái xử lý tác vụ',
  },
  costs: {
    title: 'Trung Tâm Chi Phí AI & Vận Hành',
    subtitle: 'Hạch toán chi tiết chi phí token Gemini 3.8 Flash theo tỷ giá USD và VNĐ thời gian thực',
  },
  integrations: {
    title: 'Quản Lý Kết Nối & Cổng Tích Hợp',
    subtitle: 'Kiểm tra sức khỏe cổng AI, sàn TMĐT và các dịch vụ tương lai theo nguyên tắc Chân Thực (Anti-Fake)',
  },
};

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  demoFilter,
  onDemoFilterChange,
  onQuickResearch,
  onResetDemo,
  isGeminiConfigured,
}) => {
  const current = TAB_TITLES[activeTab] || { title: 'Affiliate Intelligence Hub', subtitle: '' };

  return (
    <header className="bg-white/80 backdrop-blur-xs border-b border-[#e7e5df] px-6 py-3.5 sticky top-0 z-20 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold text-stone-900 tracking-tight flex items-center gap-2">
          {current.title}
        </h2>
        <p className="text-xs text-stone-500 mt-0.5 max-w-2xl">{current.subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Demo Filter Segments */}
        <div className="flex items-center gap-1 p-0.5 bg-stone-100 rounded-lg border border-stone-200/80 text-xs font-medium">
          <button
            onClick={() => onDemoFilterChange('all')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              demoFilter === 'all'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Tất cả
          </button>
          <button
            onClick={() => onDemoFilterChange('live')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              demoFilter === 'live'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Dữ liệu Live
          </button>
          <button
            onClick={() => onDemoFilterChange('demo')}
            className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 ${
              demoFilter === 'demo'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
            Chỉ Demo
          </button>
        </div>

        {/* Gemini Status */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-medium border ${
            isGeminiConfigured
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
          title={
            isGeminiConfigured
              ? 'Mô hình Gemini 3.8 Flash đã kết nối thành công'
              : 'Chưa cấu hình GEMINI_API_KEY; đang sử dụng bộ dữ liệu đối soát chuẩn hóa'
          }
        >
          {isGeminiConfigured ? (
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
          )}
          <span className="text-[11px]">
            {isGeminiConfigured ? 'Gemini 3.8 Flash' : 'Demo Baseline Mode'}
          </span>
        </div>

        {/* Reset Demo button */}
        <button
          onClick={onResetDemo}
          className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-lg border border-transparent hover:border-stone-200 transition-colors"
          title="Khôi phục lại dữ liệu mẫu ban đầu"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Action Button */}
        {activeTab !== 'research' && (
          <button
            onClick={onQuickResearch}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Nghiên cứu ngách mới</span>
          </button>
        )}
      </div>
    </header>
  );
};
