import React, { useState, useEffect } from 'react';
import {
  Compass,
  TrendingUp,
  RefreshCw,
  Search,
  Filter,
  Layers,
  Sparkles,
  Zap,
  AlertTriangle,
  Bell,
  CheckCircle2,
  ExternalLink,
  Clock,
  ShieldCheck,
  Cpu,
  BarChart2,
  Sliders,
  Play,
  RotateCcw,
} from 'lucide-react';
import type {
  TrendRecord,
  TrendSource,
  TrendTopic,
  TrendCollectorRun,
  TrendAlert,
} from '../../types/index.js';
import { TrendCard } from './TrendCard.js';
import { DemoBadge } from '../DemoBadge.js';
import { api } from '../../services/api.js';

interface TrendRadarViewProps {
  onTrendApprovedToNiche: (trend: TrendRecord, niche: any) => void;
  isGeminiConfigured: boolean;
}

export type RadarSubTab =
  | 'feed'
  | 'topics'
  | 'rising'
  | 'sources'
  | 'analytics'
  | 'ai-analysis'
  | 'alerts';

export const TrendRadarView: React.FC<TrendRadarViewProps> = ({
  onTrendApprovedToNiche,
  isGeminiConfigured,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<RadarSubTab>('feed');
  const [marketFilter, setMarketFilter] = useState<'all' | 'VN' | 'GLOBAL'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);

  // Data states
  const [trends, setTrends] = useState<TrendRecord[]>([]);
  const [sources, setSources] = useState<TrendSource[]>([]);
  const [topics, setTopics] = useState<TrendTopic[]>([]);
  const [collectorRuns, setCollectorRuns] = useState<TrendCollectorRun[]>([]);
  const [alerts, setAlerts] = useState<TrendAlert[]>([]);

  // Loading & Action states
  const [isLoading, setIsLoading] = useState(false);
  const [isCollecting, setIsCollecting] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [selectedTrendForModal, setSelectedTrendForModal] = useState<TrendRecord | null>(null);

  // New alert form
  const [newAlertTitle, setNewAlertTitle] = useState('');
  const [newAlertCondition, setNewAlertCondition] = useState<'opportunity_gt' | 'velocity_gt'>('opportunity_gt');
  const [newAlertThreshold, setNewAlertThreshold] = useState(85);

  const loadRadarData = async () => {
    setIsLoading(true);
    try {
      const [trendsRes, sourcesRes, topicsRes, runsRes, alertsRes] = await Promise.all([
        api.getRadarTrends(),
        api.getRadarSources(),
        api.getRadarTopics(),
        api.getRadarCollectorRuns(),
        api.getRadarAlerts(),
      ]);

      if (trendsRes.success) setTrends(trendsRes.data);
      if (sourcesRes.success) setSources(sourcesRes.data);
      if (topicsRes.success) setTopics(topicsRes.data);
      if (runsRes.success) setCollectorRuns(runsRes.data);
      if (alertsRes.success) setAlerts(alertsRes.data);
    } catch (err) {
      console.error('Lỗi nạp dữ liệu Radar:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRadarData();
  }, []);

  const handleManualCollect = async (sourceId?: string) => {
    setIsCollecting(true);
    try {
      await api.triggerRadarCollect(sourceId, 20);
      await loadRadarData();
    } catch (err) {
      alert(`Lỗi thu thập: ${(err as Error).message}`);
    } finally {
      setIsCollecting(false);
    }
  };

  const handleToggleSource = async (sourceId: string) => {
    try {
      const res = await api.toggleRadarSource(sourceId);
      setSources((prev) => prev.map((s) => (s.id === sourceId ? res.data : s)));
    } catch (err) {
      alert(`Lỗi: ${(err as Error).message}`);
    }
  };

  const handleTestSource = async (sourceId: string) => {
    try {
      const res = await api.testRadarSource(sourceId);
      alert(`Kiểm tra sức khỏe ${sourceId}: ${res.data.status.toUpperCase()} (${res.data.latency_ms}ms)\n${res.data.message}`);
    } catch (err) {
      alert(`Lỗi kiểm tra nguồn: ${(err as Error).message}`);
    }
  };

  const handleApproveToResearch = async (trendId: string) => {
    setApprovingId(trendId);
    try {
      const res = await api.approveRadarTrendToResearch(trendId, 'Solo Business Owner');
      setTrends((prev) =>
        prev.map((t) => (t.id === trendId ? res.trend : t))
      );
      onTrendApprovedToNiche(res.trend, res.niche);
    } catch (err) {
      alert(`Lỗi phê duyệt: ${(err as Error).message}`);
    } finally {
      setApprovingId(null);
    }
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlertTitle.trim()) return;
    try {
      const res = await api.createRadarAlert({
        title: newAlertTitle.trim(),
        condition_type: newAlertCondition,
        threshold: newAlertThreshold,
        channel: 'in_app',
      });
      setAlerts([res.data, ...alerts]);
      setNewAlertTitle('');
    } catch (err) {
      alert(`Lỗi tạo cảnh báo: ${(err as Error).message}`);
    }
  };

  const handleToggleAlert = async (alertId: string) => {
    try {
      const res = await api.toggleRadarAlert(alertId);
      setAlerts((prev) => prev.map((a) => (a.id === alertId ? res.data : a)));
    } catch (err) {
      alert(`Lỗi: ${(err as Error).message}`);
    }
  };

  // Filtered trends
  const filteredTrends = trends.filter((t) => {
    const matchMarket = marketFilter === 'all' || t.market === marketFilter;
    const matchCategory = categoryFilter === 'all' || t.category.toLowerCase().includes(categoryFilter.toLowerCase());
    const matchSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.snippet.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.potential_categories.some((p) => p.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchScore = t.affiliate_opportunity_score >= minScoreFilter;

    return matchMarket && matchCategory && matchSearch && matchScore;
  });

  // Rising Opportunities (sorted by velocity & opportunity score)
  const risingTrends = [...trends]
    .sort((a, b) => b.velocity_score + b.affiliate_opportunity_score - (a.velocity_score + a.affiliate_opportunity_score))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Radar Top Header */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-emerald-50 text-emerald-800">
              <Compass className="w-5 h-5" />
            </span>
            <h3 className="text-base font-bold text-stone-900 tracking-tight flex items-center gap-2">
              <span>Opportunity Radar (Radar Xu Hướng Thị Trường)</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 uppercase">
                Phase 1.2
              </span>
            </h3>
          </div>
          <p className="text-xs text-stone-500 max-w-2xl">
            Tích hợp bộ lọc 3 tầng (AI Trend Radar) và kiến trúc nguồn đa kênh (TrendRadar). Thu thập dữ liệu thực từ Google Trends & Sàn TMĐT Việt Nam, tính vận tốc và lọc cơ hội thương mại.
          </p>
        </div>

        {/* Global Manual Collect Button */}
        <div className="flex items-center gap-2">
          <button
            disabled={isCollecting}
            onClick={() => handleManualCollect()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isCollecting ? 'animate-spin' : ''}`} />
            <span>{isCollecting ? 'Đang quét toàn mạng...' : 'Quét xu hướng ngay'}</span>
          </button>
        </div>
      </div>

      {/* Subtab Navigation Bar */}
      <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-2xl border border-stone-200/80 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('feed')}
          className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'feed' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-600" />
          <span>Dòng Xu Hướng Live ({trends.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('rising')}
          className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'rising' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
          <span>Cơ Hội Tăng Tốc (Rising)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('topics')}
          className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'topics' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-sky-700" />
          <span>Cụm Chủ Đề Nóng ({topics.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('sources')}
          className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'sources' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-indigo-700" />
          <span>Quản Lý Nguồn Thu Thập ({sources.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('analytics')}
          className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'analytics' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5 text-purple-700" />
          <span>Phân Tích Lịch Sử & Vận Tốc</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ai-analysis')}
          className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'ai-analysis' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Phân Tích AI Gemini</span>
        </button>

        <button
          onClick={() => setActiveSubTab('alerts')}
          className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'alerts' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Bell className="w-3.5 h-3.5 text-rose-600" />
          <span>Cảnh Báo & Lập Lịch ({alerts.length})</span>
        </button>
      </div>

      {/* SUBTAB 1: LIVE TREND FEED */}
      {activeSubTab === 'feed' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm xu hướng, từ khóa hoặc sản phẩm..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Market Filter */}
              <div className="flex items-center gap-1 p-0.5 bg-stone-100 rounded-lg text-xs font-medium">
                {(['all', 'VN', 'GLOBAL'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMarketFilter(m)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      marketFilter === m ? 'bg-white text-stone-900 shadow-xs font-bold' : 'text-stone-600'
                    }`}
                  >
                    {m === 'all' ? 'Tất cả thị trường' : m}
                  </button>
                ))}
              </div>

              {/* Min Score Filter */}
              <select
                value={minScoreFilter}
                onChange={(e) => setMinScoreFilter(Number(e.target.value))}
                className="px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg bg-white"
              >
                <option value={0}>Điểm cơ hội: Tất cả</option>
                <option value={75}>Điểm cơ hội &ge; 75</option>
                <option value={85}>Điểm đột phá &ge; 85</option>
                <option value={90}>Siêu tiềm năng &ge; 90</option>
              </select>
            </div>
          </div>

          {/* Trends Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTrends.length === 0 ? (
              <div className="col-span-3 p-12 text-center bg-white rounded-2xl border border-dashed border-stone-200">
                <Compass className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-stone-700">Chưa có xu hướng nào khớp bộ lọc</p>
                <p className="text-xs text-stone-500 mt-1">
                  Bấm "Quét xu hướng ngay" để nạp dữ liệu thời gian thực từ Google Trends.
                </p>
              </div>
            ) : (
              filteredTrends.map((trend) => (
                <TrendCard
                  key={trend.id}
                  trend={trend}
                  onApproveToResearch={handleApproveToResearch}
                  isApproving={approvingId === trend.id}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: RISING OPPORTUNITIES */}
      {activeSubTab === 'rising' && (
        <div className="space-y-4">
          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-xs text-emerald-950 flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-sm block mb-0.5">Top Cơ Hội Tăng Tốc Đột Phá (High Velocity & Opportunity)</span>
              <p className="leading-relaxed">
                Được xếp hạng tự động kết hợp giữa <strong>Vận tốc lan truyền (Velocity Score)</strong> và <strong>Điểm Cơ Hội Affiliate (AOS)</strong>. Đây là các ngách đang có lượng tìm kiếm bứt phá và đã có sản phẩm khả dụng trên sàn TMĐT Việt Nam.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {risingTrends.map((trend) => (
              <TrendCard
                key={trend.id}
                trend={trend}
                onApproveToResearch={handleApproveToResearch}
                isApproving={approvingId === trend.id}
              />
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: TOPIC CLUSTERS */}
      {activeSubTab === 'topics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topics.map((topic) => (
            <div
              key={topic.id}
              className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-stone-100 text-stone-700">
                    {topic.category}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-stone-400">Độ nóng:</span>
                    <span className="font-bold text-emerald-800">{topic.heat_score}</span>
                  </div>
                </div>

                <h4 className="text-base font-bold text-stone-900 mb-1 leading-snug">
                  {topic.title}
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed mb-3">
                  {topic.summary}
                </p>

                <div className="p-3 bg-stone-50 rounded-xl text-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase text-stone-500 block">
                    Xu hướng thành phần trong cụm:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {topic.trend_ids.map((tid) => {
                      const t = trends.find((x) => x.id === tid);
                      return (
                        <span key={tid} className="text-[11px] font-medium text-stone-700 bg-white px-2 py-0.5 rounded border border-stone-200">
                          {t ? t.title.slice(0, 35) + '...' : tid}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs mt-3">
                <span className="text-[10px] text-stone-400 font-mono">
                  Cập nhật: {new Date(topic.last_updated).toLocaleTimeString('vi-VN')}
                </span>
                <span className="text-xs font-bold text-emerald-800 font-mono">
                  Vận tốc cụm: {topic.velocity}/100
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 4: SOURCE MANAGER */}
      {activeSubTab === 'sources' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-stone-900 mb-1">
              Quản Lý Cổng Thu Thập Xu Hướng (Source Configuration)
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Cấu hình nguồn cấp dữ liệu hợp pháp, tần suất quét tự động, thị trường mục tiêu và ngân sách tối đa.
            </p>

            <div className="space-y-3">
              {sources.map((source) => (
                <div
                  key={source.id}
                  className="p-4 rounded-xl border border-stone-200/80 bg-stone-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-stone-900">{source.name}</h4>
                      <span className="px-1.5 py-0.2 rounded font-mono font-bold text-[10px] bg-stone-200 text-stone-700 uppercase">
                        Hạng {source.reliability_rating}
                      </span>
                      <span className="px-1.5 py-0.2 rounded font-mono text-[10px] bg-emerald-100 text-emerald-800 font-bold uppercase">
                        {source.market}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-stone-500 break-all">
                      Endpoint: {source.feed_url}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-stone-500">
                      <span>Chu kỳ: <strong>{source.schedule_interval}</strong></span>
                      <span>·</span>
                      <span>Bản ghi đã lưu: <strong>{source.records_collected}</strong></span>
                      <span>·</span>
                      <span>Ngân sách/ngày: <strong>${source.daily_budget_usd}</strong></span>
                    </div>
                    {source.last_error && (
                      <div className="text-[11px] text-rose-700 font-medium">
                        Lỗi gần nhất: {source.last_error}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleTestSource(source.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 transition-colors"
                    >
                      Kiểm tra sức khỏe
                    </button>

                    <button
                      disabled={isCollecting}
                      onClick={() => handleManualCollect(source.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white transition-colors disabled:opacity-50"
                    >
                      Quét ngay
                    </button>

                    <button
                      onClick={() => handleToggleSource(source.id)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                        source.enabled
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-stone-200 text-stone-600 border-stone-300'
                      }`}
                    >
                      {source.enabled ? 'Đang bật' : 'Đang tắt'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Collector Execution History */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-3">
              Lịch Sử Thực Thi Bộ Thu Thập (Collector Execution Runs)
            </h4>
            <div className="divide-y divide-stone-100 max-h-60 overflow-y-auto">
              {collectorRuns.map((run) => (
                <div key={run.id} className="py-2.5 flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="font-bold text-stone-800">{run.source_name}</span>
                    <span className="text-stone-400 ml-2">({run.duration_ms}ms)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-stone-500">Tìm thấy: {run.items_found}</span>
                    <span className="text-amber-700">Trùng: {run.items_deduped}</span>
                    <span className="text-emerald-700 font-bold">Duyệt: {run.items_passed_filter}</span>
                    <span className="text-stone-400">{new Date(run.created_at).toLocaleTimeString('vi-VN')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 5: HISTORICAL ANALYTICS */}
      {activeSubTab === 'analytics' && (
        <div className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Phân Tích Lịch Sử Xu Hướng & Vận Tốc Lan Truyền
              </h3>
              <p className="text-xs text-stone-500">
                Chuẩn hóa chỉ số tương tác và theo dõi biến thiên độ nóng giữa các nền tảng (Google Trends vs Shopee vs TikTok)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80">
              <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                Tỷ lệ lọc qua 3 tầng (Filter Pass Rate)
              </span>
              <div className="text-2xl font-black text-emerald-800 font-mono">
                {trends.length > 0 ? Math.round((trends.filter(t => t.filter_layer_passed >= 2).length / trends.length) * 100) : 0}%
              </div>
              <span className="text-[11px] text-stone-500 mt-1 block">
                Loại trừ 100% tin tức giật gân và rác không có giá trị thương mại
              </span>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80">
              <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                Vận Tốc Trung Bình (Average Velocity)
              </span>
              <div className="text-2xl font-black text-sky-800 font-mono">
                {trends.length > 0 ? Math.round(trends.reduce((a, b) => a + b.velocity_score, 0) / trends.length) : 0}/100
              </div>
              <span className="text-[11px] text-stone-500 mt-1 block">
                Gia tốc tìm kiếm người dùng trong 7-14 ngày qua
              </span>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80">
              <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                Độ Tin Cậy Bằng Chứng Trung Bình
              </span>
              <div className="text-2xl font-black text-emerald-800 font-mono">
                {trends.length > 0 ? Math.round(trends.reduce((a, b) => a + b.evidence_confidence, 0) / trends.length) : 0}%
              </div>
              <span className="text-[11px] text-stone-500 mt-1 block">
                Nguồn Hạng A (Google Trends & Shopee Mall Analytics)
              </span>
            </div>
          </div>

          {/* Velocity Bar Comparison Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
              Bảng Xếp Hạng Vận Tốc Tăng Trưởng Của Xu Hướng
            </h4>
            <div className="space-y-2">
              {trends.slice(0, 5).map((t) => (
                <div key={t.id} className="p-3 rounded-xl border border-stone-100 bg-stone-50/50 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-stone-900">{t.title}</span>
                    <span className="font-mono font-bold text-sky-800">{t.velocity_score}/100</span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-2">
                    <div
                      className="bg-sky-700 h-2 rounded-full"
                      style={{ width: `${t.velocity_score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 6: AI OPPORTUNITY ANALYSIS */}
      {activeSubTab === 'ai-analysis' && (
        <div className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-stone-100">
            <Sparkles className="w-5 h-5 text-emerald-700" />
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Đánh Giá Tiềm Năng Chuyển Đổi Sang Sản Phẩm (Gemini 3.8 Flash)
              </h3>
              <p className="text-xs text-stone-500">
                Phân tích sâu vì sao một xu hướng có thể khai thác thành video review affiliate kiếm tiền thực tế
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trends.slice(0, 4).map((trend) => (
              <div key={trend.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="text-xs font-bold text-stone-900">{trend.title}</h4>
                  <span className="font-mono text-xs font-extrabold text-emerald-800">
                    AOS: {trend.affiliate_opportunity_score}
                  </span>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed italic">
                  "{trend.recommended_action}"
                </p>

                <div className="pt-2 border-t border-stone-200/60 flex items-center justify-between text-[11px]">
                  <span className="text-stone-500 font-mono">Ngành: {trend.category}</span>
                  <button
                    onClick={() => handleApproveToResearch(trend.id)}
                    className="text-emerald-800 font-bold hover:underline"
                  >
                    Chuyển sang khảo sát &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 7: ALERTS & SCHEDULER */}
      {activeSubTab === 'alerts' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Create Alert Form (1 col) */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 pb-2 border-b border-stone-100 flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-emerald-700" />
              <span>Thiết Lập Ngưỡng Cảnh Báo</span>
            </h4>

            <form onSubmit={handleCreateAlert} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Tên cảnh báo:
                </label>
                <input
                  type="text"
                  value={newAlertTitle}
                  onChange={(e) => setNewAlertTitle(e.target.value)}
                  placeholder="Ví dụ: Báo động ngách trên 85 điểm..."
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Điều kiện kích hoạt:
                </label>
                <select
                  value={newAlertCondition}
                  onChange={(e) => setNewAlertCondition(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white"
                >
                  <option value="opportunity_gt">Điểm Cơ Hội (AOS) vượt ngưỡng</option>
                  <option value="velocity_gt">Vận Tốc (Velocity) vượt ngưỡng</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Ngưỡng điểm (0 - 100):
                </label>
                <input
                  type="number"
                  min="50"
                  max="99"
                  value={newAlertThreshold}
                  onChange={(e) => setNewAlertThreshold(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg font-mono"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 px-3 text-xs font-bold rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white transition-colors shadow-xs"
              >
                Lưu quy tắc cảnh báo
              </button>
            </form>
          </div>

          {/* Active Alerts List (2 cols) */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 pb-2 border-b border-stone-100">
              Quy Tắc Cảnh Báo Đang Hoạt Động ({alerts.length})
            </h4>

            <div className="space-y-2">
              {alerts.map((al) => (
                <div
                  key={al.id}
                  className="p-3.5 rounded-xl border border-stone-200/80 bg-stone-50/50 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <h5 className="font-bold text-stone-900">{al.title}</h5>
                    <p className="text-stone-500 text-[11px] font-mono mt-0.5">
                      Điều kiện: {al.condition_type} &ge; {al.threshold} điểm · Kênh: {al.channel}
                    </p>
                    {al.last_triggered_at && (
                      <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                        Đã kích hoạt: {new Date(al.last_triggered_at).toLocaleString('vi-VN')}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleToggleAlert(al.id)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                      al.enabled
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-stone-200 text-stone-600 border-stone-300'
                    }`}
                  >
                    {al.enabled ? 'Đang bật' : 'Tạm dừng'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
