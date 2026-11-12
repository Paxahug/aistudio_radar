import crypto from 'node:crypto';
import { getRepository, type DatabaseRepository } from '../db/repository.js';
import type { TrendSourceAdapter } from './trend-adapters/base-adapter.js';
import { GoogleTrendsRssAdapter } from './trend-adapters/google-trends-adapter.js';
import { EcommercePublisherFeedAdapter } from './trend-adapters/ecommerce-adapter.js';
import { ThreeLayerTrendFilter } from './trend-filter.js';
import { TrendScoringEngine } from './trend-scoring.js';
import type { TrendRecord, TrendCollectorRun, TrendSource } from '../../types/index.js';

export class TrendRadarManager {
  private repo: DatabaseRepository;
  private adapters = new Map<string, TrendSourceAdapter>();

  constructor(repo?: DatabaseRepository) {
    this.repo = repo || getRepository();

    // Register active collectors
    const gtrends = new GoogleTrendsRssAdapter();
    const ecom = new EcommercePublisherFeedAdapter();
    this.adapters.set(gtrends.id, gtrends);
    this.adapters.set(ecom.id, ecom);
  }

  public getAdapter(sourceId: string): TrendSourceAdapter | undefined {
    return this.adapters.get(sourceId);
  }

  public listRegisteredAdapters(): TrendSourceAdapter[] {
    return Array.from(this.adapters.values());
  }

  /**
   * Executes collection for a single source, applies deduplication,
   * 3-layer filtering, trend scoring, and persistence.
   */
  public async executeCollection(sourceId: string, maxItems = 20): Promise<TrendCollectorRun> {
    const source = this.repo.getTrendSource(sourceId);
    if (!source) {
      throw new Error(`Nguồn xu hướng không tồn tại: ${sourceId}`);
    }

    const adapter = this.adapters.get(sourceId);
    if (!adapter) {
      throw new Error(`Chưa có adapter thu thập cho nguồn: ${source.name} (${sourceId})`);
    }

    const startTime = Date.now();
    let itemsFound = 0;
    let itemsDeduped = 0;
    let itemsPassedFilter = 0;

    try {
      const collectorResult = await adapter.fetchTrends({ max_items: maxItems });
      itemsFound = collectorResult.items.length;

      for (let i = 0; i < collectorResult.items.length; i++) {
        const rawItem = collectorResult.items[i];

        // 1. Generate canonical deduplication hash: SHA-256(source + url + title)
        const canonicalUrl = rawItem.url.split('?')[0].trim().toLowerCase();
        const hashInput = `${source.id}:${canonicalUrl}:${rawItem.title.trim().toLowerCase()}`;
        const canonicalHash = crypto.createHash('sha256').update(hashInput).digest('hex');

        // Check deduplication
        const existingTrend = this.repo.findTrendByHash(canonicalHash);
        if (existingTrend) {
          itemsDeduped++;
          // Update velocity and timestamp if already exists
          this.repo.updateTrend(existingTrend.id, {
            updated_at: new Date().toISOString(),
          });
          continue;
        }

        // 2. Three-Layer Intelligent Filtering
        const filterDecision = await ThreeLayerTrendFilter.evaluateTrend(
          rawItem.title,
          rawItem.snippet || ''
        );

        if (!filterDecision.passed) {
          continue;
        }

        itemsPassedFilter++;

        // 3. Trend Scoring Engine
        const detectedCategory = filterDecision.category || source.category;
        const scores = TrendScoringEngine.scoreTrend(
          rawItem,
          detectedCategory,
          filterDecision.relevanceScore,
          source.reliability_rating
        );

        // 4. Persistence
        this.repo.upsertTrend({
          source_id: source.id,
          canonical_hash: canonicalHash,
          platform: source.platform,
          market: source.market,
          title: rawItem.title,
          url: rawItem.url,
          snippet: rawItem.snippet || '',
          thumbnail_url: rawItem.thumbnail_url,
          category: detectedCategory,
          raw_metrics: {
            traffic: rawItem.approx_traffic,
            rank: i + 1,
            search_volume: rawItem.raw_payload?.search_volume,
            growth_rate: rawItem.raw_payload?.growth_rate,
          },
          normalized_popularity: scores.normalized_popularity,
          velocity_score: scores.velocity_score,
          engagement_score: scores.engagement_score,
          content_potential_score: scores.content_potential_score,
          affiliate_opportunity_score: scores.affiliate_opportunity_score,
          evidence_confidence: scores.evidence_confidence,
          filter_layer_passed: filterDecision.layer,
          potential_categories: scores.potential_categories,
          recommended_action: scores.recommended_action,
          status: scores.affiliate_opportunity_score >= 85 ? 'shortlisted' : 'new',
          is_demo: 0, // Freshly collected live records are flagged 0 (Live)
        });
      }

      // Update source statistics
      this.repo.updateTrendSource(source.id, {
        last_collected_at: new Date().toISOString(),
        last_error: undefined,
        records_collected: (source.records_collected || 0) + itemsPassedFilter,
      });

      // Topic clustering update
      this.reclusterTopics();

      // Check alerts
      this.checkAlerts();

      // Create Run Record
      const runRecord = this.repo.createCollectorRun({
        source_id: source.id,
        source_name: source.name,
        status: 'completed',
        items_found: itemsFound,
        items_deduped: itemsDeduped,
        items_passed_filter: itemsPassedFilter,
        duration_ms: Date.now() - startTime,
      });

      this.repo.addAuditLog(
        'trend_collector_run',
        'trend_source',
        source.id,
        `Thu thập thành công ${itemsPassedFilter} xu hướng mới từ ${source.name} (Bỏ qua ${itemsDeduped} trùng lặp)`
      );

      return runRecord;
    } catch (err) {
      const errMsg = (err as Error).message;
      this.repo.updateTrendSource(source.id, {
        last_error: errMsg,
      });

      const failedRun = this.repo.createCollectorRun({
        source_id: source.id,
        source_name: source.name,
        status: 'failed',
        items_found: itemsFound,
        items_deduped: itemsDeduped,
        items_passed_filter: itemsPassedFilter,
        duration_ms: Date.now() - startTime,
        error_message: errMsg,
      });

      throw new Error(`Thu thập xu hướng thất bại: ${errMsg}`);
    }
  }

  /**
   * Runs collection across all enabled sources
   */
  public async executeAllActiveSources(): Promise<TrendCollectorRun[]> {
    const activeSources = this.repo.listTrendSources().filter((s) => s.enabled);
    const results: TrendCollectorRun[] = [];

    for (const s of activeSources) {
      try {
        const run = await this.executeCollection(s.id);
        results.push(run);
      } catch (err) {
        console.warn(`[TrendRadarManager] Lỗi khi thu thập nguồn ${s.name}:`, (err as Error).message);
      }
    }

    return results;
  }

  /**
   * Topic clustering: groups trends by categories and keyword similarity
   */
  public reclusterTopics(): void {
    const allTrends = this.repo.listTrends();
    const categoryGroups = new Map<string, TrendRecord[]>();

    for (const t of allTrends) {
      const cat = t.category || 'Khác';
      if (!categoryGroups.has(cat)) {
        categoryGroups.set(cat, []);
      }
      categoryGroups.get(cat)!.push(t);
    }

    categoryGroups.forEach((trendList, category) => {
      if (trendList.length === 0) return;

      const avgHeat = Number(
        (trendList.reduce((acc, t) => acc + t.normalized_popularity, 0) / trendList.length).toFixed(1)
      );
      const avgVelocity = Number(
        (trendList.reduce((acc, t) => acc + t.velocity_score, 0) / trendList.length).toFixed(1)
      );

      this.repo.upsertTrendTopic({
        title: `Cụm Chủ Đề: ${category}`,
        summary: `Tổng hợp ${trendList.length} xu hướng đang tăng trưởng mạnh trong ngành hàng ${category} tại thị trường Việt Nam.`,
        category,
        trend_ids: trendList.slice(0, 5).map((t) => t.id),
        heat_score: avgHeat,
        velocity: avgVelocity,
      });
    });
  }

  /**
   * Alert trigger checking
   */
  private checkAlerts(): void {
    const alerts = this.repo.listTrendAlerts().filter((a) => a.enabled);
    const trends = this.repo.listTrends();

    for (const alert of alerts) {
      let triggered = false;
      for (const t of trends) {
        if (alert.condition_type === 'opportunity_gt' && t.affiliate_opportunity_score >= alert.threshold) {
          triggered = true;
          break;
        } else if (alert.condition_type === 'velocity_gt' && t.velocity_score >= alert.threshold) {
          triggered = true;
          break;
        }
      }

      if (triggered) {
        this.repo.updateTrendAlert(alert.id, {
          last_triggered_at: new Date().toISOString(),
        });
      }
    }
  }
}

let radarManagerInstance: TrendRadarManager | null = null;

export function getTrendRadarManager(): TrendRadarManager {
  if (!radarManagerInstance) {
    radarManagerInstance = new TrendRadarManager();
  }
  return radarManagerInstance;
}
