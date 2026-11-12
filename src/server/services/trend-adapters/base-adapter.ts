import type { CollectorResult, RawTrendItem } from '../../../types/index.js';

export interface TrendSourceAdapter {
  id: string;
  name: string;
  platform: string;
  market: 'VN' | 'GLOBAL';
  reliability_rating: 'A' | 'B' | 'C' | 'UNVERIFIED';

  fetchTrends(options?: {
    max_items?: number;
    category?: string;
  }): Promise<CollectorResult>;

  healthCheck(): Promise<{
    status: 'ok' | 'error';
    latency_ms: number;
    message: string;
  }>;
}
