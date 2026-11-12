import { getAIProvider } from './ai-provider.js';

export interface FilterDecision {
  passed: boolean;
  layer: 1 | 2 | 3;
  reason: string;
  category?: string;
  relevanceScore: number; // 0 - 100
}

export class ThreeLayerTrendFilter {
  // Layer 1: Rule-based exclusion blacklist
  private static readonly EXCLUSION_PATTERNS = [
    /tai nạn/i,
    /đánh ghen/i,
    /lộ clip/i,
    /bắt giữ/i,
    /chém nhau/i,
    /vụ án/i,
    /chính trị/i,
    /bầu cử/i,
    /chiến tranh/i,
    /scandal/i,
    /người mẫu lộ/i,
    /cá độ/i,
    /sòng bạc/i,
    /lừa đảo/i,
    /khiêu dâm/i,
    /sex/i,
    /porn/i,
  ];

  // Layer 2: High-relevance consumer affiliate keywords
  private static readonly AFFILIATE_CATEGORIES: Record<string, string[]> = {
    'Nội thất & Làm việc': [
      'công thái học', 'bàn nâng hạ', 'ghế', 'decor', 'setup', 'màn hình', 'tay đỡ', 'kê chân', 'đèn bàn'
    ],
    'Sắc đẹp & Skincare': [
      'mỹ phẩm', 'kem chống nắng', 'serum', 'son', 'thuần chay', 'da', 'trang điểm', 'dưỡng ẩm', 'tẩy tế bào chết'
    ],
    'Gia dụng & Đời sống': [
      'nồi chiên', 'nồi cơm', 'máy làm sữa', 'máy ép', 'hộp cơm', 'máy hút bụi', 'bếp', 'thông minh', 'ấm đun'
    ],
    'Công nghệ & Phụ kiện': [
      'tai nghe', 'loa', 'bàn phím', 'chuột', 'cáp sạc', 'pin dự phòng', 'ốp lưng', 'smartwatch', 'công nghệ'
    ],
    'Thời trang & Thể thao': [
      'quần áo', 'giày', 'túi xách', 'gym', 'yoga', 'thời trang', 'chống nắng', 'balo'
    ],
  };

  // Layer 3: In-memory LRU-like cache for Gemini semantic evaluation
  private static evaluationCache = new Map<string, FilterDecision>();

  /**
   * Evaluates a trend title through the 3-layer pipeline
   */
  public static async evaluateTrend(title: string, snippet = ''): Promise<FilterDecision> {
    const text = `${title} ${snippet}`.trim();

    // --- LAYER 1: Rule-Based Exclusion ---
    for (const pattern of this.EXCLUSION_PATTERNS) {
      if (pattern.test(text)) {
        return {
          passed: false,
          layer: 1,
          reason: 'Bị loại ở Layer 1: Phát hiện từ khóa tiêu cực, giải trí giật gân hoặc không có giá trị thương mại.',
          relevanceScore: 0,
        };
      }
    }

    // --- LAYER 2: Keyword & Category Relevance ---
    let matchedCategory: string | undefined;
    let matchScore = 0;

    for (const [catName, keywords] of Object.entries(this.AFFILIATE_CATEGORIES)) {
      let hits = 0;
      for (const kw of keywords) {
        if (text.toLowerCase().includes(kw)) {
          hits++;
        }
      }
      if (hits > 0 && hits * 35 > matchScore) {
        matchScore = Math.min(95, hits * 35);
        matchedCategory = catName;
      }
    }

    if (matchScore >= 60 && matchedCategory) {
      return {
        passed: true,
        layer: 2,
        reason: `Được duyệt tại Layer 2: Khớp mạnh danh mục "${matchedCategory}" (${matchScore}đ).`,
        category: matchedCategory,
        relevanceScore: matchScore,
      };
    }

    // --- LAYER 3: Gemini 3.8 Flash Semantic Evaluation for Uncertain Records ---
    const cacheKey = title.toLowerCase().trim();
    if (this.evaluationCache.has(cacheKey)) {
      return this.evaluationCache.get(cacheKey)!;
    }

    const aiProvider = getAIProvider();
    if (!aiProvider.isConfigured()) {
      // If AI key is not available, default based on soft keyword match or general consumer category
      const passed = matchScore >= 30;
      const decision: FilterDecision = {
        passed,
        layer: 3,
        reason: passed
          ? 'Được duyệt tại Layer 3 (Baseline): Đạt ngưỡng tương quan sản phẩm tiêu dùng.'
          : 'Bị loại tại Layer 3 (Baseline): Không đủ tín hiệu thương mại affiliate.',
        category: matchedCategory || 'Tiêu dùng đa năng',
        relevanceScore: matchScore > 0 ? matchScore : 45,
      };
      this.evaluationCache.set(cacheKey, decision);
      return decision;
    }

    // Use Gemini for semantic evaluation
    try {
      const prompt = `
Bạn là Bộ Lọc Xu Hướng Thông Minh (Layer 3 Semantic Filter) cho nền tảng Tiếp thị Liên kết tại Việt Nam.
Hãy đánh giá tiêu đề xu hướng: "${title}".
Mô tả: "${snippet}".

Nhiệm vụ:
- Xác định xem chủ đề này có thể chuyển đổi thành sản phẩm kinh doanh hoặc bán hàng affiliate (trên Shopee / TikTok Shop) được hay không?
- Không duyệt tin tức giải trí thuần túy, tin chính trị, tin thể thao thuần túy nếu không liên quan tới đồ dùng, thiết bị hay dịch vụ cụ thể.

Trả về JSON thuần:
{
  "passed": true,
  "relevance_score": 85,
  "category": "Ngành hàng thương mại điện tử phù hợp nhất",
  "reason": "Giải thích ngắn gọn 1 câu vì sao nên duyệt hoặc loại bỏ"
}
`;
      // Call provider
      const aiResult = await aiProvider['client']!.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json', temperature: 0.1 },
      });

      const parsed = JSON.parse(aiResult.text || '{}');
      const decision: FilterDecision = {
        passed: Boolean(parsed.passed),
        layer: 3,
        reason: parsed.reason || 'Được duyệt qua đánh giá ngữ nghĩa Gemini 3.8 Flash',
        category: parsed.category || matchedCategory || 'Tiêu dùng thông minh',
        relevanceScore: parsed.relevance_score || (parsed.passed ? 80 : 20),
      };

      this.evaluationCache.set(cacheKey, decision);
      return decision;
    } catch (err) {
      console.warn('[ThreeLayerTrendFilter] Lỗi gọi Gemini Layer 3, sử dụng heuristic dự phòng:', err);
      const passed = matchScore >= 30;
      const decision: FilterDecision = {
        passed,
        layer: 3,
        reason: 'Layer 3 Heuristic: Phê duyệt theo điểm số từ khóa tiềm năng.',
        category: matchedCategory || 'Tiêu Dùng & Đời Sống',
        relevanceScore: matchScore > 0 ? matchScore : 50,
      };
      this.evaluationCache.set(cacheKey, decision);
      return decision;
    }
  }
}
