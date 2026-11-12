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
  FinancialSimulationInput,
  FinancialSimulationResult,
  TrendRecord,
  TrendSource,
  TrendTopic,
  TrendCollectorRun,
  TrendAlert,
} from '../types/index.js';

const API_BASE = '/api/v1';

async function handleResponse<T>(res: globalThis.Response): Promise<T> {
  if (!res.ok) {
    let errMessage = `HTTP error ${res.status}`;
    try {
      const json = await res.json();
      if (json && json.error) errMessage = json.error;
    } catch {
      // ignore
    }
    throw new Error(errMessage);
  }
  return res.json();
}

export const api = {
  // Summary
  getSummary: async () => {
    return handleResponse<{
      success: boolean;
      data: {
        total_niches: number;
        approved_niches: number;
        niche_approval_rate: number;
        total_products: number;
        approved_products: number;
        total_claims: number;
        verified_claims: number;
        claim_verification_rate: number;
        total_content_jobs: number;
        ready_content_jobs: number;
        costs: {
          total_runs: number;
          total_tokens_input: number;
          total_tokens_output: number;
          total_cost_usd: number;
          total_cost_vnd: number;
          exchange_rate: number;
        };
      };
    }>(await fetch(`${API_BASE}/summary`));
  },

  // Niches
  getNiches: async (includeDemo = true) => {
    return handleResponse<{ success: boolean; data: Niche[] }>(
      await fetch(`${API_BASE}/niches?include_demo=${includeDemo}`)
    );
  },

  getNicheById: async (id: string) => {
    return handleResponse<{ success: boolean; data: Niche }>(
      await fetch(`${API_BASE}/niches/${id}`)
    );
  },

  researchNiche: async (payload: { keyword: string; discovery_period?: string; force_demo?: boolean }) => {
    return handleResponse<{
      success: boolean;
      run_id: string;
      run: ResearchRun;
      niche: Niche;
    }>(
      await fetch(`${API_BASE}/research/niches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
  },

  // Products
  getProducts: async (nicheId?: string, includeDemo = true) => {
    const url = nicheId
      ? `${API_BASE}/products?niche_id=${nicheId}&include_demo=${includeDemo}`
      : `${API_BASE}/products?include_demo=${includeDemo}`;
    return handleResponse<{ success: boolean; data: Product[] }>(await fetch(url));
  },

  getProductById: async (id: string) => {
    return handleResponse<{ success: boolean; data: Product }>(
      await fetch(`${API_BASE}/products/${id}`)
    );
  },

  researchProducts: async (payload: { niche_id: string; keyword?: string; force_demo?: boolean }) => {
    return handleResponse<{
      success: boolean;
      run_id: string;
      run: ResearchRun;
      products: Product[];
    }>(
      await fetch(`${API_BASE}/research/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
  },

  // Evidence
  getEvidenceSources: async () => {
    return handleResponse<{ success: boolean; data: EvidenceSource[] }>(
      await fetch(`${API_BASE}/evidence/sources`)
    );
  },

  getEvidenceClaims: async (entityId?: string) => {
    const url = entityId
      ? `${API_BASE}/evidence/claims?entity_id=${entityId}`
      : `${API_BASE}/evidence/claims`;
    return handleResponse<{ success: boolean; data: EvidenceClaim[] }>(await fetch(url));
  },

  verifyClaim: async (id: string, status: 'verified' | 'refuted', verifiedBy = 'Chuyên viên đối soát') => {
    return handleResponse<{ success: boolean; data: EvidenceClaim }>(
      await fetch(`${API_BASE}/evidence/claims/${id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, verified_by: verifiedBy }),
      })
    );
  },

  // Approvals
  getApprovals: async (entityId?: string) => {
    const url = entityId ? `${API_BASE}/approvals?entity_id=${entityId}` : `${API_BASE}/approvals`;
    return handleResponse<{ success: boolean; data: ApprovalEvent[] }>(await fetch(url));
  },

  submitApproval: async (payload: {
    entity_type: 'niche' | 'product';
    entity_id: string;
    action: 'approved' | 'rejected' | 'bookmarked' | 'investigate_requested';
    reviewer?: string;
    comment: string;
  }) => {
    return handleResponse<{ success: boolean; data: ApprovalEvent }>(
      await fetch(`${API_BASE}/approvals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
  },

  // Content Jobs (Phase 2 handoff)
  getContentJobs: async (productId?: string) => {
    const url = productId ? `${API_BASE}/content-jobs?product_id=${productId}` : `${API_BASE}/content-jobs`;
    return handleResponse<{ success: boolean; data: ContentJob[] }>(await fetch(url));
  },

  createContentJob: async (payload: {
    product_id: string;
    niche_id: string;
    title: string;
    approved_claims: string[];
    evidence_refs: string[];
    target_platform: string;
    audience: string;
    content_brief: string;
    budget_limit_vnd: number;
    approval_state?: string;
  }) => {
    return handleResponse<{ success: boolean; data: ContentJob }>(
      await fetch(`${API_BASE}/content-jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
  },

  // Financial Calculator
  calculateFinancial: async (payload: FinancialSimulationInput) => {
    return handleResponse<{ success: boolean; data: FinancialSimulationResult }>(
      await fetch(`${API_BASE}/calculator/financial`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
  },

  // Runs & Jobs
  getJobs: async () => {
    return handleResponse<{ success: boolean; data: ResearchRun[] }>(
      await fetch(`${API_BASE}/jobs`)
    );
  },

  getJobById: async (id: string) => {
    return handleResponse<{ success: boolean; data: ResearchRun }>(
      await fetch(`${API_BASE}/jobs/${id}`)
    );
  },

  // Costs
  getCosts: async () => {
    return handleResponse<{
      success: boolean;
      summary: {
        total_runs: number;
        total_tokens_input: number;
        total_tokens_output: number;
        total_cost_usd: number;
        total_cost_vnd: number;
        exchange_rate: number;
      };
      events: CostEvent[];
    }>(await fetch(`${API_BASE}/costs`));
  },

  // Integrations
  getIntegrations: async () => {
    return handleResponse<{ success: boolean; data: IntegrationConfig[] }>(
      await fetch(`${API_BASE}/integrations`)
    );
  },

  checkIntegrationHealth: async (serviceId: string) => {
    return handleResponse<{ success: boolean; data: IntegrationConfig }>(
      await fetch(`${API_BASE}/integrations/health-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: serviceId }),
      })
    );
  },

  // Audit Logs
  getAuditLogs: async () => {
    return handleResponse<{ success: boolean; data: AuditLog[] }>(
      await fetch(`${API_BASE}/audit-logs`)
    );
  },

  // Reset Demo
  resetDemo: async () => {
    return handleResponse<{ success: boolean; message: string }>(
      await fetch(`${API_BASE}/reset-demo`, { method: 'POST' })
    );
  },

  // ==========================================
  // PHASE 1.2 — TREND RADAR API METHODS
  // ==========================================

  getRadarTrends: async (params?: {
    market?: string;
    status?: string;
    category?: string;
    min_score?: number;
    include_demo?: boolean;
  }) => {
    const query = new URLSearchParams();
    if (params?.market) query.set('market', params.market);
    if (params?.status) query.set('status', params.status);
    if (params?.category) query.set('category', params.category);
    if (params?.min_score !== undefined) query.set('min_score', String(params.min_score));
    if (params?.include_demo !== undefined) query.set('include_demo', String(params.include_demo));

    return handleResponse<{ success: boolean; data: TrendRecord[] }>(
      await fetch(`${API_BASE}/radar/trends?${query.toString()}`)
    );
  },

  getRadarTrendById: async (id: string) => {
    return handleResponse<{ success: boolean; data: TrendRecord }>(
      await fetch(`${API_BASE}/radar/trends/${id}`)
    );
  },

  triggerRadarCollect: async (sourceId?: string, maxItems = 20) => {
    return handleResponse<{ success: boolean; run?: TrendCollectorRun; runs?: TrendCollectorRun[] }>(
      await fetch(`${API_BASE}/radar/collect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_id: sourceId, max_items: maxItems }),
      })
    );
  },

  getRadarSources: async () => {
    return handleResponse<{ success: boolean; data: TrendSource[] }>(
      await fetch(`${API_BASE}/radar/sources`)
    );
  },

  toggleRadarSource: async (id: string) => {
    return handleResponse<{ success: boolean; data: TrendSource }>(
      await fetch(`${API_BASE}/radar/sources/${id}/toggle`, { method: 'POST' })
    );
  },

  testRadarSource: async (id: string) => {
    return handleResponse<{ success: boolean; data: { status: 'ok' | 'error'; latency_ms: number; message: string } }>(
      await fetch(`${API_BASE}/radar/sources/${id}/test`, { method: 'POST' })
    );
  },

  updateRadarSource: async (id: string, payload: Partial<TrendSource>) => {
    return handleResponse<{ success: boolean; data: TrendSource }>(
      await fetch(`${API_BASE}/radar/sources/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
  },

  getRadarTopics: async () => {
    return handleResponse<{ success: boolean; data: TrendTopic[] }>(
      await fetch(`${API_BASE}/radar/topics`)
    );
  },

  approveRadarTrendToResearch: async (id: string, reviewer?: string) => {
    return handleResponse<{
      success: boolean;
      message: string;
      trend: TrendRecord;
      niche: any;
    }>(
      await fetch(`${API_BASE}/radar/trends/${id}/approve-to-research`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewer }),
      })
    );
  },

  getRadarCollectorRuns: async () => {
    return handleResponse<{ success: boolean; data: TrendCollectorRun[] }>(
      await fetch(`${API_BASE}/radar/collector-runs`)
    );
  },

  getRadarAlerts: async () => {
    return handleResponse<{ success: boolean; data: TrendAlert[] }>(
      await fetch(`${API_BASE}/radar/alerts`)
    );
  },

  createRadarAlert: async (payload: {
    title: string;
    condition_type: string;
    threshold: number;
    channel: string;
    webhook_url?: string;
  }) => {
    return handleResponse<{ success: boolean; data: TrendAlert }>(
      await fetch(`${API_BASE}/radar/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    );
  },

  toggleRadarAlert: async (id: string) => {
    return handleResponse<{ success: boolean; data: TrendAlert }>(
      await fetch(`${API_BASE}/radar/alerts/${id}/toggle`, { method: 'POST' })
    );
  },
};
