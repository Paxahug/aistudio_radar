import React, { useState, useEffect } from 'react';
import {
  Calculator,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
  Coins,
  ArrowRight,
} from 'lucide-react';
import type { FinancialSimulationInput, FinancialSimulationResult } from '../types/index.js';
import { api } from '../services/api.js';

export const FinancialSimulatorView: React.FC = () => {
  const [impressions, setImpressions] = useState(80000);
  const [ctrPercent, setCtrPercent] = useState(2.8);
  const [cvrPercent, setCvrPercent] = useState(2.2);
  const [aovVnd, setAovVnd] = useState(650000);
  const [assumedRate, setAssumedRate] = useState(8.0);
  const [isConfirmedRate, setIsConfirmedRate] = useState(true);
  const [confirmedRate, setConfirmedRate] = useState<number | null>(9.5);
  const [productionCostVnd, setProductionCostVnd] = useState(700000);

  const [simulationResult, setSimulationResult] = useState<FinancialSimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runSimulation = async () => {
    setIsLoading(true);
    try {
      const payload: FinancialSimulationInput = {
        impressions,
        ctr_percent: ctrPercent,
        conversion_rate_percent: cvrPercent,
        average_order_value_vnd: aovVnd,
        assumed_commission_rate: assumedRate,
        confirmed_commission_rate: isConfirmedRate ? confirmedRate : null,
        video_production_cost_vnd: productionCostVnd,
      };
      const res = await api.calculateFinancial(payload);
      setSimulationResult(res.data);
    } catch (err) {
      console.error('Lỗi tính toán:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [impressions, ctrPercent, cvrPercent, aovVnd, assumedRate, isConfirmedRate, confirmedRate, productionCostVnd]);

  const formatCurrency = (val: number | null | undefined) => {
    if (val === null || val === undefined) return '0 đ';
    return `${val.toLocaleString('vi-VN')} đ`;
  };

  return (
    <div className="space-y-6">
      {/* Simulation Header / Principles */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-stone-900">
              Bộ Giả Lập Tài Chính & Phân Tích Độ Nhạy (ROI Simulator)
            </h3>
            <p className="text-xs text-stone-500">
              Nguyên tắc nghiêm ngặt: Phân tách rõ hoa hồng giả định và đối soát. Hiển thị độ nhạy và rủi ro thay vì đưa ra lời hứa lợi nhuận viển vông.
            </p>
          </div>
        </div>

        <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-900 flex items-start gap-2 mt-4">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Cảnh báo tài chính:</strong> Doanh thu phụ thuộc vào thuật toán phân phối nội dung của TikTok/Meta, chất lượng kịch bản, và khả năng chốt đơn của nhà bán hàng. Luôn xem xét kịch bản <em>Thận trọng (-30%)</em> khi ra quyết định đầu tư ngân sách sản xuất.
          </p>
        </div>
      </div>

      {/* Main Configuration & Interactive Sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Inputs (1 col) */}
        <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 pb-2 border-b border-stone-100">
            Thông Số Đầu Vào Giả Định
          </h4>

          {/* Impressions */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-stone-700">Lượt xem dự kiến (Views / Impressions):</span>
              <span className="font-mono font-bold text-emerald-800">{impressions.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="10000"
              max="500000"
              step="5000"
              value={impressions}
              onChange={(e) => setImpressions(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          {/* CTR */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-stone-700">Tỷ lệ nhấp link (CTR):</span>
              <span className="font-mono font-bold text-emerald-800">{ctrPercent}%</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="8.0"
              step="0.1"
              value={ctrPercent}
              onChange={(e) => setCtrPercent(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          {/* CVR */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-stone-700">Tỷ lệ chốt đơn (CVR):</span>
              <span className="font-mono font-bold text-emerald-800">{cvrPercent}%</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="6.0"
              step="0.1"
              value={cvrPercent}
              onChange={(e) => setCvrPercent(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          {/* AOV */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Giá trị đơn hàng trung bình (AOV):
            </label>
            <input
              type="number"
              step="10000"
              value={aovVnd}
              onChange={(e) => setAovVnd(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg font-mono"
            />
          </div>

          {/* Commission separation */}
          <div className="pt-2 border-t border-stone-100 space-y-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Hoa hồng giả định ngành (%):
              </label>
              <input
                type="number"
                step="0.5"
                value={assumedRate}
                onChange={(e) => setAssumedRate(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg font-mono"
              />
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 text-xs text-stone-800 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={isConfirmedRate}
                  onChange={(e) => setIsConfirmedRate(e.target.checked)}
                  className="rounded text-emerald-700 focus:ring-emerald-700"
                />
                <span>Đã có hoa hồng đối soát từ nhãn hàng?</span>
              </label>
              {isConfirmedRate && (
                <div className="mt-2 pl-6">
                  <label className="block text-[11px] text-stone-600 mb-1">
                    Hoa hồng xác thực (%):
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={confirmedRate ?? 9.0}
                    onChange={(e) => setConfirmedRate(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs border border-emerald-300 bg-emerald-50/50 rounded-lg font-mono font-bold text-emerald-900"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Production Cost */}
          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Chi phí sản xuất video / Content (VNĐ):
            </label>
            <input
              type="number"
              step="50000"
              value={productionCostVnd}
              onChange={(e) => setProductionCostVnd(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg font-mono"
            />
          </div>
        </div>

        {/* Right Sensitivity Analysis & Scenarios (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          {simulationResult && (
            <>
              {/* 3 Scenarios Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Conservative */}
                <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-xs">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">
                    Kịch Bản Thận Trọng (-30%)
                  </span>
                  <div className="text-xl font-extrabold text-stone-900 font-mono mb-2">
                    {formatCurrency(simulationResult.conservative.net_profit_vnd)}
                  </div>
                  <div className="space-y-1 text-xs text-stone-600">
                    <div className="flex justify-between">
                      <span>Lượt xem:</span>
                      <span className="font-mono">{simulationResult.conservative.views.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Đơn hàng:</span>
                      <span className="font-mono font-bold">{simulationResult.conservative.orders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GMV sàn:</span>
                      <span className="font-mono">{formatCurrency(simulationResult.conservative.gmv_vnd)}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-stone-100 text-[11px]">
                      <span>ROI:</span>
                      <span
                        className={`font-mono font-bold ${
                          simulationResult.conservative.roi_percent >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {simulationResult.conservative.roi_percent}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Base (Primary) */}
                <div className="bg-emerald-50/70 rounded-2xl border-2 border-emerald-600/50 p-4 shadow-xs relative">
                  <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-700 text-white font-mono">
                    CƠ SỞ
                  </div>
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-1">
                    Kịch Bản Cơ Sở (Dự kiến)
                  </span>
                  <div className="text-2xl font-black text-emerald-900 font-mono mb-2">
                    {formatCurrency(simulationResult.base.net_profit_vnd)}
                  </div>
                  <div className="space-y-1 text-xs text-emerald-950">
                    <div className="flex justify-between">
                      <span>Lượt xem:</span>
                      <span className="font-mono">{simulationResult.base.views.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Đơn hàng:</span>
                      <span className="font-mono font-bold">{simulationResult.base.orders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GMV sàn:</span>
                      <span className="font-mono">{formatCurrency(simulationResult.base.gmv_vnd)}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-emerald-200 text-[11px]">
                      <span>Lợi nhuận ròng / ROI:</span>
                      <span className="font-mono font-bold text-emerald-800">
                        {simulationResult.base.roi_percent}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Optimistic */}
                <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-xs">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">
                    Kịch Bản Tối Ưu (+30%)
                  </span>
                  <div className="text-xl font-extrabold text-stone-900 font-mono mb-2">
                    {formatCurrency(simulationResult.optimistic.net_profit_vnd)}
                  </div>
                  <div className="space-y-1 text-xs text-stone-600">
                    <div className="flex justify-between">
                      <span>Lượt xem:</span>
                      <span className="font-mono">{simulationResult.optimistic.views.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Đơn hàng:</span>
                      <span className="font-mono font-bold">{simulationResult.optimistic.orders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GMV sàn:</span>
                      <span className="font-mono">{formatCurrency(simulationResult.optimistic.gmv_vnd)}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-stone-100 text-[11px]">
                      <span>ROI:</span>
                      <span className="font-mono font-bold text-emerald-700">
                        {simulationResult.optimistic.roi_percent}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown Comparison Table */}
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
                <h4 className="text-xs font-bold text-stone-900 mb-3 flex items-center justify-between">
                  <span>Bảng Đối Chiếu Ma Trận Độ Nhạy (Sensitivity Matrix)</span>
                  <span className="text-[10px] font-mono text-stone-400">
                    {simulationResult.is_confirmed_commission ? 'Dùng hoa hồng đã xác thực' : 'Dùng hoa hồng giả định'}
                  </span>
                </h4>

                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-50 text-[10px] uppercase font-bold text-stone-500 border-b border-stone-100">
                    <tr>
                      <th className="p-2.5">Chỉ số tài chính</th>
                      <th className="p-2.5 text-right font-mono">Thận trọng (-30%)</th>
                      <th className="p-2.5 text-right font-mono font-bold text-emerald-800">Cơ sở (Mặc định)</th>
                      <th className="p-2.5 text-right font-mono">Tối ưu (+30%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <tr>
                      <td className="p-2.5 text-stone-600">Lượt click link (Clicks)</td>
                      <td className="p-2.5 text-right font-mono">{simulationResult.conservative.clicks}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-emerald-800">{simulationResult.base.clicks}</td>
                      <td className="p-2.5 text-right font-mono">{simulationResult.optimistic.clicks}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-stone-600">Đơn hàng thành công (Orders)</td>
                      <td className="p-2.5 text-right font-mono">{simulationResult.conservative.orders}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-emerald-800">{simulationResult.base.orders}</td>
                      <td className="p-2.5 text-right font-mono">{simulationResult.optimistic.orders}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-stone-600">Tổng doanh số hàng bán (GMV)</td>
                      <td className="p-2.5 text-right font-mono">{formatCurrency(simulationResult.conservative.gmv_vnd)}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-emerald-800">{formatCurrency(simulationResult.base.gmv_vnd)}</td>
                      <td className="p-2.5 text-right font-mono">{formatCurrency(simulationResult.optimistic.gmv_vnd)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-stone-600">Hoa hồng dự kiến nhận</td>
                      <td className="p-2.5 text-right font-mono">
                        {formatCurrency(simulationResult.conservative.confirmed_commission_vnd ?? simulationResult.conservative.assumed_commission_vnd)}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-emerald-800">
                        {formatCurrency(simulationResult.base.confirmed_commission_vnd ?? simulationResult.base.assumed_commission_vnd)}
                      </td>
                      <td className="p-2.5 text-right font-mono">
                        {formatCurrency(simulationResult.optimistic.confirmed_commission_vnd ?? simulationResult.optimistic.assumed_commission_vnd)}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-stone-600">Chi phí làm video (Content Budget)</td>
                      <td className="p-2.5 text-right font-mono">{formatCurrency(simulationResult.conservative.production_cost_vnd)}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-emerald-800">{formatCurrency(simulationResult.base.production_cost_vnd)}</td>
                      <td className="p-2.5 text-right font-mono">{formatCurrency(simulationResult.optimistic.production_cost_vnd)}</td>
                    </tr>
                    <tr className="bg-stone-50/70 font-bold">
                      <td className="p-2.5 text-stone-900">Lợi nhuận ròng (Net Profit)</td>
                      <td className="p-2.5 text-right font-mono">{formatCurrency(simulationResult.conservative.net_profit_vnd)}</td>
                      <td className="p-2.5 text-right font-mono text-emerald-800 font-extrabold text-sm">{formatCurrency(simulationResult.base.net_profit_vnd)}</td>
                      <td className="p-2.5 text-right font-mono text-emerald-800">{formatCurrency(simulationResult.optimistic.net_profit_vnd)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
