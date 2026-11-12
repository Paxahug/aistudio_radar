import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { getRepository } from './src/server/db/repository.js';
import { ResearchService } from './src/server/services/research.js';
import { runFinancialSimulation } from './src/server/services/financial.js';
import { IntegrationsService } from './src/server/services/integrations.js';
import { getTrendRadarManager } from './src/server/services/radar-manager.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createServer() {
  const app = express();
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const isDev = process.env.NODE_ENV !== 'production';

  app.use(express.json());

  const repo = getRepository();
  const researchService = new ResearchService(repo);

  // --- API ROUTES (/api/v1/*) ---

  // Health check
  app.get('/api/v1/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'Affiliate Intelligence Hub - Phase 1',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  // KPI Dashboard Summary
  app.get('/api/v1/summary', (_req: Request, res: Response) => {
    try {
      const summary = repo.getDashboardSummary();
      res.json({ success: true, data: summary });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 1. Niche Research & Discovery
  app.post('/api/v1/research/niches', async (req: Request, res: Response) => {
    try {
      const { keyword, discovery_period, language, force_demo } = req.body;
      if (!keyword || typeof keyword !== 'string' || keyword.trim() === '') {
        return res.status(400).json({ success: false, error: 'Từ khóa ngách không được để trống' });
      }

      const result = await researchService.executeNicheResearch({
        keyword: keyword.trim(),
        discovery_period,
        language,
        force_demo: Boolean(force_demo),
      });

      res.json({
        success: true,
        run_id: result.run.id,
        run: result.run,
        niche: result.niche,
      });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/niches', (req: Request, res: Response) => {
    try {
      const includeDemo = req.query.include_demo !== 'false';
      const niches = repo.listNiches(includeDemo);
      res.json({ success: true, data: niches });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/niches/:id', (req: Request, res: Response) => {
    try {
      const niche = repo.getNicheById(req.params.id);
      if (!niche) {
        return res.status(404).json({ success: false, error: 'Không tìm thấy ngách yêu cầu' });
      }
      res.json({ success: true, data: niche });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 2. Product Research
  app.post('/api/v1/research/products', async (req: Request, res: Response) => {
    try {
      const { niche_id, keyword, force_demo } = req.body;
      if (!niche_id) {
        return res.status(400).json({ success: false, error: 'Mã ngách (niche_id) là bắt buộc' });
      }

      const result = await researchService.executeProductResearch({
        niche_id,
        keyword,
        force_demo: Boolean(force_demo),
      });

      res.json({
        success: true,
        run_id: result.run.id,
        run: result.run,
        products: result.products,
      });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/products', (req: Request, res: Response) => {
    try {
      const nicheId = req.query.niche_id as string | undefined;
      const includeDemo = req.query.include_demo !== 'false';
      const products = repo.listProducts(nicheId, includeDemo);
      res.json({ success: true, data: products });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/products/:id', (req: Request, res: Response) => {
    try {
      const prod = repo.getProductById(req.params.id);
      if (!prod) {
        return res.status(404).json({ success: false, error: 'Không tìm thấy sản phẩm yêu cầu' });
      }
      res.json({ success: true, data: prod });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 3. Evidence Sources & Claims
  app.get('/api/v1/evidence/sources', (_req: Request, res: Response) => {
    try {
      const sources = repo.listEvidenceSources();
      res.json({ success: true, data: sources });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/evidence/claims', (req: Request, res: Response) => {
    try {
      const entityId = req.query.entity_id as string | undefined;
      const claims = repo.listEvidenceClaims(entityId);
      res.json({ success: true, data: claims });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.post('/api/v1/evidence/claims/:id/verify', (req: Request, res: Response) => {
    try {
      const { status, verified_by } = req.body;
      if (status !== 'verified' && status !== 'refuted') {
        return res.status(400).json({ success: false, error: 'Trạng thái xác thực không hợp lệ' });
      }

      const claim = repo.verifyEvidenceClaim(req.params.id, status, verified_by || 'Chuyên viên đối soát');
      if (!claim) {
        return res.status(404).json({ success: false, error: 'Không tìm thấy dữ kiện bằng chứng' });
      }

      res.json({ success: true, data: claim });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 4. Job Management & History
  app.get('/api/v1/jobs', (_req: Request, res: Response) => {
    try {
      const runs = repo.listResearchRuns();
      res.json({ success: true, data: runs });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/jobs/:id', (req: Request, res: Response) => {
    try {
      const run = repo.getResearchRunById(req.params.id);
      if (!run) {
        return res.status(404).json({ success: false, error: 'Không tìm thấy tác vụ' });
      }
      res.json({ success: true, data: run });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 5. Approvals
  app.post('/api/v1/approvals', (req: Request, res: Response) => {
    try {
      const { entity_type, entity_id, action, reviewer, comment } = req.body;
      if (!entity_type || !entity_id || !action) {
        return res.status(400).json({ success: false, error: 'Thiếu thông tin phê duyệt bắt buộc' });
      }

      let currentStatus = 'unknown';
      let nextStatus = action === 'approved' ? 'approved' : action === 'rejected' ? 'rejected' : 'bookmarked';

      if (entity_type === 'niche') {
        const niche = repo.getNicheById(entity_id);
        if (niche) currentStatus = niche.status;
      } else if (entity_type === 'product') {
        const prod = repo.getProductById(entity_id);
        if (prod) currentStatus = prod.status;
      }

      const event = repo.createApprovalEvent({
        entity_type,
        entity_id,
        action,
        reviewer: reviewer || 'Solo Business Owner',
        comment: comment || '',
        previous_status: currentStatus,
        next_status: nextStatus,
      });

      res.json({ success: true, data: event });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/approvals', (req: Request, res: Response) => {
    try {
      const entityId = req.query.entity_id as string | undefined;
      const events = repo.listApprovalEvents(entityId);
      res.json({ success: true, data: events });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 6. Content Jobs (Handoff to Phase 2 Content Production)
  app.post('/api/v1/content-jobs', (req: Request, res: Response) => {
    try {
      const {
        product_id,
        niche_id,
        title,
        approved_claims,
        evidence_refs,
        target_platform,
        audience,
        content_brief,
        budget_limit_vnd,
        approval_state,
      } = req.body;

      if (!product_id || !niche_id || !title || !content_brief) {
        return res.status(400).json({ success: false, error: 'Thiếu thông tin hợp đồng bàn giao nội dung' });
      }

      const job = repo.createContentJob({
        product_id,
        niche_id,
        title,
        status: 'ready_for_handoff',
        approved_claims: approved_claims || [],
        evidence_refs: evidence_refs || [],
        target_platform: target_platform || 'tiktok',
        audience: audience || 'Người tiêu dùng đại chúng',
        content_brief,
        budget_limit_vnd: budget_limit_vnd || 500000,
        approval_state: approval_state || 'handover_ready',
      });

      res.json({ success: true, data: job });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/content-jobs', (req: Request, res: Response) => {
    try {
      const productId = req.query.product_id as string | undefined;
      const jobs = repo.listContentJobs(productId);
      res.json({ success: true, data: jobs });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 7. Financial Calculator & Sensitivity
  app.post('/api/v1/calculator/financial', (req: Request, res: Response) => {
    try {
      const {
        impressions,
        ctr_percent,
        conversion_rate_percent,
        average_order_value_vnd,
        assumed_commission_rate,
        confirmed_commission_rate,
        video_production_cost_vnd,
      } = req.body;

      const result = runFinancialSimulation({
        impressions: Number(impressions) || 50000,
        ctr_percent: Number(ctr_percent) || 2.5,
        conversion_rate_percent: Number(conversion_rate_percent) || 2.0,
        average_order_value_vnd: Number(average_order_value_vnd) || 500000,
        assumed_commission_rate: Number(assumed_commission_rate) || 8.0,
        confirmed_commission_rate: confirmed_commission_rate !== undefined && confirmed_commission_rate !== null ? Number(confirmed_commission_rate) : null,
        video_production_cost_vnd: Number(video_production_cost_vnd) || 600000,
      });

      res.json({ success: true, data: result });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 8. Cost Center
  app.get('/api/v1/costs', (_req: Request, res: Response) => {
    try {
      const summary = repo.getCostSummary();
      const events = repo.listCostEvents();
      res.json({
        success: true,
        summary,
        events,
      });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 9. Integrations & Health Checks
  app.get('/api/v1/integrations', (_req: Request, res: Response) => {
    try {
      const configs = repo.listIntegrations();
      res.json({ success: true, data: configs });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.post('/api/v1/integrations/health-check', (req: Request, res: Response) => {
    try {
      const { service_id } = req.body;
      if (!service_id) {
        return res.status(400).json({ success: false, error: 'Thiếu mã dịch vụ (service_id)' });
      }

      const updated = IntegrationsService.checkServiceHealth(service_id);
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 10. Audit Logs
  app.get('/api/v1/audit-logs', (_req: Request, res: Response) => {
    try {
      const logs = repo.listAuditLogs();
      res.json({ success: true, data: logs });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // 11. Reset Demo Data
  app.post('/api/v1/reset-demo', (_req: Request, res: Response) => {
    try {
      repo.resetToDefaultDemo();
      res.json({ success: true, message: 'Đã khôi phục dữ liệu mẫu chuẩn hóa thành công' });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // ==========================================
  // PHASE 1.2 — TREND RADAR ENDPOINTS
  // ==========================================

  const radarManager = getTrendRadarManager();

  // Get Trends
  app.get('/api/v1/radar/trends', (req: Request, res: Response) => {
    try {
      const market = req.query.market as string | undefined;
      const status = req.query.status as string | undefined;
      const category = req.query.category as string | undefined;
      const minScore = req.query.min_score ? parseFloat(req.query.min_score as string) : undefined;
      const includeDemo = req.query.include_demo !== 'false';

      const trends = repo.listTrends({ market, status, category, minScore, includeDemo });
      res.json({ success: true, data: trends });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.get('/api/v1/radar/trends/:id', (req: Request, res: Response) => {
    try {
      const trend = repo.getTrend(req.params.id);
      if (!trend) {
        return res.status(404).json({ success: false, error: 'Không tìm thấy xu hướng' });
      }
      res.json({ success: true, data: trend });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // Trigger Collection
  app.post('/api/v1/radar/collect', async (req: Request, res: Response) => {
    try {
      const { source_id, max_items } = req.body;
      if (source_id) {
        const run = await radarManager.executeCollection(source_id, max_items || 20);
        res.json({ success: true, run });
      } else {
        const runs = await radarManager.executeAllActiveSources();
        res.json({ success: true, runs });
      }
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // Trend Sources
  app.get('/api/v1/radar/sources', (_req: Request, res: Response) => {
    try {
      const sources = repo.listTrendSources();
      res.json({ success: true, data: sources });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.post('/api/v1/radar/sources/:id/toggle', (req: Request, res: Response) => {
    try {
      const source = repo.getTrendSource(req.params.id);
      if (!source) {
        return res.status(404).json({ success: false, error: 'Không tìm thấy nguồn' });
      }
      const updated = repo.updateTrendSource(req.params.id, { enabled: !source.enabled });
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.post('/api/v1/radar/sources/:id/test', async (req: Request, res: Response) => {
    try {
      const adapter = radarManager.getAdapter(req.params.id);
      if (!adapter) {
        return res.status(404).json({ success: false, error: 'Chưa hỗ trợ adapter cho nguồn này' });
      }
      const health = await adapter.healthCheck();
      res.json({ success: true, data: health });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.put('/api/v1/radar/sources/:id', (req: Request, res: Response) => {
    try {
      const { category, schedule_interval, daily_budget_usd, enabled, market } = req.body;
      const updated = repo.updateTrendSource(req.params.id, {
        category,
        schedule_interval,
        daily_budget_usd,
        enabled,
        market,
      });
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Không tìm thấy nguồn' });
      }
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // Trend Topics
  app.get('/api/v1/radar/topics', (_req: Request, res: Response) => {
    try {
      const topics = repo.listTrendTopics();
      res.json({ success: true, data: topics });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // Approve Trend to Niche / Product Research
  app.post('/api/v1/radar/trends/:id/approve-to-research', (req: Request, res: Response) => {
    try {
      const { reviewer } = req.body;
      const result = repo.approveTrendToResearch(req.params.id, reviewer || 'Solo Business Owner');
      res.json({
        success: true,
        message: 'Đã phê duyệt và chuyển đổi xu hướng sang ngách khảo sát thành công',
        trend: result.trend,
        niche: result.niche,
      });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // Collector Runs
  app.get('/api/v1/radar/collector-runs', (_req: Request, res: Response) => {
    try {
      const runs = repo.listCollectorRuns();
      res.json({ success: true, data: runs });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // Alerts
  app.get('/api/v1/radar/alerts', (_req: Request, res: Response) => {
    try {
      const alerts = repo.listTrendAlerts();
      res.json({ success: true, data: alerts });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.post('/api/v1/radar/alerts', (req: Request, res: Response) => {
    try {
      const { title, condition_type, threshold, channel, webhook_url } = req.body;
      if (!title || !condition_type || threshold === undefined) {
        return res.status(400).json({ success: false, error: 'Thiếu thông số cảnh báo bắt buộc' });
      }
      const alert = repo.createTrendAlert({
        title,
        condition_type,
        threshold: Number(threshold),
        channel: channel || 'in_app',
        webhook_url,
        enabled: true,
      });
      res.json({ success: true, data: alert });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  app.post('/api/v1/radar/alerts/:id/toggle', (req: Request, res: Response) => {
    try {
      const alerts = repo.listTrendAlerts();
      const alert = alerts.find((a) => a.id === req.params.id);
      if (!alert) {
        return res.status(404).json({ success: false, error: 'Không tìm thấy cảnh báo' });
      }
      const updated = repo.updateTrendAlert(req.params.id, { enabled: !alert.enabled });
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: (err as Error).message });
    }
  });

  // --- VITE MIDDLEWARE IN DEV OR STATIC IN PROD ---
  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[Affiliate Intelligence Hub] Server running at http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('[Affiliate Intelligence Hub] Fatal server error:', err);
  process.exit(1);
});
