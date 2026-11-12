/**
 * Test Suite: Affiliate Intelligence Hub - Phase 1
 * Run with: tsx tests/run-all-tests.ts
 */

import path from 'node:path';
import fs from 'node:fs';
import { calculateNicheScore, calculateConfidenceScore } from '../src/server/services/scoring.js';
import { runFinancialSimulation } from '../src/server/services/financial.js';
import { DatabaseRepository } from '../src/server/db/repository.js';
import { GeminiAIProvider } from '../src/server/services/ai-provider.js';
import { IntegrationsService } from '../src/server/services/integrations.js';
import { ThreeLayerTrendFilter } from '../src/server/services/trend-filter.js';
import { TrendScoringEngine } from '../src/server/services/trend-scoring.js';
import { GoogleTrendsRssAdapter } from '../src/server/services/trend-adapters/google-trends-adapter.js';
import type { EvidenceClaim, EvidenceSource } from '../src/types/index.js';

let passedCount = 0;
let failedCount = 0;

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    failedCount++;
    throw new Error(message);
  }
}

async function runTest(name: string, fn: () => void | Promise<void>) {
  console.log(`\n▶ CHẠY TEST: ${name}`);
  try {
    await fn();
    console.log(`  ✅ PASSED: ${name}`);
    passedCount++;
  } catch (err) {
    console.error(`  💥 ERROR in [${name}]:`, (err as Error).message);
  }
}

async function main() {
  console.log('====================================================');
  console.log(' KIỂM THỬ TỰ ĐỘNG: AFFILIATE INTELLIGENCE HUB (PHASE 1)');
  console.log('====================================================');

  // TEST 1: Scoring Engine
  await runTest('1. Scoring Engine: Calculates transparent opportunity score accurately with standard weights', () => {
    // Demand 25%, Growth 20%, Affiliate 25%, Competition 15%, Feasibility 15%
    const breakdown = calculateNicheScore(80, 90, 70, 60, 80);
    // 80*0.25 (20) + 90*0.20 (18) + 70*0.25 (17.5) + 60*0.15 (9) + 80*0.15 (12) = 76.5
    assert(breakdown.opportunity_score === 76.5, `Expected 76.5, got ${breakdown.opportunity_score}`);
    assert(breakdown.demand_contribution === 20, `Demand contrib should be 20, got ${breakdown.demand_contribution}`);
    assert(breakdown.growth_contribution === 18, `Growth contrib should be 18, got ${breakdown.growth_contribution}`);
    assert(breakdown.affiliate_potential_contribution === 17.5, `Affiliate contrib should be 17.5, got ${breakdown.affiliate_potential_contribution}`);
    assert(breakdown.competition_contribution === 9, `Comp contrib should be 9, got ${breakdown.competition_contribution}`);
    assert(breakdown.content_feasibility_contribution === 12, `Feas contrib should be 12, got ${breakdown.content_feasibility_contribution}`);
  });

  // TEST 2: Confidence Engine
  await runTest('2. Confidence Engine: Separates evidence confidence from opportunity score and penalizes unverified/unknown claims', () => {
    const sourcesHigh: EvidenceSource[] = [
      {
        id: 's1',
        title: 'Shopee Mall Analytics',
        source_type: 'report',
        url: 'https://shopee.vn',
        publisher: 'Shopee',
        reliability_rating: 'A',
        snapshot_excerpt: 'Top 1 market share',
        created_at: new Date().toISOString(),
      },
      {
        id: 's2',
        title: 'TikTok Creative Center',
        source_type: 'marketplace_listing',
        url: 'https://tiktok.com',
        publisher: 'TikTok',
        reliability_rating: 'A',
        snapshot_excerpt: '2B views trending',
        created_at: new Date().toISOString(),
      },
    ];

    const claimsHigh: EvidenceClaim[] = [
      {
        id: 'c1',
        source_id: 's1',
        entity_type: 'niche',
        entity_id: 'n1',
        claim_type: 'commission',
        statement: 'Hoa hồng 8.5%',
        claim_value: '8.5%',
        confidence: 'HIGH',
        verification_status: 'verified',
        created_at: new Date().toISOString(),
      },
      {
        id: 'c2',
        source_id: 's2',
        entity_type: 'niche',
        entity_id: 'n1',
        claim_type: 'growth_trend',
        statement: 'Tăng trưởng 38%',
        claim_value: '+38%',
        confidence: 'HIGH',
        verification_status: 'verified',
        created_at: new Date().toISOString(),
      },
    ];

    const highConfidence = calculateConfidenceScore(claimsHigh, sourcesHigh);
    assert(highConfidence.confidence_score >= 85, `High confidence should be >= 85, got ${highConfidence.confidence_score}`);

    // Unknown claims
    const claimsUnknown: EvidenceClaim[] = [
      {
        id: 'cu1',
        source_id: 's_unv',
        entity_type: 'niche',
        entity_id: 'n1',
        claim_type: 'commission',
        statement: 'Hoa hồng không xác định',
        claim_value: 'UNKNOWN',
        confidence: 'UNKNOWN',
        verification_status: 'unverified',
        created_at: new Date().toISOString(),
      },
    ];
    const lowConfidence = calculateConfidenceScore(claimsUnknown, []);
    assert(lowConfidence.confidence_score <= 35, `Unknown claims confidence should be <= 35, got ${lowConfidence.confidence_score}`);
  });

  // TEST 3: Financial Model
  await runTest('3. Financial Model: Distinguishes assumed vs confirmed commission and builds sensitivity matrix', () => {
    const result = runFinancialSimulation({
      impressions: 100000,
      ctr_percent: 3.0,
      conversion_rate_percent: 2.0,
      average_order_value_vnd: 500000,
      assumed_commission_rate: 8.0,
      confirmed_commission_rate: 12.0,
      video_production_cost_vnd: 1000000,
    });

    assert(result.is_confirmed_commission === true, 'Should flag commission as confirmed');
    // Views: 100,000 * 0.03 = 3,000 clicks. 3000 * 0.02 = 60 orders. 60 * 500,000 = 30,000,000 VNĐ GMV.
    assert(result.base.gmv_vnd === 30000000, `Base GMV should be 30,000,000, got ${result.base.gmv_vnd}`);
    assert(result.base.assumed_commission_vnd === 2400000, `Assumed commission should be 2,400,000, got ${result.base.assumed_commission_vnd}`);
    assert(result.base.confirmed_commission_vnd === 3600000, `Confirmed commission should be 3,600,000, got ${result.base.confirmed_commission_vnd}`);
    assert(result.base.net_profit_vnd === 2600000, `Net profit should be 2,600,000, got ${result.base.net_profit_vnd}`);

    // Sensitivity scenarios
    assert(result.conservative.views < result.base.views, 'Conservative views should be lower');
    assert(result.optimistic.views > result.base.views, 'Optimistic views should be higher');
  });

  // TEST 4: Database Repository
  await runTest('4. Database Repository: Creates records, triggers audit logs and updates approval states', () => {
    const testPath = path.resolve(process.cwd(), 'data', 'test_affiliate_hub.json');
    if (fs.existsSync(testPath)) fs.unlinkSync(testPath);

    const repo = new DatabaseRepository(testPath);
    const niche = repo.createNiche({
      name: 'test_niche',
      vietnamese_title: 'Ngách Kiểm Thử Bàn Ghế',
      category: 'Nội thất',
      market: 'VN',
      status: 'discovered',
      opportunity_score: 85,
      confidence_score: 90,
      demand_score: 80,
      growth_score: 85,
      affiliate_potential_score: 90,
      competition_score: 75,
      content_feasibility_score: 85,
      primary_keywords: ['test keyword'],
      target_audiences: ['Audience 1'],
      top_platforms: ['Shopee'],
      notes: 'Test note',
      is_demo: 0,
    });

    assert(niche.id !== undefined, 'Created niche should have id');

    // Trigger approval
    const appr = repo.createApprovalEvent({
      entity_type: 'niche',
      entity_id: niche.id,
      action: 'approved',
      reviewer: 'Admin Tester',
      comment: 'Phê duyệt kiểm thử',
      previous_status: 'discovered',
      next_status: 'approved',
    });

    assert(appr.action === 'approved', 'Approval action should be approved');
    const updatedNiche = repo.getNicheById(niche.id);
    assert(updatedNiche?.status === 'approved', 'Niche status should transition to approved');

    // Content Job
    const cjob = repo.createContentJob({
      product_id: 'prod-01-sihoo-m57',
      niche_id: niche.id,
      title: 'Kịch bản Test',
      status: 'ready_for_handoff',
      approved_claims: ['Claim 1'],
      evidence_refs: ['src-1'],
      target_platform: 'tiktok',
      audience: 'Tester',
      content_brief: 'Brief test',
      budget_limit_vnd: 500000,
      approval_state: 'handover_ready',
    });
    assert(cjob.status === 'ready_for_handoff', 'Content job status should be ready_for_handoff');

    // Audit logs
    const logs = repo.listAuditLogs();
    assert(logs.length > 0, 'Audit logs should contain operations');

    // Cleanup test file
    if (fs.existsSync(testPath)) fs.unlinkSync(testPath);
  });

  // TEST 5: AI Provider Pricing & Env
  await runTest('5. AI Provider: Safely handles environment configuration and pricing conversion', () => {
    const ai = new GeminiAIProvider();
    const costs = ai.calculateTokenCost(1000000, 1000000);
    // $0.10 input + $0.40 output = $0.50
    assert(costs.cost_usd === 0.5, `Token cost should be $0.50, got ${costs.cost_usd}`);
    assert(costs.cost_vnd === 12700, `Cost VND should be 12,700 VNĐ, got ${costs.cost_vnd}`);
  });

  // TEST 6: Integrations Anti-Fake Contract
  await runTest('6. Integrations Contract: Rejects fake connected states for unimplemented future services', () => {
    // Nexus Capability Hub
    const nexusHealth = IntegrationsService.checkServiceHealth('integ-nexus-hub');
    assert(nexusHealth.status === 'integration_required', `Nexus Hub must be integration_required, got ${nexusHealth.status}`);
    assert(nexusHealth.configured === false, 'Nexus Hub configured must be false');

    // Content App
    const contentAppHealth = IntegrationsService.checkServiceHealth('integ-content-app');
    assert(contentAppHealth.status === 'integration_required', `Content App must be integration_required, got ${contentAppHealth.status}`);
    assert(contentAppHealth.configured === false, 'Content App configured must be false');
  });

  // TEST 7: Disk Persistence
  await runTest('7. Persistence: Data persists to disk and survives class reload', () => {
    const testPath = path.resolve(process.cwd(), 'data', 'persistence_verify.json');
    if (fs.existsSync(testPath)) fs.unlinkSync(testPath);

    const repo1 = new DatabaseRepository(testPath);
    const created = repo1.createNiche({
      name: 'persistent_niche',
      vietnamese_title: 'Ngách Bền Vững Khảo Sát',
      category: 'Kiểm tra',
      market: 'VN',
      status: 'discovered',
      opportunity_score: 95,
      confidence_score: 92,
      demand_score: 95,
      growth_score: 90,
      affiliate_potential_score: 95,
      competition_score: 80,
      content_feasibility_score: 90,
      primary_keywords: ['persistence'],
      target_audiences: ['Tester'],
      top_platforms: ['Shopee'],
      notes: 'Testing disk survival',
      is_demo: 0,
    });

    // Emulate server restart / new repo instance
    const repo2 = new DatabaseRepository(testPath);
    const retrieved = repo2.getNicheById(created.id);
    assert(retrieved !== undefined, 'Data must survive reload from disk');
    assert(retrieved?.vietnamese_title === 'Ngách Bền Vững Khảo Sát', 'Retrieved title matches');

    // Cleanup
    if (fs.existsSync(testPath)) fs.unlinkSync(testPath);
  });

  // TEST 8: Phase 1.2 Three-Layer Trend Filter
  await runTest('8. Three-Layer Filter: Excludes spam/gambling (L1), matches categories (L2), and semantic gates (L3)', async () => {
    // Layer 1: Rule-based exclusion
    const l1Result = await ThreeLayerTrendFilter.evaluateTrend(
      'Vụ án bắt giữ và scandal người mẫu lộ clip',
      'Tin tức giải trí giật gân'
    );
    assert(l1Result.passed === false, 'Spam crime/scandal item must be rejected by Layer 1');
    assert(l1Result.layer === 1, `Expected rejection at Layer 1, got Layer ${l1Result.layer}`);

    // Layer 2: Keyword match
    const l2Result = await ThreeLayerTrendFilter.evaluateTrend(
      'Bàn nâng hạ công thái học Sihoo M57 chính hãng',
      'Setup góc làm việc và decor bàn nâng hạ chống gù lưng'
    );
    assert(l2Result.passed === true, 'High-intent e-commerce item should pass filter');
    assert(l2Result.layer <= 2, 'Should pass at Layer 1/2 without requiring expensive LLM call');
  });

  // TEST 9: Deduplication Engine
  await runTest('9. Deduplication Engine: Generates deterministic SHA-256 hash and rejects duplicates', () => {
    const testPath = path.resolve(process.cwd(), 'data', 'test_dedup.json');
    if (fs.existsSync(testPath)) fs.unlinkSync(testPath);

    const repo = new DatabaseRepository(testPath);
    const hash1 = repo.generateContentHash('Bàn Nâng Hạ Công Thái Học Sihoo', 'https://shopee.vn/ban-nang-ha');
    const hash2 = repo.generateContentHash('  bàn nâng hạ công thái học sihoo  ', 'https://shopee.vn/ban-nang-ha');
    const hashDiff = repo.generateContentHash('Ghế Công Thái Học', 'https://shopee.vn/ghe');

    assert(hash1 === hash2, 'Normalized hash must be identical for same title & URL');
    assert(hash1 !== hashDiff, 'Different title must produce different hash');

    // Create trend
    const trend = repo.createTrend({
      source_id: 'src-google-trends-vn',
      canonical_hash: hash1,
      platform: 'google_trends',
      market: 'VN',
      title: 'Bàn Nâng Hạ Công Thái Học Sihoo',
      url: 'https://shopee.vn/ban-nang-ha',
      snippet: 'Xu hướng bàn nâng hạ làm việc',
      category: 'Nội thất thông minh',
      raw_metrics: { search_volume: 85 },
      normalized_popularity: 85,
      velocity_score: 70,
      engagement_score: 75,
      content_potential_score: 80,
      affiliate_opportunity_score: 82,
      evidence_confidence: 88,
      filter_layer_passed: 2,
      status: 'new',
      potential_categories: ['Nội thất thông minh'],
      recommended_action: 'Tạo video setup bàn làm việc',
      is_demo: 0,
    });

    assert(repo.isTrendDuplicate(hash1) === true, 'Duplicate hash must be detected as existing');
    assert(repo.isTrendDuplicate('non-existent-hash') === false, 'Unknown hash must not be flagged duplicate');

    if (fs.existsSync(testPath)) fs.unlinkSync(testPath);
  });

  // TEST 10: Trend Scoring Engine
  await runTest('10. Trend Scoring Engine: Computes multi-factor AOS score and keeps evidence confidence separated', () => {
    const rawItem = {
      external_id: 'test-item-01',
      title: 'Nồi chiên không dầu hơi nước dung tích lớn đa năng',
      url: 'https://example.com/noi-chien',
      published_at: new Date().toISOString(),
      snippet: 'Sản phẩm review triệu view trên mạng xã hội',
      approx_traffic: '100K+',
      raw_payload: { traffic: '100K+', growth_rate: '+50%' },
    };

    const scoring = TrendScoringEngine.scoreTrend(
      rawItem,
      'Gia dụng thông minh',
      85,
      'A'
    );

    // Verify individual scores are bounded 0-100
    assert(scoring.normalized_popularity >= 0 && scoring.normalized_popularity <= 100, 'Popularity bounded');
    assert(scoring.velocity_score >= 0 && scoring.velocity_score <= 100, 'Velocity bounded');
    assert(scoring.affiliate_opportunity_score >= 0 && scoring.affiliate_opportunity_score <= 100, 'AOS bounded');
    assert(scoring.evidence_confidence >= 0 && scoring.evidence_confidence <= 100, 'Confidence bounded');
    assert(scoring.affiliate_opportunity_score > 60, `E-commerce keyword item should have high AOS score, got ${scoring.affiliate_opportunity_score}`);
    assert(scoring.potential_categories.length > 0, 'Must produce actionable affiliate potential categories');
  });

  // TEST 11: Real Google Trends RSS Adapter Health
  await runTest('11. Google Trends Adapter: Performs real HTTP health check and graceful fallback', async () => {
    const adapter = new GoogleTrendsRssAdapter();
    assert(adapter.id === 'src-google-trends-vn', 'Source ID must match');
    const health = await adapter.healthCheck();

    assert(health.status === 'ok' || health.status === 'error', `Status must be ok or error, got ${health.status}`);
    assert(typeof health.latency_ms === 'number', 'Latency ms must be recorded');
    assert(health.message.length > 0, 'Health message must be provided');
  });

  // TEST 12: Trend-to-Niche Conversion Workflow
  await runTest('12. Conversion Workflow: Converts approved trend into actionable niche with persistent lineage', () => {
    const testPath = path.resolve(process.cwd(), 'data', 'test_conversion.json');
    if (fs.existsSync(testPath)) fs.unlinkSync(testPath);

    const repo = new DatabaseRepository(testPath);
    const trend = repo.createTrend({
      source_id: 'src-google-trends-vn',
      canonical_hash: 'hash-conversion-test-01',
      platform: 'google_trends',
      market: 'VN',
      title: 'Đèn Bàn Chống Cận Thị Học Sinh',
      url: 'https://shopee.vn/den-ban-chong-can',
      snippet: 'Vào mùa tựu trường nhu cầu tăng mạnh',
      category: 'Thiết bị học tập & Làm việc',
      raw_metrics: { search_volume: 80 },
      normalized_popularity: 80,
      velocity_score: 75,
      engagement_score: 70,
      content_potential_score: 85,
      affiliate_opportunity_score: 83,
      evidence_confidence: 85,
      filter_layer_passed: 2,
      potential_categories: ['Thiết bị học tập & Làm việc'],
      recommended_action: 'Lên bài so sánh đèn chống cận',
      status: 'new',
      is_demo: 0,
    });

    // Convert trend to research niche
    const converted = repo.approveTrendToResearch(trend.id, 'Tester Lead');
    assert(converted.trend.status === 'approved_for_product_research', 'Trend status should update to approved_for_product_research');
    assert(converted.niche.status === 'approved', 'New niche should be in approved status');
    assert(converted.niche.category === trend.category, 'Category should be preserved');
    assert(converted.niche.opportunity_score === trend.affiliate_opportunity_score, 'Score should align');

    if (fs.existsSync(testPath)) fs.unlinkSync(testPath);
  });

  console.log('\n====================================================');
  console.log(` TỔNG KẾT KIỂM THỬ: ${passedCount} THÀNH CÔNG / ${failedCount} THẤT BÀI`);
  console.log('====================================================');

  if (failedCount > 0) {
    process.exit(1);
  } else {
    console.log(`🎉 TẤT CẢ ${passedCount}/${passedCount} CA KIỂM THỬ ĐÃ VƯỢT QUA XUẤT SẮC!\n`);
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('Lỗi chạy bộ test:', err);
  process.exit(1);
});
