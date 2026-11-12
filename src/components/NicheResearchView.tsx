import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  ShoppingBag,
  ExternalLink,
  Layers,
  Coins,
} from 'lucide-react';
import type { Niche, ResearchRun, ApprovalAction } from '../types/index.js';
import { DemoBadge } from './DemoBadge.js';
import { api } from '../services/api.js';

interface NicheResearchViewProps {
  onNicheCreated: (niche: Niche) => void;
  onStartProductResearch: (niche: Niche) => void;
  onOpenApproval: (entityType: 'niche', entityId: string, entityTitle: string) => void;
  isGeminiConfigured: boolean;
}

const TRENDING_SUGGESTIONS = [
  'Bàn ghế công thái học',
  'Mỹ phẩm thuần chay Đắk Lắk',
  'Máy làm sữa hạt mini',
  'Đồ gia dụng thông minh căn hộ nhỏ',
  'Thời trang thể thao phòng gym',
  'Thiết bị chăm sóc thú cưng',
];

export const NicheResearchView: React.FC<NicheResearchViewProps> = ({
  onNicheCreated,
  onStartProductResearch,
  onOpenApproval,
  isGeminiConfigured,
}) => {
  const [keyword, setKeyword] = useState('Bàn ghế công thái học');
  const [discoveryPeriod, setDiscoveryPeriod] = useState('last_30_days');
  const [forceDemo, setForceDemo] = useState(!isGeminiConfigured);
  const [isLoading, setIsLoading] = useState(false);
  const [activeRun, setActiveRun] = useState<ResearchRun | null>(null);
  const [createdNiche, setCreatedNiche] = useState<Niche | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStartResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);
    setCreatedNiche(null);

    // Initial temporary run representation
    const tempRun: ResearchRun = {
      id: 'temp-run',
      run_type: 'niche_discovery',
      query_keyword: keyword.trim(),
      status: 'running',
      progress_percent: 30,
      status_log: [
        `[${new Date().toLocaleTimeString()}] Đang gửi yêu cầu phân tích tới máy chủ...`,
        `[${new Date().toLocaleTimeString()}] Thu thập dữ liệu từ Shopee, TikTok Shop & Báo cáo thị trường...`,
      ],
      model_used: isGeminiConfigured && !forceDemo ? 'gemini-3.8-flash' : 'gemini-3.8-flash (Demo Baseline)',
      tokens_input: 0,
      tokens_output: 0,
      estimated_cost_usd: 0,
      execution_ms: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setActiveRun(tempRun);

    try {
      const res = await api.researchNiche({
        keyword: keyword.trim(),
        discovery_period: discoveryPeriod,
        force_demo: forceDemo,
      });

      setActiveRun(res.run);
      setCreatedNiche(res.niche);
      onNicheCreated(res.niche);
    } catch (err) {
      setErrorMessage((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Research Configuration Form */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-stone-100">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-stone-900">
              Khởi Tạo Nghiên Cứu Ngách Thị Trường Việt Nam
            </h3>
            <p className="text-xs text-stone-500">
              Phân tích cơ hội thương mại điện tử, tính điểm cơ hội chuẩn 5 tiêu chí và kiểm định dữ kiện
            </p>
          </div>
        </div>

        <form onSubmit={handleStartResearch} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Từ khóa ngách thị trường (Niche Keyword):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Nhập ngách ví dụ: Bàn ghế công thái học, Mỹ phẩm thuần chay..."
                className="flex-1 px-4 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                disabled={isLoading}
                required
              />
              <button
                type="submit"
                disabled={isLoading || !keyword.trim()}
                className="px-6 py-2.5 text-xs sm:text-sm font-bold bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Đang nghiên cứu...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-200" />
                    <span>Phân tích ngách AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Trending Suggestions */}
          <div>
            <span className="text-[11px] font-semibold text-stone-500 block mb-1.5">
              Gợi ý ngách thịnh hành tại Việt Nam:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TRENDING_SUGGESTIONS.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setKeyword(item)}
                  className="px-2.5 py-1 text-xs rounded-lg bg-stone-100 hover:bg-stone-200/80 text-stone-700 font-medium transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Research Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-stone-100">
            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                Khoảng thời gian khảo sát:
              </label>
              <select
                value={discoveryPeriod}
                onChange={(e) => setDiscoveryPeriod(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                disabled={isLoading}
              >
                <option value="last_30_days">30 ngày qua (Xu hướng nóng)</option>
                <option value="last_90_days">90 ngày qua (Bền vững)</option>
                <option value="last_180_days">6 tháng (Chu kỳ mùa vụ)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                Thị trường & Ngôn ngữ:
              </label>
              <div className="px-3 py-2 text-xs border border-stone-200 rounded-lg bg-stone-50 text-stone-700 font-medium">
                Việt Nam (Shopee, TikTok Shop, LazMall)
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                Chế độ phân tích:
              </label>
              <div className="flex items-center gap-2 pt-1">
                <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={forceDemo}
                    onChange={(e) => setForceDemo(e.target.checked)}
                    className="rounded text-emerald-700 focus:ring-emerald-700"
                    disabled={isLoading}
                  />
                  <span>Chạy chế độ Demo Baseline</span>
                </label>
              </div>
            </div>
          </div>
        </form>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Progress & Live Logs (when running or completed) */}
      {activeRun && (
        <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-700" />
              <span>Tiến trình tác vụ nghiên cứu ({activeRun.model_used})</span>
            </div>
            <span className="font-mono text-emerald-800 font-bold">{activeRun.progress_percent}%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-emerald-700 h-full transition-all duration-500 rounded-full"
              style={{ width: `${activeRun.progress_percent}%` }}
            />
          </div>

          {/* Status logs */}
          <div className="p-3 bg-stone-900 rounded-xl font-mono text-[11px] text-stone-300 space-y-1 max-h-36 overflow-y-auto">
            {activeRun.status_log.map((log, i) => (
              <div key={i} className="text-emerald-400">
                {log}
              </div>
            ))}
          </div>

          {activeRun.status === 'completed' && (
            <div className="flex items-center justify-between text-[11px] text-stone-500 pt-2 border-t border-stone-100 font-mono">
              <div>
                Thời gian xử lý: <span className="font-bold text-stone-800">{activeRun.execution_ms}ms</span>
              </div>
              <div className="flex items-center gap-3">
                <span>Tokens In: {activeRun.tokens_input}</span>
                <span>Tokens Out: {activeRun.tokens_output}</span>
                <span className="text-emerald-700 font-bold">
                  Chi phí: ${activeRun.estimated_cost_usd} (~{Math.round(activeRun.estimated_cost_usd * 25400)} VNĐ)
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Structured Result Display */}
      {createdNiche && (
        <div className="bg-white rounded-2xl border border-emerald-600/40 p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          {/* Header of Niche Result */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-stone-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {createdNiche.category}
                </span>
                <DemoBadge isDemo={createdNiche.is_demo} />
                <span className="text-xs font-mono text-stone-400">ID: {createdNiche.id}</span>
              </div>
              <h2 className="text-xl font-extrabold text-stone-900 tracking-tight">
                {createdNiche.vietnamese_title}
              </h2>
              <p className="text-xs text-stone-600 mt-1 max-w-2xl leading-relaxed">
                {createdNiche.notes}
              </p>
            </div>

            {/* Score Badges */}
            <div className="flex items-center gap-4 bg-stone-50 p-3 rounded-2xl border border-stone-200 shrink-0">
              <div className="text-center px-2">
                <span className="text-[10px] uppercase font-bold text-stone-500 block">
                  Điểm Cơ Hội
                </span>
                <span className="text-2xl font-black text-emerald-800 font-mono">
                  {createdNiche.opportunity_score}
                </span>
                <span className="text-[10px] text-stone-400 block font-medium">Thang 100</span>
              </div>
              <div className="w-px h-10 bg-stone-200" />
              <div className="text-center px-2">
                <span className="text-[10px] uppercase font-bold text-stone-500 block">
                  Độ Tin Cậy
                </span>
                <span className="text-2xl font-black text-sky-800 font-mono">
                  {createdNiche.confidence_score}%
                </span>
                <span className="text-[10px] text-stone-400 block font-medium">Bằng chứng</span>
              </div>
            </div>
          </div>

          {/* 5-Criteria Transparent Weight Breakdown */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-700" />
              <span>Phân Bổ Trọng Số Minh Bạch (5 Tiêu Chuẩn Cơ Hội)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {/* Pillar 1 */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-600 font-medium">Nhu cầu (25%)</span>
                  <span className="font-mono font-bold text-stone-900">{createdNiche.demand_score}</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-1.5">
                  <div
                    className="bg-emerald-700 h-1.5 rounded-full"
                    style={{ width: `${createdNiche.demand_score}%` }}
                  />
                </div>
                <span className="text-[10px] text-stone-500 mt-1 block">Đóng góp: {(createdNiche.demand_score * 0.25).toFixed(1)} đ</span>
              </div>

              {/* Pillar 2 */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-600 font-medium">Tăng trưởng (20%)</span>
                  <span className="font-mono font-bold text-stone-900">{createdNiche.growth_score}</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-1.5">
                  <div
                    className="bg-emerald-700 h-1.5 rounded-full"
                    style={{ width: `${createdNiche.growth_score}%` }}
                  />
                </div>
                <span className="text-[10px] text-stone-500 mt-1 block">Đóng góp: {(createdNiche.growth_score * 0.2).toFixed(1)} đ</span>
              </div>

              {/* Pillar 3 */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-600 font-medium">Hoa hồng (25%)</span>
                  <span className="font-mono font-bold text-emerald-800">{createdNiche.affiliate_potential_score}</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-1.5">
                  <div
                    className="bg-emerald-700 h-1.5 rounded-full"
                    style={{ width: `${createdNiche.affiliate_potential_score}%` }}
                  />
                </div>
                <span className="text-[10px] text-stone-500 mt-1 block">Đóng góp: {(createdNiche.affiliate_potential_score * 0.25).toFixed(1)} đ</span>
              </div>

              {/* Pillar 4 */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-600 font-medium">Cạnh tranh (15%)</span>
                  <span className="font-mono font-bold text-stone-900">{createdNiche.competition_score}</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-1.5">
                  <div
                    className="bg-emerald-700 h-1.5 rounded-full"
                    style={{ width: `${createdNiche.competition_score}%` }}
                  />
                </div>
                <span className="text-[10px] text-stone-500 mt-1 block">Đóng góp: {(createdNiche.competition_score * 0.15).toFixed(1)} đ</span>
              </div>

              {/* Pillar 5 */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-600 font-medium">Khả thi video (15%)</span>
                  <span className="font-mono font-bold text-stone-900">{createdNiche.content_feasibility_score}</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-1.5">
                  <div
                    className="bg-emerald-700 h-1.5 rounded-full"
                    style={{ width: `${createdNiche.content_feasibility_score}%` }}
                  />
                </div>
                <span className="text-[10px] text-stone-500 mt-1 block">Đóng góp: {(createdNiche.content_feasibility_score * 0.15).toFixed(1)} đ</span>
              </div>
            </div>
          </div>

          {/* Keywords & Target Audiences */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <span className="text-xs font-bold text-stone-700 block mb-1.5">Từ khóa tìm kiếm nổi bật:</span>
              <div className="flex flex-wrap gap-1.5">
                {createdNiche.primary_keywords.map((kw, i) => (
                  <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-stone-100 text-stone-700 font-mono">
                    #{kw}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="text-xs font-bold text-stone-700 block mb-1.5">Sàn phân phối tối ưu:</span>
              <div className="flex flex-wrap gap-1.5">
                {createdNiche.top_platforms.map((pl, i) => (
                  <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-emerald-50 text-emerald-800 font-medium border border-emerald-200">
                    {pl}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action Decision Row */}
          <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span className="font-semibold text-stone-700">Trạng thái:</span>
              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-mono font-semibold uppercase text-[10px]">
                {createdNiche.status}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenApproval('niche', createdNiche.id, createdNiche.vietnamese_title)}
                className="px-3.5 py-2 text-xs font-semibold bg-white hover:bg-stone-50 text-stone-700 border border-stone-300 rounded-xl transition-colors"
              >
                Phê duyệt / Đánh giá ngách
              </button>
              <button
                onClick={() => onStartProductResearch(createdNiche)}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Khảo sát sản phẩm từ ngách này</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
