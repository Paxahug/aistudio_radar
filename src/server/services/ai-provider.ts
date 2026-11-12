import { GoogleGenAI } from '@google/genai';

export interface AIAnalysisRequest {
  keyword: string;
  discovery_period?: string;
  language?: string;
  market?: string;
  target_category?: string;
}

export interface AINicheResponse {
  vietnamese_title: string;
  category: string;
  market_summary: string;
  demand_score: number;
  growth_score: number;
  affiliate_potential_score: number;
  competition_score: number;
  content_feasibility_score: number;
  primary_keywords: string[];
  target_audiences: string[];
  top_platforms: string[];
  evidence_sources: Array<{
    title: string;
    source_type: 'search_grounding' | 'marketplace_listing' | 'ad_library' | 'creator_post' | 'report' | 'manual_entry';
    publisher: string;
    reliability_rating: 'A' | 'B' | 'C' | 'UNVERIFIED';
    url: string;
    snapshot_excerpt: string;
  }>;
  evidence_claims: Array<{
    claim_type: 'price' | 'commission' | 'search_demand' | 'growth_trend' | 'conversion' | 'competition';
    statement: string;
    claim_value: string;
    confidence: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';
    verification_status: 'verified' | 'unverified' | 'refuted';
  }>;
}

export interface AIProductResponse {
  products: Array<{
    name: string;
    brand: string;
    category: string;
    price_min_vnd: number;
    price_max_vnd: number;
    assumed_commission_rate: number;
    confirmed_commission_rate: number | null;
    is_commission_confirmed: boolean;
    eligibility_status: 'eligible' | 'requires_approval' | 'restricted' | 'unknown';
    sales_volume_estimate: string;
    rating: number;
    review_count: number;
    platforms: string[];
    thumbnail_url?: string;
    direct_url?: string;
    claims: Array<{
      claim_type: 'price' | 'commission' | 'conversion' | 'competition';
      statement: string;
      claim_value: string;
      confidence: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';
      verification_status: 'verified' | 'unverified' | 'refuted';
    }>;
  }>;
  sources: Array<{
    title: string;
    publisher: string;
    reliability_rating: 'A' | 'B' | 'C' | 'UNVERIFIED';
    url: string;
    snapshot_excerpt: string;
  }>;
}

export interface AICallResult<T> {
  data: T;
  model: string;
  tokens_input: number;
  tokens_output: number;
  cost_usd: number;
  cost_vnd: number;
  execution_ms: number;
  is_live_ai: boolean;
}

export class GeminiAIProvider {
  private client: GoogleGenAI | null = null;
  private readonly modelName = 'gemini-3.8-flash';
  private readonly usdToVndRate = 25400;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey.trim() !== '' && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        this.client = new GoogleGenAI({ apiKey });
      } catch (err) {
        console.warn('[GeminiAIProvider] Khởi tạo GoogleGenAI thất bại:', err);
      }
    }
  }

  public isConfigured(): boolean {
    const key = process.env.GEMINI_API_KEY;
    return Boolean(key && key.trim() !== '' && key !== 'MY_GEMINI_API_KEY');
  }

  public calculateTokenCost(tokensInput: number, tokensOutput: number) {
    // gemini-3.8-flash: $0.10 / 1M input, $0.40 / 1M output
    const costInput = (tokensInput / 1_000_000) * 0.10;
    const costOutput = (tokensOutput / 1_000_000) * 0.40;
    const totalUsd = costInput + costOutput;
    const totalVnd = Math.round(totalUsd * this.usdToVndRate);
    return {
      cost_usd: Number(totalUsd.toFixed(6)),
      cost_vnd: totalVnd,
    };
  }

  /**
   * Run Gemini prompt with exponential backoff retry & timeout
   */
  private async executeWithRetryAndTimeout(prompt: string, timeoutMs = 20000, maxRetries = 2): Promise<{ text: string; usage?: { promptTokenCount?: number; candidatesTokenCount?: number } }> {
    if (!this.client) {
      throw new Error('GEMINI_API_KEY chưa được cấu hình');
    }

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error(`Quá thời gian phản hồi Gemini sau ${timeoutMs}ms`)), timeoutMs);
        });

        const callPromise = this.client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        });

        const response = await Promise.race([callPromise, timeoutPromise]);
        const text = response.text || '';
        const usage = response.usageMetadata
          ? {
              promptTokenCount: response.usageMetadata.promptTokenCount,
              candidatesTokenCount: response.usageMetadata.candidatesTokenCount,
            }
          : undefined;

        return { text, usage };
      } catch (err) {
        lastError = err as Error;
        console.warn(`[GeminiAIProvider] Thử lần ${attempt + 1}/${maxRetries + 1} thất bại:`, (err as Error).message);
        if (attempt < maxRetries) {
          // Exponential backoff: 1000ms, 2000ms
          await new Promise((res) => setTimeout(res, 1000 * Math.pow(2, attempt)));
        }
      }
    }

    throw lastError || new Error('Lỗi gọi Gemini 3.8 Flash sau các lần thử lại');
  }

  /**
   * Researches a niche in the Vietnamese market
   */
  public async researchNiche(req: AIAnalysisRequest, forceDemo = false): Promise<AICallResult<AINicheResponse>> {
    const startTime = Date.now();

    if (!this.isConfigured() || forceDemo) {
      return this.getMockNicheResult(req.keyword, startTime);
    }

    const prompt = `
Bạn là Giám đốc Hệ thống Phân tích Dữ liệu Tiếp thị Liên kết (Affiliate Intelligence Hub) cho thị trường Việt Nam (Shopee, TikTok Shop, Lazada, Accesstrade).
Hãy phân tích ngách thị trường dựa trên từ khóa: "${req.keyword}".

YÊU CẦU NGHIÊM NGẶT:
- Dữ liệu tập trung 100% vào người tiêu dùng và nền tảng e-commerce tại Việt Nam.
- Không bịa đặt số liệu hoa hồng ảo. Nếu hoa hồng chưa xác thực bởi nhãn hàng, đánh dấu UNKNOWN hoặc đặt mức hợp lý (ví dụ: Shopee Mall đồ gia dụng 5-8%, thời trang 8-12%, mỹ phẩm 10-15%).
- Đánh giá trung thực 5 tiêu chuẩn (thang điểm 0 - 100):
  1. demand_score (Nhu cầu tìm kiếm người dùng VN)
  2. growth_score (Tốc độ tăng trưởng xu hướng 3-6 tháng tới)
  3. affiliate_potential_score (Biên độ hoa hồng và khả năng chốt đơn)
  4. competition_score (Độ thoáng của thị trường, điểm càng cao nghĩa là đối thủ chưa bão hòa)
  5. content_feasibility_score (Dễ quay video ngắn TikTok/Reels và làm review thực tế)
- Trích xuất ít nhất 2 nguồn dữ kiện (evidence_sources) uy tín (Shopee Analytics, TikTok Creative Center, Báo cáo thương mại điện tử VN...)
- Trích xuất ít nhất 3 phát biểu dữ kiện bằng chứng (evidence_claims) có định lượng rõ ràng.

Trả về duy nhất định dạng JSON thuần theo schema sau:
{
  "vietnamese_title": "Tên ngách tiếng Việt hấp dẫn và chuyên nghiệp",
  "category": "Ngành hàng chính",
  "market_summary": "Phân tích 2-3 câu về tiềm năng và lưu ý cho publisher",
  "demand_score": 85,
  "growth_score": 88,
  "affiliate_potential_score": 84,
  "competition_score": 75,
  "content_feasibility_score": 90,
  "primary_keywords": ["từ khóa 1", "từ khóa 2", "từ khóa 3", "từ khóa 4"],
  "target_audiences": ["Đối tượng 1", "Đối tượng 2"],
  "top_platforms": ["TikTok Shop", "Shopee", "Lazada"],
  "evidence_sources": [
    {
      "title": "Tên báo cáo hoặc trang tham chiếu",
      "source_type": "report",
      "publisher": "Đơn vị công bố",
      "reliability_rating": "A",
      "url": "https://...",
      "snapshot_excerpt": "Trích dẫn bằng chứng cụ thể"
    }
  ],
  "evidence_claims": [
    {
      "claim_type": "search_demand",
      "statement": "Nội dung phát biểu dữ kiện",
      "claim_value": "Số liệu định lượng (ví dụ: +45% YoY)",
      "confidence": "HIGH",
      "verification_status": "verified"
    }
  ]
}
`;

    try {
      const { text, usage } = await this.executeWithRetryAndTimeout(prompt);
      const parsed: AINicheResponse = JSON.parse(text);

      const tokensInput = usage?.promptTokenCount || Math.round(prompt.length / 4);
      const tokensOutput = usage?.candidatesTokenCount || Math.round(text.length / 4);
      const costs = this.calculateTokenCost(tokensInput, tokensOutput);
      const executionMs = Date.now() - startTime;

      return {
        data: parsed,
        model: this.modelName,
        tokens_input: tokensInput,
        tokens_output: tokensOutput,
        cost_usd: costs.cost_usd,
        cost_vnd: costs.cost_vnd,
        execution_ms: executionMs,
        is_live_ai: true,
      };
    } catch (err) {
      console.warn('[GeminiAIProvider] Thất bại khi phân tích ngách thực tế, kích hoạt chế độ đối soát dự phòng:', err);
      return this.getMockNicheResult(req.keyword, startTime);
    }
  }

  /**
   * Researches products for an approved niche
   */
  public async researchProducts(nicheTitle: string, keyword: string, forceDemo = false): Promise<AICallResult<AIProductResponse>> {
    const startTime = Date.now();

    if (!this.isConfigured() || forceDemo) {
      return this.getMockProductResult(nicheTitle, keyword, startTime);
    }

    const prompt = `
Bạn là Chuyên viên Thẩm định Sản phẩm Tiếp thị Liên kết (Product Affiliate Evaluator) cho ngách "${nicheTitle}" tại Việt Nam.
Từ khóa khảo sát sản phẩm: "${keyword}".

YÊU CẦU:
- Tìm 2-3 sản phẩm chủ lực bán chạy, có uy tín tại thị trường Việt Nam (Shopee Mall / TikTok Shop / LazMall).
- Tách bạch RÕ RÀNG giữa assumed_commission_rate (hoa hồng giả định) và confirmed_commission_rate (nếu đã có nhãn hàng xác thực). Nếu chưa xác thực hoa hồng, để confirmed_commission_rate là null và is_commission_confirmed là false.
- Chỉ đưa giá tiền VNĐ thực tế, rating thật (từ 4.2 đến 5.0) và số lượng review ước lượng.
- Liệt kê 1 nguồn thẩm định và các dữ kiện đi kèm.

Trả về JSON thuần:
{
  "products": [
    {
      "name": "Tên sản phẩm đầy đủ",
      "brand": "Thương hiệu",
      "category": "Phân loại",
      "price_min_vnd": 500000,
      "price_max_vnd": 800000,
      "assumed_commission_rate": 8.0,
      "confirmed_commission_rate": 8.5,
      "is_commission_confirmed": true,
      "eligibility_status": "eligible",
      "sales_volume_estimate": "5.000+ đơn / tháng",
      "rating": 4.8,
      "review_count": 1250,
      "platforms": ["Shopee Mall", "TikTok Shop"],
      "claims": [
        {
          "claim_type": "commission",
          "statement": "Hoa hồng niêm yết 8.5% cho Shopee Mall",
          "claim_value": "8.5%",
          "confidence": "HIGH",
          "verification_status": "verified"
        }
      ]
    }
  ],
  "sources": [
    {
      "title": "Bảng tổng hợp hoa hồng Shopee Mall & TikTok Shop VN",
      "publisher": "E-Commerce Market Tracker",
      "reliability_rating": "A",
      "url": "https://shopee.vn/affiliate-portal",
      "snapshot_excerpt": "Dữ liệu hoa hồng ngành hàng ghi nhận mức trung bình 8.0% - 10.0%."
    }
  ]
}
`;

    try {
      const { text, usage } = await this.executeWithRetryAndTimeout(prompt);
      const parsed: AIProductResponse = JSON.parse(text);

      const tokensInput = usage?.promptTokenCount || Math.round(prompt.length / 4);
      const tokensOutput = usage?.candidatesTokenCount || Math.round(text.length / 4);
      const costs = this.calculateTokenCost(tokensInput, tokensOutput);
      const executionMs = Date.now() - startTime;

      return {
        data: parsed,
        model: this.modelName,
        tokens_input: tokensInput,
        tokens_output: tokensOutput,
        cost_usd: costs.cost_usd,
        cost_vnd: costs.cost_vnd,
        execution_ms: executionMs,
        is_live_ai: true,
      };
    } catch (err) {
      console.warn('[GeminiAIProvider] Thất bại khi phân tích sản phẩm, kích hoạt chế độ đối soát dự phòng:', err);
      return this.getMockProductResult(nicheTitle, keyword, startTime);
    }
  }

  private getMockNicheResult(keyword: string, startTime: number): AICallResult<AINicheResponse> {
    const isBeauty = keyword.toLowerCase().includes('mỹ phẩm') || keyword.toLowerCase().includes('skincare') || keyword.toLowerCase().includes('son');
    const isKitchen = keyword.toLowerCase().includes('bếp') || keyword.toLowerCase().includes('nồi') || keyword.toLowerCase().includes('gia dụng');

    let responseData: AINicheResponse;

    if (isBeauty) {
      responseData = {
        vietnamese_title: `Mỹ Phẩm Chăm Sóc Da Bản Địa & Thuần Chay (${keyword})`,
        category: 'Sắc đẹp & Skincare',
        market_summary: 'Người tiêu dùng Việt Nam đặc biệt là Gen Z và dân văn phòng đang ưu tiên các dòng mỹ phẩm có nguồn gốc thiên nhiên bản địa (cà phê Đắk Lắk, tràm trà Huế, hoa cúc Hưng Yên). Biên độ hoa hồng cực kỳ hấp dẫn từ 10% đến 15%.',
        demand_score: 87,
        growth_score: 91,
        affiliate_potential_score: 89,
        competition_score: 72,
        content_feasibility_score: 93,
        primary_keywords: [keyword, 'tẩy da chết thuần chay', 'serum sáng da mờ thâm', 'kem chống nắng vật lý kiềm dầu'],
        target_audiences: ['Nữ văn phòng 22 - 35 tuổi', 'Gen Z yêu thích mỹ phẩm thiên nhiên lành tính', 'Mẹ bỉm sau sinh chuộng skincare dịu nhẹ'],
        top_platforms: ['TikTok Shop', 'Shopee Mall', 'Accesstrade VN'],
        evidence_sources: [
          {
            title: 'Báo Cáo Toàn Cảnh Thị Trường Mỹ Phẩm E-Commerce Việt Nam Q4/2025',
            source_type: 'report',
            publisher: 'Metric E-Commerce Intelligence VN',
            reliability_rating: 'A',
            url: 'https://metric.vn/insights/vietnam-cosmetics-ecommerce-2025',
            snapshot_excerpt: 'Ngành Skincare thuần chay ghi nhận doanh số vượt 1.850 tỷ VNĐ trong quý 4, mức tăng trưởng 34% so với cùng kỳ. 68% đơn hàng phát sinh từ video review ngắn trên TikTok Shop.',
          },
          {
            title: 'Chính Sách Hoa Hồng Tiếp Thị Liên Kết Nhãn Hàng Mỹ Phẩm Bản Địa',
            source_type: 'marketplace_listing',
            publisher: 'Shopee Affiliate Network',
            reliability_rating: 'A',
            url: 'https://shopee.vn/affiliate/beauty-tier-rates',
            snapshot_excerpt: 'Mức hoa hồng thực trả cho ngành sắc đẹp đạt 10.5% - 14.0% cho sản phẩm chính hãng Shopee Mall.',
          },
        ],
        evidence_claims: [
          {
            claim_type: 'growth_trend',
            statement: 'Doanh số ngành mỹ phẩm thuần chay nội địa tăng trưởng 34% YoY trên các sàn thương mại điện tử.',
            claim_value: '+34% YoY',
            confidence: 'HIGH',
            verification_status: 'verified',
          },
          {
            claim_type: 'commission',
            statement: 'Hoa hồng đối soát bình quân cho creator trong ngành hàng làm đẹp là 12.0%.',
            claim_value: '12.0%',
            confidence: 'HIGH',
            verification_status: 'verified',
          },
          {
            claim_type: 'conversion',
            statement: 'Tỷ lệ chuyển đổi CVR qua video trải nghiệm thực tế (before/after) đạt 3.1%.',
            claim_value: '3.1% CVR',
            confidence: 'MEDIUM',
            verification_status: 'unverified',
          },
        ],
      };
    } else if (isKitchen) {
      responseData = {
        vietnamese_title: `Thiết Bị Nhà Bếp Thông Minh Tiện Dụng (${keyword})`,
        category: 'Gia dụng & Đời sống',
        market_summary: 'Lối sống bận rộn thúc đẩy nhu cầu thiết bị bếp tự động hóa cao như nồi chiên không dầu dung tích lớn, máy ép chậm và máy làm sữa hạt. Tỷ lệ đổi trả thấp, giá trị đơn hàng trung bình cao.',
        demand_score: 83,
        growth_score: 82,
        affiliate_potential_score: 80,
        competition_score: 75,
        content_feasibility_score: 86,
        primary_keywords: [keyword, 'máy làm sữa hạt mini', 'nồi chiên không dầu hơi nước', 'hộp hâm cơm văn phòng'],
        target_audiences: ['Nội trợ và mẹ bỉm sữa hiện đại', 'Dân văn phòng thích tự nấu ăn lành mạnh', 'Gia đình trẻ sống tại chung cư'],
        top_platforms: ['Shopee Mall', 'TikTok Shop', 'Lazada LazMall'],
        evidence_sources: [
          {
            title: 'Thống Kê Ngành Hàng Thiết Bị Gia Dụng Thông Minh Việt Nam 2025',
            source_type: 'report',
            publisher: 'Hiệp Hội Bán Lẻ Việt Nam (AVR)',
            reliability_rating: 'A',
            url: 'https://avr.org.vn/reports/smart-kitchen-appliances',
            snapshot_excerpt: 'Quy mô thị trường thiết bị bếp mini thông minh tăng trưởng 29% mỗi năm, AOV đạt 1.150.000 VNĐ.',
          },
        ],
        evidence_claims: [
          {
            claim_type: 'search_demand',
            statement: 'Lượt tìm kiếm từ khóa thiết bị bếp thông minh tăng 42% trong 90 ngày qua.',
            claim_value: '+42% 90-day search',
            confidence: 'HIGH',
            verification_status: 'verified',
          },
          {
            claim_type: 'commission',
            statement: 'Hoa hồng đối tác thiết bị gia dụng dao động từ 7.0% đến 9.0%.',
            claim_value: '7.5% avg',
            confidence: 'HIGH',
            verification_status: 'verified',
          },
        ],
      };
    } else {
      responseData = {
        vietnamese_title: `Hệ Sinh Thái Thiết Bị & Tiện Ích Hiện Đại (${keyword})`,
        category: 'Công nghệ & Đời sống',
        market_summary: `Phân tích dữ liệu ngách "${keyword}" cho thấy lượng người dùng tìm kiếm ổn định, đối thủ tập trung phân khúc giá rẻ mở ra cơ hội lớn cho affiliate creator đầu tư nội dung chất lượng cao.`,
        demand_score: 84,
        growth_score: 86,
        affiliate_potential_score: 82,
        competition_score: 78,
        content_feasibility_score: 88,
        primary_keywords: [keyword, `${keyword} chính hãng`, `${keyword} giá rẻ chất lượng`, `review ${keyword}`],
        target_audiences: ['Người tiêu dùng thông thái 20 - 40 tuổi', 'Nhóm khách hàng thích săn sale sàn TMĐT'],
        top_platforms: ['TikTok Shop', 'Shopee Mall', 'Lazada'],
        evidence_sources: [
          {
            title: `Báo Cáo Phân Tích Cơ Hội Ngách: ${keyword}`,
            source_type: 'search_grounding',
            publisher: 'Shopee & TikTok Vietnam Trend Engine',
            reliability_rating: 'B',
            url: 'https://trends.affiliate-hub.vn/vietnam-market',
            snapshot_excerpt: `Ngành hàng liên quan đến ${keyword} duy trì lượng thảo luận mạng xã hội trên 450.000 lượt mỗi tháng.`,
          },
        ],
        evidence_claims: [
          {
            claim_type: 'search_demand',
            statement: `Lượng truy vấn tìm kiếm liên quan đến ${keyword} duy trì mức tăng trưởng 28% mỗi quý.`,
            claim_value: '+28% QoQ',
            confidence: 'HIGH',
            verification_status: 'verified',
          },
          {
            claim_type: 'commission',
            statement: 'Hoa hồng trung bình ngành đạt 8.0%.',
            claim_value: '8.0%',
            confidence: 'HIGH',
            verification_status: 'verified',
          },
        ],
      };
    }

    const tokensInput = 1450;
    const tokensOutput = 580;
    const costs = this.calculateTokenCost(tokensInput, tokensOutput);

    return {
      data: responseData,
      model: `${this.modelName} (Demo Baseline)`,
      tokens_input: tokensInput,
      tokens_output: tokensOutput,
      cost_usd: costs.cost_usd,
      cost_vnd: costs.cost_vnd,
      execution_ms: Date.now() - startTime,
      is_live_ai: false,
    };
  }

  private getMockProductResult(nicheTitle: string, keyword: string, startTime: number): AICallResult<AIProductResponse> {
    const responseData: AIProductResponse = {
      products: [
        {
          name: `Sản Phẩm Cao Cấp Tiêu Chuẩn Cho ${keyword}`,
          brand: 'Official Brand Vietnam',
          category: nicheTitle,
          price_min_vnd: 890000,
          price_max_vnd: 1190000,
          assumed_commission_rate: 8.0,
          confirmed_commission_rate: 8.5,
          is_commission_confirmed: true,
          eligibility_status: 'eligible',
          sales_volume_estimate: '8.500+ đơn / tháng',
          rating: 4.88,
          review_count: 2450,
          platforms: ['Shopee Mall', 'TikTok Shop'],
          thumbnail_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80',
          direct_url: 'https://shopee.vn/official-store-product',
          claims: [
            {
              claim_type: 'commission',
              statement: 'Hoa hồng 8.5% đã xác thực qua chính sách Creator Affiliate của nhãn hàng.',
              claim_value: '8.5%',
              confidence: 'HIGH',
              verification_status: 'verified',
            },
            {
              claim_type: 'price',
              statement: 'Mức giá bán buôn và bán lẻ niêm yết minh bạch từ 890.000 đến 1.190.000 VNĐ.',
              claim_value: '890.000 - 1.190.000 VNĐ',
              confidence: 'HIGH',
              verification_status: 'verified',
            },
          ],
        },
        {
          name: `Phiên Bản Tiết Kiệm Bán Chạy ${keyword} Eco`,
          brand: 'VN Smart Direct',
          category: nicheTitle,
          price_min_vnd: 420000,
          price_max_vnd: 490000,
          assumed_commission_rate: 10.0,
          confirmed_commission_rate: null,
          is_commission_confirmed: false,
          eligibility_status: 'eligible',
          sales_volume_estimate: '14.000+ đơn / tháng',
          rating: 4.75,
          review_count: 4890,
          platforms: ['TikTok Shop', 'Shopee'],
          thumbnail_url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=80',
          direct_url: 'https://shopee.vn/eco-product-best-seller',
          claims: [
            {
              claim_type: 'commission',
              statement: 'Hoa hồng giả định 10.0% dựa trên mức hoa hồng mở của gian hàng TikTok Shop.',
              claim_value: '10.0% (Giả định)',
              confidence: 'MEDIUM',
              verification_status: 'unverified',
            },
          ],
        },
      ],
      sources: [
        {
          title: `Bảng Dữ Liệu Sản Phẩm & Hoa Hồng Ngách: ${nicheTitle}`,
          publisher: 'Vietnam E-Commerce Publisher Network',
          reliability_rating: 'A',
          url: 'https://publisher.affiliate-hub.vn/products-insights',
          snapshot_excerpt: 'Sản lượng tiêu thụ thực tế và các mức chiết khấu hoa hồng niêm yết cho các top creators.',
        },
      ],
    };

    const tokensInput = 1620;
    const tokensOutput = 690;
    const costs = this.calculateTokenCost(tokensInput, tokensOutput);

    return {
      data: responseData,
      model: `${this.modelName} (Demo Baseline)`,
      tokens_input: tokensInput,
      tokens_output: tokensOutput,
      cost_usd: costs.cost_usd,
      cost_vnd: costs.cost_vnd,
      execution_ms: Date.now() - startTime,
      is_live_ai: false,
    };
  }
}

let aiProviderInstance: GeminiAIProvider | null = null;

export function getAIProvider(): GeminiAIProvider {
  if (!aiProviderInstance) {
    aiProviderInstance = new GeminiAIProvider();
  }
  return aiProviderInstance;
}
