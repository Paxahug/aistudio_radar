import type { FinancialSimulationInput, FinancialSimulationResult, ScenarioResult } from '../../types/index.js';

export function runFinancialSimulation(input: FinancialSimulationInput): FinancialSimulationResult {
  const isConfirmed = input.confirmed_commission_rate !== null && input.confirmed_commission_rate > 0;
  const effectiveCommissionRate = isConfirmed
    ? (input.confirmed_commission_rate as number)
    : input.assumed_commission_rate;

  const calculateScenario = (multiplier: number, name: string): ScenarioResult => {
    const views = Math.round(input.impressions * multiplier);
    const effectiveCtr = (input.ctr_percent / 100) * (multiplier < 1 ? 0.9 : multiplier > 1 ? 1.1 : 1.0);
    const effectiveCvr = (input.conversion_rate_percent / 100) * (multiplier < 1 ? 0.85 : multiplier > 1 ? 1.15 : 1.0);

    const clicks = Math.round(views * effectiveCtr);
    const orders = Math.round(clicks * effectiveCvr);
    const gmv = Math.round(orders * input.average_order_value_vnd);

    const assumedCommission = Math.round(gmv * (input.assumed_commission_rate / 100));
    const confirmedCommission = isConfirmed
      ? Math.round(gmv * ((input.confirmed_commission_rate as number) / 100))
      : null;

    const commissionForProfit = isConfirmed && confirmedCommission !== null ? confirmedCommission : assumedCommission;
    const productionCost = input.video_production_cost_vnd;
    const netProfit = commissionForProfit - productionCost;
    const roi = productionCost > 0 ? Number(((netProfit / productionCost) * 100).toFixed(1)) : 0;

    return {
      multiplier,
      name,
      views,
      clicks,
      orders,
      gmv_vnd: gmv,
      assumed_commission_vnd: assumedCommission,
      confirmed_commission_vnd: confirmedCommission,
      production_cost_vnd: productionCost,
      net_profit_vnd: netProfit,
      roi_percent: roi,
    };
  };

  const conservative = calculateScenario(0.7, 'Kịch bản Thận trọng (-30%)');
  const base = calculateScenario(1.0, 'Kịch bản Cơ sở (Dự kiến)');
  const optimistic = calculateScenario(1.3, 'Kịch bản Tối ưu (+30%)');

  return {
    input,
    base,
    conservative,
    optimistic,
    is_confirmed_commission: isConfirmed,
  };
}
