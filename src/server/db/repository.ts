import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  Niche,
  Product,
  EvidenceSource,
  EvidenceClaim,
  ResearchRun,
  ApprovalEvent,
  ContentJob,
  IntegrationConfig,
  CostEvent,
  AuditLog,
  TrendSource,
  TrendRecord,
  TrendTopic,
  TrendCollectorRun,
  TrendAlert,
} from '../../types/index.js';

interface DatabaseSchema {
  niches: Niche[];
  products: Product[];
  evidence_sources: EvidenceSource[];
  evidence_claims: EvidenceClaim[];
  research_runs: ResearchRun[];
  approval_events: ApprovalEvent[];
  content_jobs: ContentJob[];
  integration_configs: IntegrationConfig[];
  cost_events: CostEvent[];
  audit_logs: AuditLog[];
  trend_sources: TrendSource[];
  trends: TrendRecord[];
  trend_topics: TrendTopic[];
  trend_collector_runs: TrendCollectorRun[];
  trend_alerts: TrendAlert[];
  meta: {
    version: number;
    last_updated: string;
  };
}

export class DatabaseRepository {
  private filePath: string;
  private data: DatabaseSchema;

  constructor(customPath?: string) {
    if (customPath) {
      this.filePath = customPath;
    } else {
      const dataDir = path.resolve(process.cwd(), 'data');
      this.filePath = path.join(dataDir, 'affiliate_hub.json');
    }
    this.data = this.loadFromDisk();
  }

  private getDefaultDemoData(): DatabaseSchema {
    const now = new Date().toISOString();

    const sources: EvidenceSource[] = [
      {
        id: 'src-01-shopee-vietnam',
        title: 'Báo cáo Xu hướng Tiêu dùng Nội thất Công thái học Shopee VN 2025-2026',
        source_type: 'report',
        url: 'https://shopee.vn/trends/home-office-ergonomic-2026',
        publisher: 'Shopee Brand Analytics & E-commerce Hub',
        reliability_rating: 'A',
        snapshot_excerpt: 'Ngành hàng bàn ghế công thái học ghi nhận tăng trưởng GMV 48% YoY; lượt tìm kiếm từ khóa "ghế công thái học dưới 5 triệu" tăng 112%. Tỷ lệ hoa hồng trung bình của Shopee Mall duy trì ở mức 8.5% - 12%.',
        created_at: now,
      },
      {
        id: 'src-02-tiktok-creative',
        title: 'TikTok Shop Creative Center - Top Trending Home Living Vietnam',
        source_type: 'marketplace_listing',
        url: 'https://ads.tiktok.com/business/creativecenter/inspiration/popular/pc/vi',
        publisher: 'TikTok Shop Partner Insights',
        reliability_rating: 'A',
        snapshot_excerpt: 'Hashtag #goclamviec và #setupdecor đạt hơn 2.4 tỷ lượt xem. Các video review bàn nâng hạ và ghế lưới Sihoo có tỷ lệ chuyển đổi (CVR) qua Affiliate Showcase đạt 2.8% - 3.4%.',
        created_at: now,
      },
      {
        id: 'src-03-accesstrade-cosmetics',
        title: 'Accesstrade Vietnam Top Publisher Campaign: Mỹ Phẩm Thuần Chay Cocoon',
        source_type: 'marketplace_listing',
        url: 'https://pub.accesstrade.vn/campaigns/cocoon-vietnam',
        publisher: 'Accesstrade Vietnam',
        reliability_rating: 'B',
        snapshot_excerpt: 'Chiến dịch Cocoon Vietnam ghi nhận hoa hồng publisher xác nhận 11% - 15% cho khách hàng mới, tỷ lệ duyệt đơn (approval rate) 94.2%.',
        created_at: now,
      },
      {
        id: 'src-04-lazada-airfryer',
        title: 'Thống kê Ngành Hàng Thiết Bị Bếp Thông Minh & Nồi Chiên Không Dầu Lazada',
        source_type: 'marketplace_listing',
        url: 'https://lazada.vn/seller-center/market-insights/kitchen-appliances',
        publisher: 'Lazada LazMall Category Management',
        reliability_rating: 'B',
        snapshot_excerpt: 'Nồi chiên không dầu dung tích lớn và máy làm sữa hạt mini có nhu cầu ổn định, giá trị đơn hàng trung bình (AOV) 1.250.000 VNĐ, hoa hồng affiliate 7.0%.',
        created_at: now,
      },
    ];

    const niches: Niche[] = [
      {
        id: 'niche-01-ergonomic',
        name: 'home_office_ergonomic',
        vietnamese_title: 'Nội Thất & Thiết Bị Công Thái Học Home Office',
        category: 'Nội thất & Làm việc',
        market: 'VN',
        status: 'approved',
        opportunity_score: 87.5,
        confidence_score: 91.0,
        demand_score: 88,
        growth_score: 92,
        affiliate_potential_score: 86,
        competition_score: 80,
        content_feasibility_score: 90,
        primary_keywords: ['ghế công thái học', 'bàn nâng hạ thông minh', 'tay đỡ màn hình arm', 'kê chân công thái học'],
        target_audiences: ['Lập trình viên / Dân IT', 'Kế toán & Dân văn phòng ngồi >8h/ngày', 'Freelancer & Content Creator'],
        top_platforms: ['TikTok Shop', 'Shopee', 'Lazada'],
        notes: 'Nhu cầu làm việc linh hoạt và bảo vệ sức khỏe cột sống tăng cao sau làn sóng WFH. AOV cao (2.000.000 - 5.000.000 VNĐ), biên độ hoa hồng 8% - 12% mang lại thu nhập affiliate tuyệt vời trên mỗi chuyển đổi.',
        is_demo: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'niche-02-vegan-beauty',
        name: 'vegan_skincare_vietnam',
        vietnamese_title: 'Mỹ Phẩm Thuần Chay & Chăm Sóc Da Bản Địa',
        category: 'Sắc đẹp & Skincare',
        market: 'VN',
        status: 'discovered',
        opportunity_score: 82.0,
        confidence_score: 86.5,
        demand_score: 85,
        growth_score: 88,
        affiliate_potential_score: 84,
        competition_score: 70,
        content_feasibility_score: 85,
        primary_keywords: ['mỹ phẩm thuần chay cocoon', 'tẩy da chết cà phê đắk lắk', 'toner hoa cúc việt nam', 'kem chống nắng thuần chay'],
        target_audiences: ['Gen Z & Millennials quan tâm lối sống xanh', 'Dân văn phòng da nhạy cảm', 'Người tiêu dùng chuộng nông sản Việt'],
        top_platforms: ['TikTok Shop', 'Shopee', 'Accesstrade'],
        notes: 'Thương hiệu bản địa Việt Nam (như Cocoon, Cỏ Mềm) nhận được sự ủng hộ mạnh mẽ. Tỷ lệ mua lại (repurchase rate) cao, hoa hồng lên đến 12-15%.',
        is_demo: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'niche-03-smart-kitchen',
        name: 'smart_compact_kitchen',
        vietnamese_title: 'Thiết Bị Nhà Bếp Thông Minh Tiện Gọn',
        category: 'Gia dụng & Đời sống',
        market: 'VN',
        status: 'discovered',
        opportunity_score: 79.0,
        confidence_score: 83.0,
        demand_score: 82,
        growth_score: 80,
        affiliate_potential_score: 78,
        competition_score: 74,
        content_feasibility_score: 82,
        primary_keywords: ['máy làm sữa hạt mini', 'nồi cơm điện tử cao tần', 'máy ép chậm mini cầm tay', 'hộp hâm cơm văn phòng'],
        target_audiences: ['Mẹ bỉm sữa hiện đại', 'Người độc thân sống căn hộ mini', 'Dân văn phòng thích mang cơm trưa'],
        top_platforms: ['Shopee', 'TikTok Shop', 'Lazada'],
        notes: 'Thiết bị mini tiện gọn phù hợp lối sống thành thị. Dễ dàng sáng tạo nội dung dạng recipe / meal prep ngắn 30-45 giây.',
        is_demo: 1,
        created_at: now,
        updated_at: now,
      },
    ];

    const products: Product[] = [
      {
        id: 'prod-01-sihoo-m57',
        niche_id: 'niche-01-ergonomic',
        name: 'Ghế Công Thái Học Sihoo M57 Chống Đau Lưng Lưới Vân Rồng',
        brand: 'Sihoo Official',
        category: 'Nội thất văn phòng',
        thumbnail_url: 'https://images.unsplash.com/photo-1580481077195-c3a821a58875?w=500&auto=format&fit=crop&q=80',
        direct_url: 'https://shopee.vn/sihoo-m57-ergonomic-chair',
        status: 'approved',
        price_min_vnd: 3890000,
        price_max_vnd: 4250000,
        assumed_commission_rate: 8.0,
        confirmed_commission_rate: 8.5,
        is_commission_confirmed: true,
        eligibility_status: 'eligible',
        sales_volume_estimate: '12.400+ đơn / quý',
        rating: 4.85,
        review_count: 3420,
        platforms: ['Shopee Mall', 'TikTok Shop'],
        opportunity_score: 89.0,
        confidence_score: 93.0,
        is_demo: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'prod-02-desk-lift-2motor',
        niche_id: 'niche-01-ergonomic',
        name: 'Khung Bàn Nâng Hạ Tự Động 2 Động Cơ Thông Minh E-Desk Pro',
        brand: 'E-Desk Studio',
        category: 'Bàn làm việc thông minh',
        thumbnail_url: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=500&auto=format&fit=crop&q=80',
        direct_url: 'https://shopee.vn/edesk-standing-desk-dual-motor',
        status: 'verified',
        price_min_vnd: 5490000,
        price_max_vnd: 6800000,
        assumed_commission_rate: 9.0,
        confirmed_commission_rate: 10.0,
        is_commission_confirmed: true,
        eligibility_status: 'eligible',
        sales_volume_estimate: '3.800+ đơn / quý',
        rating: 4.9,
        review_count: 890,
        platforms: ['Shopee Mall', 'Lazada LazMall'],
        opportunity_score: 86.5,
        confidence_score: 90.0,
        is_demo: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'prod-03-cocoon-coffee-scrub',
        niche_id: 'niche-02-vegan-beauty',
        name: 'Tẩy Tế Bào Chết Cơ Thể Cà Phê Đắk Lắk Cocoon 200ml',
        brand: 'Cocoon Original Vietnam',
        category: 'Chăm sóc cơ thể',
        thumbnail_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&auto=format&fit=crop&q=80',
        direct_url: 'https://shopee.vn/cocoon-tay-da-chet-dak-lak',
        status: 'approved',
        price_min_vnd: 115000,
        price_max_vnd: 135000,
        assumed_commission_rate: 10.0,
        confirmed_commission_rate: 12.0,
        is_commission_confirmed: true,
        eligibility_status: 'eligible',
        sales_volume_estimate: '85.000+ đơn / tháng',
        rating: 4.95,
        review_count: 24500,
        platforms: ['Shopee Mall', 'TikTok Shop', 'Lazada'],
        opportunity_score: 88.0,
        confidence_score: 94.0,
        is_demo: 1,
        created_at: now,
        updated_at: now,
      },
    ];

    const claims: EvidenceClaim[] = [
      {
        id: 'claim-01',
        source_id: 'src-01-shopee-vietnam',
        entity_type: 'product',
        entity_id: 'prod-01-sihoo-m57',
        claim_type: 'commission',
        statement: 'Hoa hồng Affiliate thực nhận cho gian hàng Sihoo Official tại Shopee Mall là 8.5% cho đơn hàng phát sinh từ Creator Showcase.',
        claim_value: '8.5%',
        confidence: 'HIGH',
        verification_status: 'verified',
        verified_by: 'Shopee Affiliate Portal Match',
        verified_at: now,
        created_at: now,
      },
      {
        id: 'claim-02',
        source_id: 'src-01-shopee-vietnam',
        entity_type: 'product',
        entity_id: 'prod-01-sihoo-m57',
        claim_type: 'price',
        statement: 'Mức giá niêm yết trung bình dao động từ 3.890.000 VNĐ đến 4.250.000 VNĐ tùy phiên bản có hoặc không có gác chân.',
        claim_value: '3.890.000 - 4.250.000 VNĐ',
        confidence: 'HIGH',
        verification_status: 'verified',
        verified_by: 'Hệ thống đối soát Shopee Mall',
        verified_at: now,
        created_at: now,
      },
      {
        id: 'claim-03',
        source_id: 'src-02-tiktok-creative',
        entity_type: 'niche',
        entity_id: 'niche-01-ergonomic',
        claim_type: 'growth_trend',
        statement: 'Hashtags #goclamviec và #setupdecor ghi nhận hơn 2.4 tỷ lượt xem với tốc độ tăng trưởng 38% hàng quý.',
        claim_value: '+38% QoQ, 2.4B views',
        confidence: 'HIGH',
        verification_status: 'verified',
        verified_by: 'TikTok Creative Center Analytics',
        verified_at: now,
        created_at: now,
      },
      {
        id: 'claim-04',
        source_id: 'src-03-accesstrade-cosmetics',
        entity_type: 'product',
        entity_id: 'prod-03-cocoon-coffee-scrub',
        claim_type: 'commission',
        statement: 'Cocoon áp dụng hoa hồng 12% cho publisher tạo chuyển đổi đơn hàng mỹ phẩm thuần chay trên nền tảng Accesstrade.',
        claim_value: '12.0%',
        confidence: 'HIGH',
        verification_status: 'verified',
        verified_by: 'Accesstrade Partner Feed',
        verified_at: now,
        created_at: now,
      },
    ];

    const approvalEvents: ApprovalEvent[] = [
      {
        id: 'appr-01',
        entity_type: 'niche',
        entity_id: 'niche-01-ergonomic',
        action: 'approved',
        reviewer: 'Solo Business Owner (Admin)',
        comment: 'Ngách có nhu cầu tìm kiếm cao, biên độ giá tốt và hoa hồng xác thực trên 8%. Đã cho phép chuyển sang giai đoạn tìm kiếm sản phẩm chủ lực.',
        previous_status: 'discovered',
        next_status: 'approved',
        created_at: now,
      },
      {
        id: 'appr-02',
        entity_type: 'product',
        entity_id: 'prod-01-sihoo-m57',
        action: 'approved',
        reviewer: 'Solo Business Owner (Admin)',
        comment: 'Sản phẩm có hơn 3.400 đánh giá 4.85 sao, nhãn hàng uy tín, hoa hồng 8.5% đã đối soát với Shopee Mall. Sẵn sàng tạo kịch bản bàn giao nội dung.',
        previous_status: 'verified',
        next_status: 'approved',
        created_at: now,
      },
    ];

    const contentJobs: ContentJob[] = [
      {
        id: 'cjob-01-sihoo-demo',
        product_id: 'prod-01-sihoo-m57',
        niche_id: 'niche-01-ergonomic',
        title: 'Video TikTok 45s: 3 Sai Lầm Tư Thế Ngồi Làm Việc Khiến Đau Lưng & Trải Nghiệm Sihoo M57',
        status: 'ready_for_handoff',
        approved_claims: [
          'Hoa hồng 8.5% xác thực Shopee Mall',
          'Chất liệu lưới vân rồng chống bí bách mùa hè',
          'Độ ngả lưng 126 độ khóa 3 vị trí',
        ],
        evidence_refs: ['src-01-shopee-vietnam', 'src-02-tiktok-creative'],
        target_platform: 'tiktok',
        audience: 'Dân IT, kế toán, văn phòng ngồi máy tính trên 8 tiếng mỗi ngày',
        content_brief: 'Mở đầu bằng hook trực diện "Bạn có đang vừa làm việc vừa phải dùng tay đấm lưng?". Minh họa sự khác biệt giữa ghế thường và ghế Sihoo M57 có kê tay 3D và đỡ thắt lưng điều chỉnh. Kêu gọi hành động bấm vào link gắn trên video TikTok Shop.',
        budget_limit_vnd: 800000,
        approval_state: 'handover_ready',
        created_at: now,
        updated_at: now,
      },
    ];

    const integrationConfigs: IntegrationConfig[] = [
      {
        id: 'integ-gemini',
        service_name: 'gemini_api',
        display_name: 'Google Gemini 3.8 Flash (Server Adapter)',
        category: 'ai',
        status: process.env.GEMINI_API_KEY ? 'connected' : 'integration_required',
        configured: Boolean(process.env.GEMINI_API_KEY),
        endpoint_url: 'https://generativelanguage.googleapis.com',
        last_health_check: now,
        health_message: process.env.GEMINI_API_KEY
          ? 'Đã kết nối thành công với Google Gemini 3.8 Flash SDK'
          : 'Chưa cấu hình GEMINI_API_KEY trong môi trường server. Hệ thống đang chạy chế độ demo kiểm định chuẩn hóa.',
        requires_credentials: ['GEMINI_API_KEY'],
      },
      {
        id: 'integ-shopee',
        service_name: 'shopee_open_api',
        display_name: 'Shopee Open API & Affiliate Publisher',
        category: 'marketplace',
        status: 'integration_required',
        configured: false,
        endpoint_url: 'https://partner.shopeemobile.com/api/v2',
        last_health_check: now,
        health_message: 'Yêu cầu thông tin xác thực đối tác Publisher (App ID & Secret) để đối soát hoa hồng thời gian thực.',
        requires_credentials: ['SHOPEE_PARTNER_ID', 'SHOPEE_PARTNER_KEY'],
      },
      {
        id: 'integ-tiktok-shop',
        service_name: 'tiktok_shop_partner',
        display_name: 'TikTok Shop Partner API',
        category: 'marketplace',
        status: 'integration_required',
        configured: false,
        endpoint_url: 'https://open-api.tiktokglobalshop.com',
        last_health_check: now,
        health_message: 'Yêu cầu TikTok Shop Open API App Key để đồng bộ sản phẩm từ Showcase Creator.',
        requires_credentials: ['TIKTOK_SHOP_APP_KEY', 'TIKTOK_SHOP_APP_SECRET'],
      },
      {
        id: 'integ-nexus-hub',
        service_name: 'nexus_capability_hub',
        display_name: 'Nexus Capability Hub (Phase 2)',
        category: 'marketing',
        status: 'integration_required',
        configured: false,
        endpoint_url: 'https://api.nexus-hub.internal/v1',
        last_health_check: now,
        health_message: 'Dịch vụ Phase 2: Chưa kết nối. Hệ thống không giả mạo trạng thái cho tới khi cấu hình webhook thật.',
        requires_credentials: ['NEXUS_API_KEY', 'NEXUS_ENDPOINT'],
      },
      {
        id: 'integ-content-app',
        service_name: 'content_production_app',
        display_name: 'Content Production Application (Phase 2)',
        category: 'production',
        status: 'integration_required',
        configured: false,
        endpoint_url: 'https://content-production.internal/api/v1/handoff',
        last_health_check: now,
        health_message: 'Hợp đồng bàn giao /api/v1/content-jobs đã sẵn sàng để tiếp nhận từ ứng dụng sản xuất.',
        requires_credentials: ['CONTENT_APP_SECRET'],
      },
    ];

    const runs: ResearchRun[] = [
      {
        id: 'run-init-demo-01',
        run_type: 'niche_discovery',
        query_keyword: 'bàn ghế công thái học',
        status: 'completed',
        progress_percent: 100,
        status_log: [
          `[${now}] Khởi tạo tác vụ nghiên cứu ngách: bàn ghế công thái học`,
          `[${now}] Thu thập dữ liệu từ Shopee Analytics & TikTok Creative Center`,
          `[${now}] Gemini 3.8 Flash trích xuất 5 tiêu chí cơ hội thị trường`,
          `[${now}] Hoàn tất tính điểm cơ hội (87.5/100) và độ tin cậy bằng chứng (91.0%)`,
        ],
        model_used: 'gemini-3.8-flash',
        tokens_input: 1840,
        tokens_output: 620,
        estimated_cost_usd: 0.00043,
        execution_ms: 3120,
        result_entity_id: 'niche-01-ergonomic',
        created_at: now,
        updated_at: now,
      },
    ];

    const costEvents: CostEvent[] = [
      {
        id: 'cost-01',
        category: 'ai_tokens',
        description: 'Tác vụ Gemini 3.8 Flash: Khảo sát ngách "bàn ghế công thái học"',
        run_id: 'run-init-demo-01',
        tokens_input: 1840,
        tokens_output: 620,
        cost_usd: 0.00043,
        cost_vnd: 11,
        created_at: now,
      },
    ];

    const auditLogs: AuditLog[] = [
      {
        id: 'audit-01',
        action: 'system_initialized',
        entity_type: 'system',
        entity_id: 'root',
        details: 'Khởi tạo thành công cơ sở dữ liệu Affiliate Intelligence Hub Phase 1 & 1.2',
        user_agent: 'Server Lifecycle',
        created_at: now,
      },
    ];

    const trendSources: TrendSource[] = [
      {
        id: 'src-google-trends-vn',
        name: 'Google Trends Vietnam (Real RSS Feed)',
        platform: 'google_trends',
        market: 'VN',
        feed_url: 'https://trends.google.com/trending/rss?geo=VN',
        enabled: true,
        category: 'Tiêu Dùng & Đời Sống',
        schedule_interval: '1h',
        reliability_rating: 'A',
        records_collected: 15,
        daily_budget_usd: 0.0,
        adapter_type: 'google_trends_rss',
        last_collected_at: now,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'src-shopee-trends-vn',
        name: 'Shopee Vietnam Top Retail & E-Commerce Trends',
        platform: 'shopee_trends',
        market: 'VN',
        feed_url: 'https://shopee.vn/api/v4/recommend/top_products',
        enabled: true,
        category: 'Thương Mại Điện Tử & Gia Dụng',
        schedule_interval: '6h',
        reliability_rating: 'A',
        records_collected: 12,
        daily_budget_usd: 0.0,
        adapter_type: 'ecommerce_feed',
        last_collected_at: now,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'src-tiktok-creative-vn',
        name: 'TikTok Shop Creative Center Vietnam',
        platform: 'tiktok_creative',
        market: 'VN',
        feed_url: 'https://ads.tiktok.com/business/creativecenter/inspiration/popular/pc/vi',
        enabled: true,
        category: 'Sáng Tạo Video Ngắn & Viral',
        schedule_interval: '6h',
        reliability_rating: 'B',
        records_collected: 9,
        daily_budget_usd: 0.0,
        adapter_type: 'creative_insights',
        last_collected_at: now,
        created_at: now,
        updated_at: now,
      },
    ];

    const trends: TrendRecord[] = [
      {
        id: 'trend-01-ergonomic-desk',
        source_id: 'src-google-trends-vn',
        canonical_hash: 'hash-ergonomic-desk-vn-2026',
        platform: 'google_trends',
        market: 'VN',
        title: 'Bàn nâng hạ thông minh 2 động cơ chống gù lưng làm việc',
        url: 'https://trends.google.com/trends/explore?geo=VN&q=ban+nang+ha',
        snippet: 'Lượt tìm kiếm từ khóa bàn nâng hạ công thái học tăng 48% trong 14 ngày qua tại khu vực Hà Nội và TP.HCM.',
        thumbnail_url: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=500&auto=format&fit=crop&q=80',
        category: 'Nội thất & Làm việc',
        raw_metrics: {
          traffic: '100K+',
          rank: 1,
          search_volume: 120000,
          growth_rate: '+48%',
        },
        normalized_popularity: 92.5,
        velocity_score: 88.0,
        engagement_score: 86.0,
        content_potential_score: 94.0,
        affiliate_opportunity_score: 91.5,
        evidence_confidence: 90.0,
        filter_layer_passed: 3,
        potential_categories: ['Bàn nâng hạ tự động', 'Ghế công thái học', 'Tay đỡ màn hình'],
        recommended_action: 'Khởi tạo khảo sát sản phẩm ngay; nhu cầu cao, AOV > 4.5M VNĐ, hoa hồng xác thực 8.5% - 10%.',
        status: 'shortlisted',
        is_demo: 1,
        collected_at: now,
        updated_at: now,
      },
      {
        id: 'trend-02-vegan-centella',
        source_id: 'src-tiktok-creative-vn',
        canonical_hash: 'hash-vegan-centella-vn-2026',
        platform: 'tiktok_creative',
        market: 'VN',
        title: 'Kem chống nắng rau má thuần chay kiềm dầu mùa hè',
        url: 'https://ads.tiktok.com/business/creativecenter/inspiration/popular/pc/vi/centella-suncream',
        snippet: 'Hashtag #kemchongnangthuan chay đạt hơn 68 triệu lượt xem trên TikTok Shop VN với CVR liên kết đạt 3.4%.',
        thumbnail_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&auto=format&fit=crop&q=80',
        category: 'Sắc đẹp & Skincare',
        raw_metrics: {
          traffic: '2.4M views',
          rank: 2,
          shares: 14500,
          growth_rate: '+62%',
        },
        normalized_popularity: 88.0,
        velocity_score: 82.0,
        engagement_score: 91.0,
        content_potential_score: 92.0,
        affiliate_opportunity_score: 87.0,
        evidence_confidence: 86.0,
        filter_layer_passed: 2,
        potential_categories: ['Kem chống nắng vật lý', 'Tẩy trang dịu nhẹ', 'Serum phục hồi da'],
        recommended_action: 'Mùa hè đang đến gần, video review trước/sau có khả năng chuyển đổi đơn hàng rất cao.',
        status: 'new',
        is_demo: 1,
        collected_at: now,
        updated_at: now,
      },
      {
        id: 'trend-03-nut-milk-mini',
        source_id: 'src-shopee-trends-vn',
        canonical_hash: 'hash-nut-milk-mini-vn-2026',
        platform: 'shopee_trends',
        market: 'VN',
        title: 'Máy làm sữa hạt mini tự rửa chống trào cho dân văn phòng',
        url: 'https://shopee.vn/top-products/smart-kitchen-mini',
        snippet: 'Sản phẩm máy làm sữa hạt mini dung tích 600-800ml lọt top 3 ngành hàng đồ gia dụng bán chạy nhất Shopee Mall.',
        thumbnail_url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=80',
        category: 'Gia dụng & Đời sống',
        raw_metrics: {
          traffic: '45K+ orders',
          rank: 3,
          growth_rate: '+35%',
        },
        normalized_popularity: 85.0,
        velocity_score: 79.0,
        engagement_score: 84.0,
        content_potential_score: 88.0,
        affiliate_opportunity_score: 84.5,
        evidence_confidence: 88.0,
        filter_layer_passed: 3,
        potential_categories: ['Máy làm sữa hạt mini', 'Bình giữ nhiệt mini', 'Hộp cơm hâm nóng'],
        recommended_action: 'AOV 850.000 VNĐ, hoa hồng 8.0% đối soát Shopee Mall, thích hợp làm video dạng công thức buổi sáng.',
        status: 'new',
        is_demo: 1,
        collected_at: now,
        updated_at: now,
      },
    ];

    const trendTopics: TrendTopic[] = [
      {
        id: 'topic-01-home-office',
        title: 'Setup Góc Làm Việc & Công Thái Học Home Office',
        summary: 'Làn sóng nâng cấp không gian làm việc với bàn nâng hạ, ghế lưới thoáng khí và phụ kiện bảo vệ cột sống của dân văn phòng và IT.',
        category: 'Nội thất & Làm việc',
        trend_ids: ['trend-01-ergonomic-desk'],
        heat_score: 90.5,
        velocity: 86.0,
        first_seen: now,
        last_updated: now,
      },
      {
        id: 'topic-02-healthy-lifestyle',
        title: 'Lối Sống Xanh, Ăn Lành & Skincare Bản Địa',
        summary: 'Nhu cầu tiêu dùng mỹ phẩm thuần chay Việt Nam kết hợp thiết bị tự chế biến đồ uống dinh dưỡng tại chỗ.',
        category: 'Sức khỏe & Sắc đẹp',
        trend_ids: ['trend-02-vegan-centella', 'trend-03-nut-milk-mini'],
        heat_score: 86.0,
        velocity: 81.0,
        first_seen: now,
        last_updated: now,
      },
    ];

    const collectorRuns: TrendCollectorRun[] = [
      {
        id: 'run-col-01',
        source_id: 'src-google-trends-vn',
        source_name: 'Google Trends Vietnam (Real RSS Feed)',
        status: 'completed',
        items_found: 20,
        items_deduped: 5,
        items_passed_filter: 12,
        duration_ms: 1240,
        created_at: now,
      },
    ];

    const trendAlerts: TrendAlert[] = [
      {
        id: 'alert-01',
        title: 'Cơ hội Affiliate Đột Phá (AOS >= 85)',
        condition_type: 'opportunity_gt',
        threshold: 85,
        channel: 'in_app',
        enabled: true,
        last_triggered_at: now,
        created_at: now,
      },
      {
        id: 'alert-02',
        title: 'Xu hướng tăng tốc nhanh (Velocity >= 80)',
        condition_type: 'velocity_gt',
        threshold: 80,
        channel: 'in_app',
        enabled: true,
        last_triggered_at: now,
        created_at: now,
      },
    ];

    return {
      niches,
      products,
      evidence_sources: sources,
      evidence_claims: claims,
      research_runs: runs,
      approval_events: approvalEvents,
      content_jobs: contentJobs,
      integration_configs: integrationConfigs,
      cost_events: costEvents,
      audit_logs: auditLogs,
      trend_sources: trendSources,
      trends,
      trend_topics: trendTopics,
      trend_collector_runs: collectorRuns,
      trend_alerts: trendAlerts,
      meta: {
        version: 2,
        last_updated: now,
      },
    };
  }

  private loadFromDisk(): DatabaseSchema {
    const defaultData = this.getDefaultDemoData();
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.niches && parsed.meta) {
          // Safe migration / backfill for Phase 1.2
          if (!parsed.trend_sources) parsed.trend_sources = defaultData.trend_sources;
          if (!parsed.trends) parsed.trends = defaultData.trends;
          if (!parsed.trend_topics) parsed.trend_topics = defaultData.trend_topics;
          if (!parsed.trend_collector_runs) parsed.trend_collector_runs = defaultData.trend_collector_runs;
          if (!parsed.trend_alerts) parsed.trend_alerts = defaultData.trend_alerts;
          return parsed;
        }
      }
    } catch (err) {
      console.warn('[Repository] Lỗi đọc file data từ đĩa, khởi tạo dữ liệu mặc định:', err);
    }

    this.saveToDisk(defaultData);
    return defaultData;
  }

  public saveToDisk(dataToSave?: DatabaseSchema): void {
    const data = dataToSave || this.data;
    data.meta.last_updated = new Date().toISOString();

    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Atomic write via temp file
    const tempPath = `${this.filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, this.filePath);
  }

  public resetToDefaultDemo(): void {
    this.data = this.getDefaultDemoData();
    this.saveToDisk();
    this.addAuditLog('database_reset', 'system', 'root', 'Đặt lại toàn bộ dữ liệu mẫu chuẩn hóa');
  }

  // --- NICHES ---
  public listNiches(includeDemo = true): Niche[] {
    if (includeDemo) {
      return [...this.data.niches];
    }
    return this.data.niches.filter((n) => n.is_demo === 0);
  }

  public getNicheById(id: string): Niche | undefined {
    return this.data.niches.find((n) => n.id === id);
  }

  public createNiche(niche: Omit<Niche, 'id' | 'created_at' | 'updated_at'> & { id?: string }): Niche {
    const now = new Date().toISOString();
    const newNiche: Niche = {
      ...niche,
      id: niche.id || crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    this.data.niches.unshift(newNiche);
    this.saveToDisk();
    this.addAuditLog('create_niche', 'niche', newNiche.id, `Tạo ngách mới: ${newNiche.vietnamese_title}`);
    return newNiche;
  }

  public updateNiche(id: string, updates: Partial<Niche>): Niche | null {
    const index = this.data.niches.findIndex((n) => n.id === id);
    if (index === -1) return null;
    const existing = this.data.niches[index];
    const updated: Niche = {
      ...existing,
      ...updates,
      id: existing.id,
      updated_at: new Date().toISOString(),
    };
    this.data.niches[index] = updated;
    this.saveToDisk();
    return updated;
  }

  // --- PRODUCTS ---
  public listProducts(nicheId?: string, includeDemo = true): Product[] {
    let list = this.data.products;
    if (!includeDemo) {
      list = list.filter((p) => p.is_demo === 0);
    }
    if (nicheId) {
      list = list.filter((p) => p.niche_id === nicheId);
    }
    return [...list];
  }

  public getProductById(id: string): Product | undefined {
    return this.data.products.find((p) => p.id === id);
  }

  public createProduct(prod: Omit<Product, 'id' | 'created_at' | 'updated_at'> & { id?: string }): Product {
    const now = new Date().toISOString();
    const newProd: Product = {
      ...prod,
      id: prod.id || crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    this.data.products.unshift(newProd);
    this.saveToDisk();
    this.addAuditLog('create_product', 'product', newProd.id, `Tạo sản phẩm: ${newProd.name}`);
    return newProd;
  }

  public updateProduct(id: string, updates: Partial<Product>): Product | null {
    const index = this.data.products.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const existing = this.data.products[index];
    const updated: Product = {
      ...existing,
      ...updates,
      id: existing.id,
      updated_at: new Date().toISOString(),
    };
    this.data.products[index] = updated;
    this.saveToDisk();
    return updated;
  }

  // --- EVIDENCE SOURCES ---
  public listEvidenceSources(): EvidenceSource[] {
    return [...this.data.evidence_sources];
  }

  public getEvidenceSourceById(id: string): EvidenceSource | undefined {
    return this.data.evidence_sources.find((s) => s.id === id);
  }

  public createEvidenceSource(source: Omit<EvidenceSource, 'id' | 'created_at'> & { id?: string }): EvidenceSource {
    const now = new Date().toISOString();
    const newSource: EvidenceSource = {
      ...source,
      id: source.id || crypto.randomUUID(),
      created_at: now,
    };
    this.data.evidence_sources.unshift(newSource);
    this.saveToDisk();
    return newSource;
  }

  // --- EVIDENCE CLAIMS ---
  public listEvidenceClaims(entityId?: string): EvidenceClaim[] {
    if (entityId) {
      return this.data.evidence_claims.filter((c) => c.entity_id === entityId);
    }
    return [...this.data.evidence_claims];
  }

  public getEvidenceClaimById(id: string): EvidenceClaim | undefined {
    return this.data.evidence_claims.find((c) => c.id === id);
  }

  public createEvidenceClaim(claim: Omit<EvidenceClaim, 'id' | 'created_at'> & { id?: string }): EvidenceClaim {
    const now = new Date().toISOString();
    const newClaim: EvidenceClaim = {
      ...claim,
      id: claim.id || crypto.randomUUID(),
      created_at: now,
    };
    this.data.evidence_claims.unshift(newClaim);
    this.saveToDisk();
    return newClaim;
  }

  public verifyEvidenceClaim(id: string, status: 'verified' | 'refuted', verifiedBy = 'Chuyên viên đối soát'): EvidenceClaim | null {
    const index = this.data.evidence_claims.findIndex((c) => c.id === id);
    if (index === -1) return null;
    const claim = this.data.evidence_claims[index];
    claim.verification_status = status;
    claim.verified_by = verifiedBy;
    claim.verified_at = new Date().toISOString();
    this.saveToDisk();
    this.addAuditLog('verify_claim', 'claim', id, `Chuyển trạng thái xác thực sang: ${status}`);
    return claim;
  }

  // --- RESEARCH RUNS ---
  public listResearchRuns(): ResearchRun[] {
    return [...this.data.research_runs];
  }

  public getResearchRunById(id: string): ResearchRun | undefined {
    return this.data.research_runs.find((r) => r.id === id);
  }

  public createResearchRun(run: Omit<ResearchRun, 'id' | 'created_at' | 'updated_at'> & { id?: string }): ResearchRun {
    const now = new Date().toISOString();
    const newRun: ResearchRun = {
      ...run,
      id: run.id || crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    this.data.research_runs.unshift(newRun);
    this.saveToDisk();
    return newRun;
  }

  public updateResearchRun(id: string, updates: Partial<ResearchRun>): ResearchRun | null {
    const index = this.data.research_runs.findIndex((r) => r.id === id);
    if (index === -1) return null;
    const existing = this.data.research_runs[index];
    const updated: ResearchRun = {
      ...existing,
      ...updates,
      id: existing.id,
      updated_at: new Date().toISOString(),
    };
    this.data.research_runs[index] = updated;
    this.saveToDisk();
    return updated;
  }

  // --- APPROVAL EVENTS ---
  public listApprovalEvents(entityId?: string): ApprovalEvent[] {
    if (entityId) {
      return this.data.approval_events.filter((a) => a.entity_id === entityId);
    }
    return [...this.data.approval_events];
  }

  public createApprovalEvent(event: Omit<ApprovalEvent, 'id' | 'created_at'> & { id?: string }): ApprovalEvent {
    const now = new Date().toISOString();
    const newEvent: ApprovalEvent = {
      ...event,
      id: event.id || crypto.randomUUID(),
      created_at: now,
    };
    this.data.approval_events.unshift(newEvent);

    // Update entity status
    if (event.entity_type === 'niche') {
      const targetStatus = event.action === 'approved' ? 'approved' : event.action === 'rejected' ? 'rejected' : 'discovered';
      this.updateNiche(event.entity_id, { status: targetStatus });
    } else if (event.entity_type === 'product') {
      const targetStatus = event.action === 'approved' ? 'approved' : event.action === 'rejected' ? 'rejected' : 'verified';
      this.updateProduct(event.entity_id, { status: targetStatus });
    }

    this.saveToDisk();
    this.addAuditLog('approval_event', event.entity_type, event.entity_id, `Quyết định duyệt: ${event.action} - ${event.comment}`);
    return newEvent;
  }

  // --- CONTENT JOBS ---
  public listContentJobs(productId?: string): ContentJob[] {
    if (productId) {
      return this.data.content_jobs.filter((j) => j.product_id === productId);
    }
    return [...this.data.content_jobs];
  }

  public getContentJobById(id: string): ContentJob | undefined {
    return this.data.content_jobs.find((j) => j.id === id);
  }

  public createContentJob(job: Omit<ContentJob, 'id' | 'created_at' | 'updated_at'> & { id?: string }): ContentJob {
    const now = new Date().toISOString();
    const newJob: ContentJob = {
      ...job,
      id: job.id || crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    this.data.content_jobs.unshift(newJob);
    this.saveToDisk();
    this.addAuditLog('create_content_job', 'content_job', newJob.id, `Tạo gói bàn giao nội dung: ${newJob.title}`);
    return newJob;
  }

  // --- INTEGRATION CONFIGS ---
  public listIntegrations(): IntegrationConfig[] {
    return [...this.data.integration_configs];
  }

  public getIntegration(id: string): IntegrationConfig | undefined {
    return this.data.integration_configs.find((i) => i.id === id);
  }

  public updateIntegration(id: string, updates: Partial<IntegrationConfig>): IntegrationConfig | null {
    const index = this.data.integration_configs.findIndex((i) => i.id === id);
    if (index === -1) return null;
    const existing = this.data.integration_configs[index];
    const updated = { ...existing, ...updates };
    this.data.integration_configs[index] = updated;
    this.saveToDisk();
    return updated;
  }

  // --- COST EVENTS ---
  public listCostEvents(): CostEvent[] {
    return [...this.data.cost_events];
  }

  public createCostEvent(cost: Omit<CostEvent, 'id' | 'created_at'> & { id?: string }): CostEvent {
    const now = new Date().toISOString();
    const newCost: CostEvent = {
      ...cost,
      id: cost.id || crypto.randomUUID(),
      created_at: now,
    };
    this.data.cost_events.unshift(newCost);
    this.saveToDisk();
    return newCost;
  }

  public getCostSummary() {
    let totalTokensInput = 0;
    let totalTokensOutput = 0;
    let totalCostUsd = 0;
    let totalCostVnd = 0;

    for (const c of this.data.cost_events) {
      totalTokensInput += c.tokens_input || 0;
      totalTokensOutput += c.tokens_output || 0;
      totalCostUsd += c.cost_usd || 0;
      totalCostVnd += c.cost_vnd || 0;
    }

    return {
      total_runs: this.data.research_runs.length,
      total_tokens_input: totalTokensInput,
      total_tokens_output: totalTokensOutput,
      total_cost_usd: Number(totalCostUsd.toFixed(5)),
      total_cost_vnd: Math.round(totalCostVnd),
      exchange_rate: 25400,
    };
  }

  // --- AUDIT LOGS ---
  public addAuditLog(action: string, entity_type: string, entity_id: string, details: string, user_agent = 'Applet Client'): AuditLog {
    const log: AuditLog = {
      id: crypto.randomUUID(),
      action,
      entity_type,
      entity_id,
      details,
      user_agent,
      created_at: new Date().toISOString(),
    };
    this.data.audit_logs.unshift(log);
    // Keep max 200 logs
    if (this.data.audit_logs.length > 200) {
      this.data.audit_logs.length = 200;
    }
    this.saveToDisk();
    return log;
  }

  public listAuditLogs(): AuditLog[] {
    return [...this.data.audit_logs];
  }

  // --- KPI SUMMARY ---
  public getDashboardSummary() {
    const totalNiches = this.data.niches.length;
    const approvedNiches = this.data.niches.filter((n) => n.status === 'approved').length;
    const totalProducts = this.data.products.length;
    const approvedProducts = this.data.products.filter((p) => p.status === 'approved').length;
    const totalClaims = this.data.evidence_claims.length;
    const verifiedClaims = this.data.evidence_claims.filter((c) => c.verification_status === 'verified').length;
    const totalContentJobs = this.data.content_jobs.length;
    const readyContentJobs = this.data.content_jobs.filter((j) => j.status === 'ready_for_handoff').length;
    const costs = this.getCostSummary();

    return {
      total_niches: totalNiches,
      approved_niches: approvedNiches,
      niche_approval_rate: totalNiches > 0 ? Math.round((approvedNiches / totalNiches) * 100) : 0,
      total_products: totalProducts,
      approved_products: approvedProducts,
      total_claims: totalClaims,
      verified_claims: verifiedClaims,
      claim_verification_rate: totalClaims > 0 ? Math.round((verifiedClaims / totalClaims) * 100) : 0,
      total_content_jobs: totalContentJobs,
      ready_content_jobs: readyContentJobs,
      total_trends: this.data.trends?.length ?? 0,
      shortlisted_trends: this.data.trends?.filter((t) => t.status === 'shortlisted' || t.status === 'approved_for_product_research').length ?? 0,
      active_trend_sources: this.data.trend_sources?.filter((s) => s.enabled).length ?? 0,
      costs,
    };
  }

  // ==========================================
  // PHASE 1.2 — TREND RADAR METHODS
  // ==========================================

  // --- TREND SOURCES ---
  public listTrendSources(): TrendSource[] {
    return [...(this.data.trend_sources || [])];
  }

  public getTrendSource(id: string): TrendSource | undefined {
    return this.data.trend_sources?.find((s) => s.id === id);
  }

  public updateTrendSource(id: string, updates: Partial<TrendSource>): TrendSource | null {
    if (!this.data.trend_sources) this.data.trend_sources = [];
    const idx = this.data.trend_sources.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const existing = this.data.trend_sources[idx];
    const updated: TrendSource = {
      ...existing,
      ...updates,
      id: existing.id,
      updated_at: new Date().toISOString(),
    };
    this.data.trend_sources[idx] = updated;
    this.saveToDisk();
    return updated;
  }

  // --- TREND RECORDS ---
  public listTrends(options?: {
    market?: string;
    status?: string;
    category?: string;
    minScore?: number;
    includeDemo?: boolean;
  }): TrendRecord[] {
    let list = this.data.trends || [];
    if (options) {
      if (options.includeDemo === false) {
        list = list.filter((t) => t.is_demo === 0);
      }
      if (options.market && options.market !== 'all') {
        list = list.filter((t) => t.market === options.market);
      }
      if (options.status && options.status !== 'all') {
        list = list.filter((t) => t.status === options.status);
      }
      if (options.category && options.category !== 'all') {
        list = list.filter((t) => t.category.toLowerCase().includes(options.category!.toLowerCase()));
      }
      if (options.minScore !== undefined) {
        list = list.filter((t) => t.affiliate_opportunity_score >= options.minScore!);
      }
    }
    return [...list];
  }

  public getTrend(id: string): TrendRecord | undefined {
    return this.data.trends?.find((t) => t.id === id);
  }

  public generateContentHash(title: string, url = ''): string {
    const normalized = `${title.toLowerCase().trim()}|${url.toLowerCase().trim()}`;
    return crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 32);
  }

  public isTrendDuplicate(canonicalHash: string): boolean {
    return Boolean(this.findTrendByHash(canonicalHash));
  }

  public createTrend(
    item: Omit<TrendRecord, 'id' | 'collected_at' | 'updated_at'> & { id?: string }
  ): TrendRecord {
    return this.upsertTrend(item).trend;
  }

  public findTrendByHash(canonicalHash: string): TrendRecord | undefined {
    return this.data.trends?.find((t) => t.canonical_hash === canonicalHash);
  }

  public upsertTrend(
    item: Omit<TrendRecord, 'id' | 'collected_at' | 'updated_at'> & { id?: string }
  ): { trend: TrendRecord; isNew: boolean } {
    if (!this.data.trends) this.data.trends = [];
    const now = new Date().toISOString();
    const existingIdx = this.data.trends.findIndex((t) => t.canonical_hash === item.canonical_hash);

    if (existingIdx !== -1) {
      const existing = this.data.trends[existingIdx];
      const updated: TrendRecord = {
        ...existing,
        ...item,
        id: existing.id,
        collected_at: existing.collected_at,
        updated_at: now,
      };
      this.data.trends[existingIdx] = updated;
      this.saveToDisk();
      return { trend: updated, isNew: false };
    }

    const newTrend: TrendRecord = {
      ...item,
      id: item.id || `trend-${crypto.randomUUID()}`,
      collected_at: now,
      updated_at: now,
    };
    this.data.trends.unshift(newTrend);
    this.saveToDisk();
    return { trend: newTrend, isNew: true };
  }

  public updateTrend(id: string, updates: Partial<TrendRecord>): TrendRecord | null {
    if (!this.data.trends) return null;
    const idx = this.data.trends.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const existing = this.data.trends[idx];
    const updated: TrendRecord = {
      ...existing,
      ...updates,
      id: existing.id,
      updated_at: new Date().toISOString(),
    };
    this.data.trends[idx] = updated;
    this.saveToDisk();
    return updated;
  }

  // --- TOPIC CLUSTERS ---
  public listTrendTopics(): TrendTopic[] {
    return [...(this.data.trend_topics || [])];
  }

  public upsertTrendTopic(topic: Omit<TrendTopic, 'id' | 'first_seen' | 'last_updated'> & { id?: string }): TrendTopic {
    if (!this.data.trend_topics) this.data.trend_topics = [];
    const now = new Date().toISOString();
    const existingIdx = this.data.trend_topics.findIndex((tp) => tp.title.toLowerCase() === topic.title.toLowerCase());

    if (existingIdx !== -1) {
      const existing = this.data.trend_topics[existingIdx];
      const updated: TrendTopic = {
        ...existing,
        ...topic,
        id: existing.id,
        last_updated: now,
      };
      this.data.trend_topics[existingIdx] = updated;
      this.saveToDisk();
      return updated;
    }

    const newTopic: TrendTopic = {
      ...topic,
      id: topic.id || `topic-${crypto.randomUUID()}`,
      first_seen: now,
      last_updated: now,
    };
    this.data.trend_topics.unshift(newTopic);
    this.saveToDisk();
    return newTopic;
  }

  // --- COLLECTOR RUNS ---
  public listCollectorRuns(): TrendCollectorRun[] {
    return [...(this.data.trend_collector_runs || [])];
  }

  public createCollectorRun(run: Omit<TrendCollectorRun, 'id' | 'created_at'> & { id?: string }): TrendCollectorRun {
    if (!this.data.trend_collector_runs) this.data.trend_collector_runs = [];
    const newRun: TrendCollectorRun = {
      ...run,
      id: run.id || `run-col-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
    };
    this.data.trend_collector_runs.unshift(newRun);
    if (this.data.trend_collector_runs.length > 50) {
      this.data.trend_collector_runs.length = 50;
    }
    this.saveToDisk();
    return newRun;
  }

  // --- ALERTS ---
  public listTrendAlerts(): TrendAlert[] {
    return [...(this.data.trend_alerts || [])];
  }

  public createTrendAlert(alert: Omit<TrendAlert, 'id' | 'created_at'> & { id?: string }): TrendAlert {
    if (!this.data.trend_alerts) this.data.trend_alerts = [];
    const newAlert: TrendAlert = {
      ...alert,
      id: alert.id || `alert-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
    };
    this.data.trend_alerts.unshift(newAlert);
    this.saveToDisk();
    return newAlert;
  }

  public updateTrendAlert(id: string, updates: Partial<TrendAlert>): TrendAlert | null {
    if (!this.data.trend_alerts) return null;
    const idx = this.data.trend_alerts.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const updated = { ...this.data.trend_alerts[idx], ...updates };
    this.data.trend_alerts[idx] = updated;
    this.saveToDisk();
    return updated;
  }

  // --- TRANSITION: APPROVE TREND INTO NICHE / PRODUCT RESEARCH ---
  public approveTrendToResearch(trendId: string, reviewer = 'Solo Business Owner'): { trend: TrendRecord; niche: Niche } {
    const trend = this.getTrend(trendId);
    if (!trend) {
      throw new Error(`Không tìm thấy xu hướng ID: ${trendId}`);
    }

    const updatedTrend = this.updateTrend(trendId, {
      status: 'approved_for_product_research',
    })!;

    // Check if niche already exists or create new one
    let targetNiche = this.data.niches.find(
      (n) => n.vietnamese_title.toLowerCase() === trend.title.toLowerCase()
    );

    if (!targetNiche) {
      targetNiche = this.createNiche({
        name: trend.title.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 30),
        vietnamese_title: trend.title,
        category: trend.category,
        market: trend.market,
        status: 'approved',
        opportunity_score: trend.affiliate_opportunity_score,
        confidence_score: trend.evidence_confidence,
        demand_score: trend.normalized_popularity,
        growth_score: trend.velocity_score,
        affiliate_potential_score: Math.round(trend.affiliate_opportunity_score * 0.95),
        competition_score: 75,
        content_feasibility_score: trend.content_potential_score,
        primary_keywords: trend.potential_categories.length > 0 ? trend.potential_categories : [trend.title],
        target_audiences: ['Khách hàng theo dõi xu hướng', 'Người tiêu dùng trực tuyến'],
        top_platforms: ['TikTok Shop', 'Shopee'],
        notes: `Tạo từ xu hướng Radar: "${trend.title}". ${trend.recommended_action}`,
        is_demo: trend.is_demo,
      });

      this.createApprovalEvent({
        entity_type: 'niche',
        entity_id: targetNiche.id,
        action: 'approved',
        reviewer,
        comment: `Phê duyệt chuyển tiếp từ Trend Radar ID: ${trend.id} (Điểm cơ hội: ${trend.affiliate_opportunity_score}/100)`,
        previous_status: 'discovered',
        next_status: 'approved',
      });
    }

    this.addAuditLog('trend_approved_to_niche', 'trend', trendId, `Chuyển xu hướng sang ngách: ${targetNiche.vietnamese_title}`);
    return { trend: updatedTrend, niche: targetNiche };
  }
}

let repositoryInstance: DatabaseRepository | null = null;

export function getRepository(): DatabaseRepository {
  if (!repositoryInstance) {
    repositoryInstance = new DatabaseRepository();
  }
  return repositoryInstance;
}
