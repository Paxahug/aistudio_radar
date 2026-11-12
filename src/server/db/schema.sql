-- SQLite / Cloudflare D1 DDL Schema for Affiliate Intelligence Hub (Phase 1)

CREATE TABLE IF NOT EXISTS niches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  vietnamese_title TEXT NOT NULL,
  category TEXT NOT NULL,
  market TEXT DEFAULT 'VN',
  status TEXT DEFAULT 'discovered',
  opportunity_score REAL DEFAULT 0.0,
  confidence_score REAL DEFAULT 0.0,
  demand_score REAL DEFAULT 0.0,
  growth_score REAL DEFAULT 0.0,
  affiliate_potential_score REAL DEFAULT 0.0,
  competition_score REAL DEFAULT 0.0,
  content_feasibility_score REAL DEFAULT 0.0,
  primary_keywords TEXT NOT NULL, -- JSON array
  target_audiences TEXT NOT NULL, -- JSON array
  top_platforms TEXT NOT NULL,    -- JSON array
  notes TEXT DEFAULT '',
  is_demo INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  niche_id TEXT NOT NULL REFERENCES niches(id),
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL,
  thumbnail_url TEXT DEFAULT '',
  direct_url TEXT DEFAULT '',
  status TEXT DEFAULT 'discovered',
  price_min_vnd REAL,
  price_max_vnd REAL,
  assumed_commission_rate REAL NOT NULL,
  confirmed_commission_rate REAL,
  is_commission_confirmed INTEGER DEFAULT 0,
  eligibility_status TEXT DEFAULT 'unknown',
  sales_volume_estimate TEXT,
  rating REAL,
  review_count INTEGER,
  platforms TEXT NOT NULL, -- JSON array
  opportunity_score REAL DEFAULT 0.0,
  confidence_score REAL DEFAULT 0.0,
  is_demo INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS evidence_sources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  source_type TEXT NOT NULL,
  url TEXT NOT NULL,
  publisher TEXT NOT NULL,
  reliability_rating TEXT NOT NULL,
  snapshot_excerpt TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS evidence_claims (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES evidence_sources(id),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  claim_type TEXT NOT NULL,
  statement TEXT NOT NULL,
  claim_value TEXT NOT NULL,
  confidence TEXT NOT NULL,
  verification_status TEXT DEFAULT 'unverified',
  verified_by TEXT,
  verified_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS research_runs (
  id TEXT PRIMARY KEY,
  run_type TEXT NOT NULL,
  query_keyword TEXT NOT NULL,
  status TEXT DEFAULT 'queued',
  progress_percent INTEGER DEFAULT 0,
  status_log TEXT NOT NULL, -- JSON array
  model_used TEXT NOT NULL,
  tokens_input INTEGER DEFAULT 0,
  tokens_output INTEGER DEFAULT 0,
  estimated_cost_usd REAL DEFAULT 0.0,
  execution_ms INTEGER DEFAULT 0,
  result_entity_id TEXT,
  error_message TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS approval_events (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  reviewer TEXT NOT NULL,
  comment TEXT NOT NULL,
  previous_status TEXT NOT NULL,
  next_status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS content_jobs (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id),
  niche_id TEXT NOT NULL REFERENCES niches(id),
  title TEXT NOT NULL,
  status TEXT DEFAULT 'queued',
  approved_claims TEXT NOT NULL, -- JSON array
  evidence_refs TEXT NOT NULL,   -- JSON array
  target_platform TEXT NOT NULL,
  audience TEXT NOT NULL,
  content_brief TEXT NOT NULL,
  budget_limit_vnd REAL NOT NULL,
  approval_state TEXT DEFAULT 'pre_approved',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS integration_configs (
  id TEXT PRIMARY KEY,
  service_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL,
  configured INTEGER DEFAULT 0,
  endpoint_url TEXT,
  last_health_check TEXT,
  health_message TEXT NOT NULL,
  requires_credentials TEXT NOT NULL -- JSON array
);

CREATE TABLE IF NOT EXISTS cost_events (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  run_id TEXT,
  tokens_input INTEGER,
  tokens_output INTEGER,
  cost_usd REAL NOT NULL,
  cost_vnd REAL NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT NOT NULL,
  user_agent TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- ==========================================
-- PHASE 1.2 — TREND RADAR TABLES
-- ==========================================

CREATE TABLE IF NOT EXISTS trend_sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  platform TEXT NOT NULL,
  market TEXT DEFAULT 'VN',
  feed_url TEXT NOT NULL,
  enabled INTEGER DEFAULT 1,
  category TEXT NOT NULL,
  schedule_interval TEXT DEFAULT '1h',
  reliability_rating TEXT NOT NULL,
  last_collected_at TEXT,
  last_error TEXT,
  records_collected INTEGER DEFAULT 0,
  daily_budget_usd REAL DEFAULT 0.0,
  adapter_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trends (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES trend_sources(id),
  canonical_hash TEXT UNIQUE NOT NULL,
  platform TEXT NOT NULL,
  market TEXT DEFAULT 'VN',
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  snippet TEXT DEFAULT '',
  thumbnail_url TEXT,
  category TEXT NOT NULL,
  raw_metrics TEXT NOT NULL, -- JSON object
  normalized_popularity REAL DEFAULT 0.0,
  velocity_score REAL DEFAULT 0.0,
  engagement_score REAL DEFAULT 0.0,
  content_potential_score REAL DEFAULT 0.0,
  affiliate_opportunity_score REAL DEFAULT 0.0,
  evidence_confidence REAL DEFAULT 0.0,
  filter_layer_passed INTEGER DEFAULT 1,
  potential_categories TEXT NOT NULL, -- JSON array
  recommended_action TEXT DEFAULT '',
  status TEXT DEFAULT 'new',
  is_demo INTEGER DEFAULT 0,
  collected_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trend_topics (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL,
  trend_ids TEXT NOT NULL, -- JSON array
  heat_score REAL DEFAULT 0.0,
  velocity REAL DEFAULT 0.0,
  first_seen TEXT NOT NULL,
  last_updated TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trend_collector_runs (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  source_name TEXT NOT NULL,
  status TEXT NOT NULL,
  items_found INTEGER DEFAULT 0,
  items_deduped INTEGER DEFAULT 0,
  items_passed_filter INTEGER DEFAULT 0,
  duration_ms INTEGER DEFAULT 0,
  error_message TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trend_alerts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  condition_type TEXT NOT NULL,
  threshold REAL NOT NULL,
  channel TEXT NOT NULL,
  webhook_url TEXT,
  enabled INTEGER DEFAULT 1,
  last_triggered_at TEXT,
  created_at TEXT NOT NULL
);

