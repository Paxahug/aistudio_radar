import type { RawTrendItem } from '../../types/index.js';

export interface TrendScoreBreakdown {
  normalized_popularity: number;
  velocity_score: number;
  engagement_score: number;
  content_potential_score: number;
  affiliate_opportunity_score: number;
  evidence_confidence: number;
  potential_categories: string[];
  recommended_action: string;
}

export class TrendScoringEngine {
  /**
   * Calculates comprehensive trend metrics and affiliate opportunity score
   */
  public static scoreTrend(
    item: RawTrendItem,
    category: string,
    relevanceScore: number,
    reliabilityGrade: 'A' | 'B' | 'C' | 'UNVERIFIED'
  ): TrendScoreBreakdown {
    // 1. Popularity Normalization
    let pop = 70;
    const trafficStr = item.approx_traffic || (item.raw_payload?.traffic as string) || '';
    if (trafficStr.includes('500K+') || trafficStr.includes('1M+')) pop = 98;
    else if (trafficStr.includes('200K+') || trafficStr.includes('100K+')) pop = 92;
    else if (trafficStr.includes('50K+')) pop = 85;
    else if (trafficStr.includes('20K+')) pop = 78;
    else if (trafficStr.includes('10K+')) pop = 70;
    else if (trafficStr.includes('views') || trafficStr.includes('orders')) pop = 86;

    // 2. Velocity Score (growth velocity)
    let velocity = 75;
    const growthStr = (item.raw_payload?.growth_rate as string) || '';
    if (growthStr.includes('60%') || growthStr.includes('50%')) velocity = 90;
    else if (growthStr.includes('40%') || growthStr.includes('30%')) velocity = 84;
    else if (item.approx_traffic?.includes('100K+')) velocity = 88;

    // 3. Engagement Score
    let engagement = 80;
    if (item.raw_payload?.shares || item.raw_payload?.rank === 1) engagement = 92;
    else if (item.raw_payload?.rank === 2) engagement = 87;

    // 4. Content Potential (video feasibility)
    let contentPotential = 85;
    const lowerTitle = item.title.toLowerCase();
    if (lowerTitle.includes('bàn') || lowerTitle.includes('ghế') || lowerTitle.includes('nồi chiên') || lowerTitle.includes('máy làm sữa')) {
      contentPotential = 94; // very easy to do visual setup/review
    } else if (lowerTitle.includes('kem') || lowerTitle.includes('serum') || lowerTitle.includes('son')) {
      contentPotential = 92; // before/after beauty review
    }

    // 5. E-Commerce & Affiliate Viability (30% weight)
    let ecomViability = 80;
    if (relevanceScore >= 80) ecomViability = 90;
    else if (relevanceScore < 50) ecomViability = 45;

    // 6. Competition Opportunity (10% weight)
    const competition = 75;

    // 7. Calculate Affiliate Opportunity Score (AOS)
    // Formula: 25% relevance + 30% e-commerce viability + 20% velocity + 15% content potential + 10% competition
    const aos =
      relevanceScore * 0.25 +
      ecomViability * 0.30 +
      velocity * 0.20 +
      contentPotential * 0.15 +
      competition * 0.10;

    const finalAos = Number(Math.max(10, Math.min(99, aos)).toFixed(1));

    // 8. Evidence Confidence Score (Separated from opportunity score!)
    let confidence = 70;
    if (reliabilityGrade === 'A') confidence += 20;
    else if (reliabilityGrade === 'B') confidence += 10;
    else if (reliabilityGrade === 'UNVERIFIED') confidence -= 25;

    if (item.url && item.url.startsWith('http')) {
      confidence += 5;
    }
    const finalConfidence = Number(Math.max(20, Math.min(98, confidence)).toFixed(1));

    // Extract potential categories
    const potentialCategories = this.extractPotentialProductCategories(item.title, category);

    // Recommended Action
    const recommendedAction = this.generateRecommendedAction(finalAos, finalConfidence, potentialCategories[0]);

    return {
      normalized_popularity: pop,
      velocity_score: velocity,
      engagement_score: engagement,
      content_potential_score: contentPotential,
      affiliate_opportunity_score: finalAos,
      evidence_confidence: finalConfidence,
      potential_categories: potentialCategories,
      recommended_action: recommendedAction,
    };
  }

  private static extractPotentialProductCategories(title: string, category: string): string[] {
    const list: string[] = [];
    const t = title.toLowerCase();

    if (t.includes('bàn nâng hạ') || t.includes('bàn làm việc')) {
      list.push('Bàn nâng hạ tự động 2 động cơ', 'Khung bàn nâng hạ smart', 'Bàn làm việc gỗ thông minh');
    } else if (t.includes('ghế công thái học') || t.includes('ghế lưới')) {
      list.push('Ghế công thái học lưới vân rồng', 'Kê lưng bảo vệ cột sống', 'Đệm ngồi memory foam');
    } else if (t.includes('chống nắng') || t.includes('rau má') || t.includes('skincare')) {
      list.push('Kem chống nắng vật lý phổ rộng', 'Serum phục hồi rau má', 'Nước tẩy trang dịu nhẹ');
    } else if (t.includes('sữa hạt') || t.includes('máy làm sữa')) {
      list.push('Máy làm sữa hạt mini tự rửa', 'Bình giữ nhiệt văn phòng', 'Hộp cơm cắm điện');
    } else if (t.includes('nồi chiên')) {
      list.push('Nồi chiên không dầu hơi nước 6L', 'Khay giấy nến lót nồi chiên', 'Bộ gia vị sốt ướp');
    } else {
      list.push(`${category} tiêu chuẩn`, `Phụ kiện ${title.slice(0, 20)}`, 'Combo trải nghiệm dùng thử');
    }

    return list;
  }

  private static generateRecommendedAction(score: number, confidence: number, topProduct: string): string {
    if (score >= 85 && confidence >= 80) {
      return `CƠ HỘI ĐỘT PHÁ: Phê duyệt ngay để chuyển sang khảo sát sản phẩm chủ lực (${topProduct}). Hoa hồng và nhu cầu thị trường đang ở mức đỉnh.`;
    }
    if (score >= 75) {
      return `TIỀM NĂNG TỐT: Đưa vào danh sách theo dõi và kiểm tra hoa hồng niêm yết của nhãn hàng (${topProduct}) trên Shopee Mall/TikTok Shop.`;
    }
    return `THEO DÕI THÊM: Cần bổ sung dữ liệu lưu lượng tìm kiếm và đối soát chính sách hoa hồng trước khi đầu tư sản xuất video.`;
  }
}
