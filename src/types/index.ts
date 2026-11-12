/**
 * Type Definitions for Affiliate Intelligence Hub - Phase 1
 */

export type NicheStatus = 'draft' | 'discovered' | 'analyzed' | 'approved' | 'rejected';
export type ProductStatus = 'discovered' | 'verified' | 'approved' | 'rejected' | 'flagged';
export type EligibilityStatus = 'eligible' | 'requires_approval' | 'restricted' | 'unknown';
export type SourceReliability = 'A' | 'B' | 'C' | 'UNVERIFIED';
export type SourceType = 'search_grounding' | 'marketplace_listing' | 'ad_library' | 'creator_post' | 'report' | 'manual_entry';
export type ClaimType = 'price' | 'commission' | 'search_demand' | 'growth_trend' | 'conversion' | 'competition';
export type ClaimConfidence = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';
export type VerificationStatus = 'verified' | 'unverified' | 'refuted';
export type RunType = 'niche_discovery' | 'product_discovery' | 'evidence_deep_dive';
export type JobStatus = 'queued' | 'running' | 'completed' | 'failed' | 'awaiting_approval';
export type ApprovalAction = 'approved' | 'rejected' | 'bookmarked' | 'investigate_requested';
export type ContentJobStatus = 'queued' | 'ready_for_handoff' | 'in_production' | 'completed';
export type TargetPlatform = 'tiktok' | 'youtube_shorts' | 'facebook_reels' | 'blog';

export interface Niche {
  id: string;
  name: string;
  vietnamese_title: string;
  category: string;
  market: string;
  status: NicheStatus;
  opportunity_score: number; // 0 - 100
  confidence_score: number;  // 0 - 100
  demand_score: number;      // 0 - 100 (25%)
  growth_score: number;      // 0 - 100 (20%)
  affiliate_potential_score: number; // 0 - 100 (25%)
  competition_score: number; // 0 - 100 (15%)
  content_feasibility_score: number; // 0 - 100 (15%)
  primary_keywords: string[];
  target_audiences: string[];
  top_platforms: string[];
  notes: string;
  is_demo: number; // 0 or 1
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  niche_id: string;
  name: string;
  brand: string;
  category: string;
  thumbnail_url?: string;
  direct_url?: string;
  status: ProductStatus;
  price_min_vnd: number | null;
  price_max_vnd: number | null;
  assumed_commission_rate: number; // in percent, e.g. 8.0
  confirmed_commission_rate: number | null; // in percent, e.g. 8.5
  is_commission_confirmed: boolean;
  eligibility_status: EligibilityStatus;
  sales_volume_estimate?: string;
  rating?: number;
  review_count?: number;
  platforms: string[];
  opportunity_score: number;
  confidence_score: number;
  is_demo: number;
  created_at: string;
  updated_at: string;
}

export interface EvidenceSource {
  id: string;
  title: string;
  source_type: SourceType;
  url: string;
  publisher: string;
  reliability_rating: SourceReliability;
  snapshot_excerpt: string;
  created_at: string;
}

export interface EvidenceClaim {
  id: string;
  source_id: string;
  entity_type: 'niche' | 'product';
  entity_id: string;
  claim_type: ClaimType;
  statement: string;
  claim_value: string;
  confidence: ClaimConfidence;
  verification_status: VerificationStatus;
  verified_by?: string;
  verified_at?: string;
  created_at: string;
}

export interface ResearchRun {
  id: string;
  run_type: RunType;
  query_keyword: string;
  status: JobStatus;
  progress_percent: number;
  status_log: string[];
  model_used: string;
  tokens_input: number;
  tokens_output: number;
  estimated_cost_usd: number;
  execution_ms: number;
  result_entity_id?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface ApprovalEvent {
  id: string;
  entity_type: 'niche' | 'product';
  entity_id: string;
  action: ApprovalAction;
  reviewer: string;
  comment: string;
  previous_status: string;
  next_status: string;
  created_at: string;
}

export interface ContentJob {
  id: string;
  product_id: string;
  niche_id: string;
  title: string;
  status: ContentJobStatus;
  approved_claims: string[];
  evidence_refs: string[];
  target_platform: TargetPlatform;
  audience: string;
  content_brief: string;
  budget_limit_vnd: number;
  approval_state: 'pre_approved' | 'handover_ready';
  created_at: string;
  updated_at: string;
}

export interface IntegrationConfig {
  id: string;
  service_name: string;
  display_name: string;
  category: 'ai' | 'marketplace' | 'production' | 'marketing';
  status: 'connected' | 'integration_required' | 'error';
  configured: boolean;
  endpoint_url?: string;
  last_health_check?: string;
  health_message: string;
  requires_credentials: string[];
}

export interface CostEvent {
  id: string;
  category: 'ai_tokens' | 'api_call' | 'research' | 'manual';
  description: string;
  run_id?: string;
  tokens_input?: number;
  tokens_output?: number;
  cost_usd: number;
  cost_vnd: number;
  created_at: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  user_agent: string;
  created_at: string;
}

export interface FinancialSimulationInput {
  impressions: number;
  ctr_percent: number;
  conversion_rate_percent: number;
  average_order_value_vnd: number;
  assumed_commission_rate: number;
  confirmed_commission_rate: number | null;
  video_production_cost_vnd: number;
}

export interface ScenarioResult {
  multiplier: number;
  name: string;
  views: number;
  clicks: number;
  orders: number;
  gmv_vnd: number;
  assumed_commission_vnd: number;
  confirmed_commission_vnd: number | null;
  production_cost_vnd: number;
  net_profit_vnd: number;
  roi_percent: number;
}

export interface FinancialSimulationResult {
  input: FinancialSimulationInput;
  base: ScenarioResult;
  conservative: ScenarioResult;
  optimistic: ScenarioResult;
  is_confirmed_commission: boolean;
}

// ==========================================
// PHASE 1.2 — TREND RADAR INTERFACES
// ==========================================

export type TrendMarket = 'VN' | 'GLOBAL';
export type TrendStatus =
  | 'new'
  | 'shortlisted'
  | 'investigating'
  | 'approved_for_product_research'
  | 'rejected';

export interface TrendSource {
  id: string;
  name: string;
  platform: string; // 'google_trends' | 'shopee_trends' | 'tiktok_creative' | 'consumer_rss'
  market: TrendMarket;
  feed_url: string;
  enabled: boolean;
  category: string;
  schedule_interval: string; // '15m' | '1h' | '6h' | '24h'
  reliability_rating: SourceReliability;
  last_collected_at?: string;
  last_error?: string;
  records_collected: number;
  daily_budget_usd: number;
  adapter_type: string;
  created_at: string;
  updated_at: string;
}

export interface RawTrendItem {
  external_id: string;
  title: string;
  url: string;
  published_at: string;
  snippet?: string;
  approx_traffic?: string;
  thumbnail_url?: string;
  raw_payload?: Record<string, any>;
}

export interface NormalizedTrendItem {
  id: string;
  canonical_hash: string;
  source_id: string;
  platform: string;
  market: TrendMarket;
  title: string;
  url: string;
  snippet: string;
  thumbnail_url?: string;
  category: string;
  raw_metrics: {
    traffic?: string;
    rank?: number;
    search_volume?: number;
    shares?: number;
    growth_rate?: string;
  };
  normalized_popularity: number; // 0 - 100
  collected_at: string;
}

export interface CollectorResult {
  source_id: string;
  status: 'completed' | 'failed';
  items: RawTrendItem[];
  items_count: number;
  execution_ms: number;
  error_message?: string;
}

export interface TrendRecord {
  id: string;
  source_id: string;
  canonical_hash: string;
  platform: string;
  market: TrendMarket;
  title: string;
  url: string;
  snippet: string;
  thumbnail_url?: string;
  category: string;
  raw_metrics: {
    traffic?: string;
    rank?: number;
    search_volume?: number;
    shares?: number;
    growth_rate?: string;
  };
  normalized_popularity: number; // 0 - 100
  velocity_score: number;        // 0 - 100 (tốc độ tăng trưởng thứ hạng/lưu lượng)
  engagement_score: number;      // 0 - 100
  content_potential_score: number;// 0 - 100 (khả thi sản xuất video ngắn)
  affiliate_opportunity_score: number; // 0 - 100 (AOS)
  evidence_confidence: number;   // 0 - 100 (tách biệt độc lập)
  filter_layer_passed: 1 | 2 | 3;
  potential_categories: string[];
  recommended_action: string;
  status: TrendStatus;
  is_demo: number; // 0 or 1
  collected_at: string;
  updated_at: string;
}

export interface TrendTopic {
  id: string;
  title: string;
  summary: string;
  category: string;
  trend_ids: string[];
  heat_score: number; // 0 - 100
  velocity: number;   // 0 - 100
  first_seen: string;
  last_updated: string;
}

export interface TrendCollectorRun {
  id: string;
  source_id: string;
  source_name: string;
  status: 'running' | 'completed' | 'failed';
  items_found: number;
  items_deduped: number;
  items_passed_filter: number;
  duration_ms: number;
  error_message?: string;
  created_at: string;
}

export interface TrendAlert {
  id: string;
  title: string;
  condition_type: 'opportunity_gt' | 'velocity_gt';
  threshold: number;
  channel: 'in_app' | 'webhook' | 'email';
  webhook_url?: string;
  enabled: boolean;
  last_triggered_at?: string;
  created_at: string;
}

