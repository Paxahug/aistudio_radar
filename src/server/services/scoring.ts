import type { EvidenceClaim, EvidenceSource } from '../../types/index.js';

export interface NicheScoreWeights {
  demand: number;              // 0.25
  growth: number;              // 0.20
  affiliate_potential: number; // 0.25
  competition: number;         // 0.15
  content_feasibility: number; // 0.15
}

export const DEFAULT_NICHE_WEIGHTS: NicheScoreWeights = {
  demand: 0.25,
  growth: 0.20,
  affiliate_potential: 0.25,
  competition: 0.15,
  content_feasibility: 0.15,
};

export interface NicheScoreBreakdown {
  opportunity_score: number;
  demand_contribution: number;
  growth_contribution: number;
  affiliate_potential_contribution: number;
  competition_contribution: number;
  content_feasibility_contribution: number;
  weights_used: NicheScoreWeights;
}

/**
 * Calculates transparent opportunity score with exact weighted formula:
 * Demand 25% + Growth 20% + Affiliate Potential 25% + Competition 15% + Content Feasibility 15%
 */
export function calculateNicheScore(
  demandScore: number,
  growthScore: number,
  affiliatePotentialScore: number,
  competitionScore: number,
  contentFeasibilityScore: number,
  weights: NicheScoreWeights = DEFAULT_NICHE_WEIGHTS
): NicheScoreBreakdown {
  const clamp = (val: number) => Math.max(0, Math.min(100, val));

  const d = clamp(demandScore);
  const g = clamp(growthScore);
  const a = clamp(affiliatePotentialScore);
  const c = clamp(competitionScore);
  const f = clamp(contentFeasibilityScore);

  const demandContrib = d * weights.demand;
  const growthContrib = g * weights.growth;
  const affiliateContrib = a * weights.affiliate_potential;
  const compContrib = c * weights.competition;
  const feasContrib = f * weights.content_feasibility;

  const total = demandContrib + growthContrib + affiliateContrib + compContrib + feasContrib;

  return {
    opportunity_score: Number(total.toFixed(1)),
    demand_contribution: Number(demandContrib.toFixed(1)),
    growth_contribution: Number(growthContrib.toFixed(1)),
    affiliate_potential_contribution: Number(affiliateContrib.toFixed(1)),
    competition_contribution: Number(compContrib.toFixed(1)),
    content_feasibility_contribution: Number(feasContrib.toFixed(1)),
    weights_used: weights,
  };
}

/**
 * Calculates evidence confidence score independently from opportunity score.
 * Does not treat AI estimates as observed statistics.
 * Penalizes UNKNOWN claims and unverified sources.
 */
export function calculateConfidenceScore(
  claims: EvidenceClaim[],
  sources: EvidenceSource[] = []
): { confidence_score: number; rationale: string; metrics: { total_claims: number; verified_claims: number; grade_a_sources: number } } {
  if (!claims || claims.length === 0) {
    return {
      confidence_score: 20.0,
      rationale: 'Chưa có dữ kiện bằng chứng nào được ghi nhận; điểm tin cậy ở mức sàn tối thiểu.',
      metrics: { total_claims: 0, verified_claims: 0, grade_a_sources: 0 },
    };
  }

  let totalWeight = 0;
  let earnedScore = 0;
  let verifiedCount = 0;

  const sourceMap = new Map<string, EvidenceSource>();
  for (const s of sources) {
    sourceMap.set(s.id, s);
  }

  let gradeACount = 0;
  for (const s of sources) {
    if (s.reliability_rating === 'A') gradeACount++;
  }

  for (const claim of claims) {
    const src = sourceMap.get(claim.source_id);
    let srcMultiplier = 1.0;
    if (src) {
      if (src.reliability_rating === 'A') srcMultiplier = 1.25;
      else if (src.reliability_rating === 'B') srcMultiplier = 1.0;
      else if (src.reliability_rating === 'C') srcMultiplier = 0.75;
      else srcMultiplier = 0.4;
    }

    let claimWeight = 20;
    totalWeight += claimWeight;

    if (claim.confidence === 'UNKNOWN' || claim.claim_value.toUpperCase() === 'UNKNOWN') {
      // Heavier penalty for unknown claims
      earnedScore += 0;
    } else if (claim.verification_status === 'refuted') {
      earnedScore += 0;
    } else if (claim.verification_status === 'verified') {
      verifiedCount++;
      const confidenceBase = claim.confidence === 'HIGH' ? 100 : claim.confidence === 'MEDIUM' ? 70 : 40;
      earnedScore += confidenceBase * srcMultiplier * 0.2; // base contribution
    } else {
      // unverified
      const confidenceBase = claim.confidence === 'HIGH' ? 50 : claim.confidence === 'MEDIUM' ? 35 : 20;
      earnedScore += confidenceBase * srcMultiplier * 0.2;
    }
  }

  // Base confidence ratio
  let confidence = totalWeight > 0 ? (earnedScore / totalWeight) * 100 : 20;

  // Source quality bonus
  if (gradeACount >= 2) {
    confidence += 10;
  } else if (gradeACount === 1) {
    confidence += 5;
  }

  // Verification ratio bonus / penalty
  const verificationRatio = verifiedCount / claims.length;
  if (verificationRatio >= 0.75) {
    confidence += 10;
  } else if (verificationRatio < 0.25) {
    confidence -= 15;
  }

  confidence = Math.max(10, Math.min(98, Number(confidence.toFixed(1))));

  const rationale = `Dựa trên ${claims.length} dữ kiện trích xuất (${verifiedCount} đã đối soát) và ${gradeACount} nguồn tài liệu Hạng A.`;

  return {
    confidence_score: confidence,
    rationale,
    metrics: {
      total_claims: claims.length,
      verified_claims: verifiedCount,
      grade_a_sources: gradeACount,
    },
  };
}

/**
 * Calculates product opportunity score based on commission rate, sales evidence and ratings
 */
export function calculateProductOpportunityScore(
  commissionRate: number,
  isCommissionConfirmed: boolean,
  rating = 4.5,
  reviewCount = 500
): number {
  let score = 50;

  // Commission factor (typical VN e-com ranges from 3% to 15%)
  if (commissionRate >= 12) score += 25;
  else if (commissionRate >= 8) score += 18;
  else if (commissionRate >= 5) score += 10;
  else score += 4;

  // Confirmed commission reliability bonus
  if (isCommissionConfirmed) {
    score += 10;
  }

  // Rating factor
  if (rating >= 4.8) score += 10;
  else if (rating >= 4.5) score += 6;
  else if (rating < 4.0) score -= 15;

  // Review volume factor
  if (reviewCount >= 5000) score += 5;
  else if (reviewCount >= 1000) score += 3;

  return Math.max(10, Math.min(99, Number(score.toFixed(1))));
}
