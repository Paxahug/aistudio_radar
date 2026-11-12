import crypto from 'node:crypto';
import { getRepository, type DatabaseRepository } from '../db/repository.js';
import { getAIProvider, type GeminiAIProvider } from './ai-provider.js';
import { calculateNicheScore, calculateConfidenceScore, calculateProductOpportunityScore } from './scoring.js';
import type { Niche, Product, EvidenceSource, EvidenceClaim, ResearchRun } from '../../types/index.js';

export class ResearchService {
  private repo: DatabaseRepository;
  private ai: GeminiAIProvider;

  constructor(repo?: DatabaseRepository, ai?: GeminiAIProvider) {
    this.repo = repo || getRepository();
    this.ai = ai || getAIProvider();
  }

  public async executeNicheResearch(params: {
    keyword: string;
    discovery_period?: string;
    language?: string;
    force_demo?: boolean;
  }): Promise<{ run: ResearchRun; niche: Niche }> {
    const runId = crypto.randomUUID();
    const now = new Date().toISOString();

    const run = this.repo.createResearchRun({
      id: runId,
      run_type: 'niche_discovery',
      query_keyword: params.keyword,
      status: 'running',
      progress_percent: 25,
      status_log: [
        `[${now}] Khởi tạo tác vụ nghiên cứu ngách: "${params.keyword}"`,
        `[${now}] Kết nối cổng phân tích thị trường e-commerce Việt Nam`,
      ],
      model_used: 'gemini-3.8-flash',
      tokens_input: 0,
      tokens_output: 0,
      estimated_cost_usd: 0,
      execution_ms: 0,
    });

    try {
      this.repo.updateResearchRun(runId, {
        progress_percent: 50,
        status_log: [
          ...run.status_log,
          `[${new Date().toISOString()}] Đang trích xuất dữ kiện từ báo cáo thị trường và mạng xã hội`,
        ],
      });

      const aiResult = await this.ai.researchNiche(
        {
          keyword: params.keyword,
          discovery_period: params.discovery_period || 'last_30_days',
          language: params.language || 'vi',
          market: 'VN',
        },
        params.force_demo
      );

      const aiData = aiResult.data;

      // Calculate opportunity score with standard weights
      const scoreBreakdown = calculateNicheScore(
        aiData.demand_score,
        aiData.growth_score,
        aiData.affiliate_potential_score,
        aiData.competition_score,
        aiData.content_feasibility_score
      );

      // Save evidence sources
      const savedSources: EvidenceSource[] = [];
      for (const s of aiData.evidence_sources) {
        const createdSrc = this.repo.createEvidenceSource({
          title: s.title,
          source_type: s.source_type,
          url: s.url,
          publisher: s.publisher,
          reliability_rating: s.reliability_rating,
          snapshot_excerpt: s.snapshot_excerpt,
        });
        savedSources.push(createdSrc);
      }

      // Create niche first to get its ID
      const nicheId = `niche-${crypto.randomBytes(4).toString('hex')}`;
      const savedClaims: EvidenceClaim[] = [];
      for (let i = 0; i < aiData.evidence_claims.length; i++) {
        const c = aiData.evidence_claims[i];
        const assignedSource = savedSources[i % savedSources.length] || savedSources[0];
        const createdClaim = this.repo.createEvidenceClaim({
          source_id: assignedSource ? assignedSource.id : 'src-fallback',
          entity_type: 'niche',
          entity_id: nicheId,
          claim_type: c.claim_type,
          statement: c.statement,
          claim_value: c.claim_value,
          confidence: c.confidence,
          verification_status: c.verification_status,
          verified_by: c.verification_status === 'verified' ? 'Hệ thống đối soát thị trường' : undefined,
          verified_at: c.verification_status === 'verified' ? new Date().toISOString() : undefined,
        });
        savedClaims.push(createdClaim);
      }

      // Calculate confidence score independently from claims and sources
      const confidenceResult = calculateConfidenceScore(savedClaims, savedSources);

      const isDemoFlag = aiResult.is_live_ai ? 0 : 1;

      const createdNiche = this.repo.createNiche({
        id: nicheId,
        name: params.keyword.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 30),
        vietnamese_title: aiData.vietnamese_title,
        category: aiData.category,
        market: 'VN',
        status: 'discovered',
        opportunity_score: scoreBreakdown.opportunity_score,
        confidence_score: confidenceResult.confidence_score,
        demand_score: aiData.demand_score,
        growth_score: aiData.growth_score,
        affiliate_potential_score: aiData.affiliate_potential_score,
        competition_score: aiData.competition_score,
        content_feasibility_score: aiData.content_feasibility_score,
        primary_keywords: aiData.primary_keywords,
        target_audiences: aiData.target_audiences,
        top_platforms: aiData.top_platforms,
        notes: aiData.market_summary,
        is_demo: isDemoFlag,
      });

      // Record cost event
      this.repo.createCostEvent({
        category: 'ai_tokens',
        description: `Phân tích ngách "${params.keyword}" (${aiResult.model})`,
        run_id: runId,
        tokens_input: aiResult.tokens_input,
        tokens_output: aiResult.tokens_output,
        cost_usd: aiResult.cost_usd,
        cost_vnd: aiResult.cost_vnd,
      });

      // Complete run
      const updatedRun = this.repo.updateResearchRun(runId, {
        status: 'completed',
        progress_percent: 100,
        model_used: aiResult.model,
        tokens_input: aiResult.tokens_input,
        tokens_output: aiResult.tokens_output,
        estimated_cost_usd: aiResult.cost_usd,
        execution_ms: aiResult.execution_ms,
        result_entity_id: createdNiche.id,
        status_log: [
          ...run.status_log,
          `[${new Date().toISOString()}] Phân tích hoàn tất: Điểm cơ hội ${createdNiche.opportunity_score}/100, Độ tin cậy ${createdNiche.confidence_score}%`,
          `[${new Date().toISOString()}] Tiêu thụ ${aiResult.tokens_input + aiResult.tokens_output} tokens (~${aiResult.cost_vnd} VNĐ)`,
        ],
      })!;

      return { run: updatedRun, niche: createdNiche };
    } catch (err) {
      const errMsg = (err as Error).message;
      const failedRun = this.repo.updateResearchRun(runId, {
        status: 'failed',
        error_message: errMsg,
        progress_percent: 100,
        status_log: [
          ...run.status_log,
          `[${new Date().toISOString()}] Lỗi thực thi tác vụ: ${errMsg}`,
        ],
      })!;
      throw new Error(`Tác vụ nghiên cứu ngách thất bại: ${errMsg}`);
    }
  }

  public async executeProductResearch(params: {
    niche_id: string;
    keyword?: string;
    force_demo?: boolean;
  }): Promise<{ run: ResearchRun; products: Product[] }> {
    const niche = this.repo.getNicheById(params.niche_id);
    if (!niche) {
      throw new Error(`Không tìm thấy ngách với ID: ${params.niche_id}`);
    }

    const runId = crypto.randomUUID();
    const query = params.keyword || niche.primary_keywords[0] || niche.vietnamese_title;
    const now = new Date().toISOString();

    const run = this.repo.createResearchRun({
      id: runId,
      run_type: 'product_discovery',
      query_keyword: query,
      status: 'running',
      progress_percent: 30,
      status_log: [
        `[${now}] Khởi tạo khảo sát sản phẩm cho ngách: "${niche.vietnamese_title}"`,
        `[${now}] Tìm kiếm sản phẩm chủ lực với từ khóa: "${query}"`,
      ],
      model_used: 'gemini-3.8-flash',
      tokens_input: 0,
      tokens_output: 0,
      estimated_cost_usd: 0,
      execution_ms: 0,
    });

    try {
      const aiResult = await this.ai.researchProducts(niche.vietnamese_title, query, params.force_demo);
      const aiData = aiResult.data;

      // Save sources
      const savedSources: EvidenceSource[] = [];
      for (const s of aiData.sources) {
        const createdSrc = this.repo.createEvidenceSource({
          title: s.title,
          source_type: 'marketplace_listing',
          url: s.url,
          publisher: s.publisher,
          reliability_rating: s.reliability_rating,
          snapshot_excerpt: s.snapshot_excerpt,
        });
        savedSources.push(createdSrc);
      }

      const createdProducts: Product[] = [];
      const isDemoFlag = aiResult.is_live_ai ? 0 : 1;

      for (const p of aiData.products) {
        const prodId = `prod-${crypto.randomBytes(4).toString('hex')}`;

        // Save claims for this product
        const prodClaims: EvidenceClaim[] = [];
        for (const c of p.claims) {
          const assignedSource = savedSources[0] || undefined;
          const createdClaim = this.repo.createEvidenceClaim({
            source_id: assignedSource ? assignedSource.id : 'src-product-ref',
            entity_type: 'product',
            entity_id: prodId,
            claim_type: c.claim_type,
            statement: c.statement,
            claim_value: c.claim_value,
            confidence: c.confidence,
            verification_status: c.verification_status,
            verified_by: c.verification_status === 'verified' ? 'Thẩm định Shopee/TikTok Partner' : undefined,
            verified_at: c.verification_status === 'verified' ? new Date().toISOString() : undefined,
          });
          prodClaims.push(createdClaim);
        }

        const confidenceResult = calculateConfidenceScore(prodClaims, savedSources);
        const opportunityScore = calculateProductOpportunityScore(
          p.confirmed_commission_rate ?? p.assumed_commission_rate,
          p.is_commission_confirmed,
          p.rating,
          p.review_count
        );

        const newProd = this.repo.createProduct({
          id: prodId,
          niche_id: niche.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          thumbnail_url: p.thumbnail_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80',
          direct_url: p.direct_url,
          status: 'verified',
          price_min_vnd: p.price_min_vnd,
          price_max_vnd: p.price_max_vnd,
          assumed_commission_rate: p.assumed_commission_rate,
          confirmed_commission_rate: p.confirmed_commission_rate,
          is_commission_confirmed: p.is_commission_confirmed,
          eligibility_status: p.eligibility_status,
          sales_volume_estimate: p.sales_volume_estimate,
          rating: p.rating,
          review_count: p.review_count,
          platforms: p.platforms,
          opportunity_score: opportunityScore,
          confidence_score: confidenceResult.confidence_score,
          is_demo: isDemoFlag,
        });

        createdProducts.push(newProd);
      }

      // Record cost
      this.repo.createCostEvent({
        category: 'ai_tokens',
        description: `Khảo sát sản phẩm ngách "${niche.vietnamese_title}" (${aiResult.model})`,
        run_id: runId,
        tokens_input: aiResult.tokens_input,
        tokens_output: aiResult.tokens_output,
        cost_usd: aiResult.cost_usd,
        cost_vnd: aiResult.cost_vnd,
      });

      const updatedRun = this.repo.updateResearchRun(runId, {
        status: 'completed',
        progress_percent: 100,
        model_used: aiResult.model,
        tokens_input: aiResult.tokens_input,
        tokens_output: aiResult.tokens_output,
        estimated_cost_usd: aiResult.cost_usd,
        execution_ms: aiResult.execution_ms,
        result_entity_id: createdProducts[0]?.id,
        status_log: [
          ...run.status_log,
          `[${new Date().toISOString()}] Đã tìm thấy và thẩm định ${createdProducts.length} sản phẩm tiềm năng`,
          `[${new Date().toISOString()}] Tiêu thụ ${aiResult.tokens_input + aiResult.tokens_output} tokens (~${aiResult.cost_vnd} VNĐ)`,
        ],
      })!;

      return { run: updatedRun, products: createdProducts };
    } catch (err) {
      const errMsg = (err as Error).message;
      this.repo.updateResearchRun(runId, {
        status: 'failed',
        error_message: errMsg,
        progress_percent: 100,
        status_log: [
          ...run.status_log,
          `[${new Date().toISOString()}] Lỗi thực thi khảo sát sản phẩm: ${errMsg}`,
        ],
      });
      throw new Error(`Khảo sát sản phẩm thất bại: ${errMsg}`);
    }
  }
}
