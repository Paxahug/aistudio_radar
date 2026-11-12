import React from 'react';
import {
  LayoutDashboard,
  Radio,
  Sparkles,
  Layers,
  ShoppingBag,
  FileCheck2,
  CheckCircle2,
  Calculator,
  Film,
  History,
  Coins,
  Cpu,
  RefreshCw,
} from 'lucide-react';

export type TabId =
  | 'dashboard'
  | 'radar'
  | 'research'
  | 'niches'
  | 'products'
  | 'evidence'
  | 'approvals'
  | 'financial'
  | 'content-jobs'
  | 'history'
  | 'costs'
  | 'integrations';

interface SidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  counts: {
    niches: number;
    products: number;
    claims: number;
    contentJobs: number;
    trends?: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, counts }) => {
  const menuItems = [
    { id: 'dashboard' as TabId, label: 'Tổng quan (Dashboard)', icon: LayoutDashboard },
    { id: 'radar' as TabId, label: 'Radar Xu Hướng', icon: Radio, badge: 'Phase 1.2', count: counts.trends },
    { id: 'research' as TabId, label: 'Khám phá Ngách AI', icon: Sparkles, badge: 'Gemini' },
    { id: 'niches' as TabId, label: 'Ngách thị trường', icon: Layers, count: counts.niches },
    { id: 'products' as TabId, label: 'Sản phẩm thẩm định', icon: ShoppingBag, count: counts.products },
    { id: 'evidence' as TabId, label: 'Bằng chứng & Dữ kiện', icon: FileCheck2, count: counts.claims },
    { id: 'approvals' as TabId, label: 'Phê duyệt & Kiểm toán', icon: CheckCircle2 },
    { id: 'financial' as TabId, label: 'Giả lập Tài chính & ROI', icon: Calculator },
    { id: 'content-jobs' as TabId, label: 'Hợp đồng bàn giao', icon: Film, count: counts.contentJobs },
    { id: 'history' as TabId, label: 'Lịch sử tác vụ', icon: History },
    { id: 'costs' as TabId, label: 'Chi phí AI & Token', icon: Coins },
    { id: 'integrations' as TabId, label: 'Kết nối hệ thống', icon: Cpu },
  ];

  return (
    <aside className="w-64 bg-[#f4f3ef] border-r border-[#e7e5df] flex flex-col h-screen shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#e7e5df]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5 text-emerald-200" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-stone-900 leading-tight">
              Affiliate Intel Hub
            </h1>
            <p className="text-[11px] text-emerald-800 font-medium">
              Giai đoạn 1 · Thị trường Việt Nam
            </p>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-1">
        <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-500">
          Nghiên cứu & Ra quyết định
        </div>
        {menuItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-stone-950'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-200' : 'text-stone-500'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-1.5 py-0.2 text-[9px] font-semibold bg-emerald-600/30 text-emerald-200 rounded">
                  {item.badge}
                </span>
              )}
              {item.count !== undefined && !item.badge && (
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.2 rounded ${
                    isActive ? 'bg-emerald-900/50 text-emerald-100' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-3 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-500">
          Tài chính & Thực thi
        </div>
        {menuItems.slice(5, 8).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-stone-950'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-200' : 'text-stone-500'}`} />
                <span>{item.label}</span>
              </div>
              {item.count !== undefined && (
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.2 rounded ${
                    isActive ? 'bg-emerald-900/50 text-emerald-100' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-3 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-500">
          Vận hành & Tích hợp
        </div>
        {menuItems.slice(8).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-stone-950'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-200' : 'text-stone-500'}`} />
                <span>{item.label}</span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* User / Platform Status Footer */}
      <div className="p-3 border-t border-[#e7e5df] bg-[#eeebe5]/60 text-stone-600 text-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-semibold text-stone-700">Solo Business Owner</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Phase 1 Active
          </span>
        </div>
        <p className="text-[10px] text-stone-500 leading-tight">
          Hệ thống sẵn sàng bàn giao Phase 2 Content & Nexus Hub.
        </p>
      </div>
    </aside>
  );
};
