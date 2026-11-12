# SOURCE ADAPTER CONTRACT SPECIFICATION (v1)

Tài liệu này định nghĩa giao diện chuẩn (Standard Interface Contract) cho tất cả các bộ thu thập xu hướng (Trend Collector Adapters) trong hệ thống Affiliate Intelligence Hub.

---

## 1. Giao Diện TypeScript (TypeScript Interface)

```typescript
export interface RawTrendItem {
  external_id: string;        // ID gốc từ nguồn (hoặc URL hash)
  title: string;              // Tiêu đề xu hướng
  url: string;                // Liên kết nguồn chính thức
  published_at: string;       // ISO-8601 timestamp
  snippet?: string;           // Đoạn mô tả trích yếu
  approx_traffic?: string;    // Ví dụ: '50K+', '100K+'
  thumbnail_url?: string;     // Ảnh minh họa nếu có
  raw_payload?: Record<string, any>; // Dữ liệu thô đối soát
}

export interface NormalizedTrendItem {
  id: string;                 // Canonical UUID v4
  canonical_hash: string;     // SHA-256(source_id + url + title)
  source_id: string;
  platform: string;           // 'google_trends', 'tiktok', 'shopee', 'rss'
  market: 'VN' | 'GLOBAL';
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
```

---

## 2. Quy Tắc Chuẩn Hóa & Đối Soát Bắt Buộc (Mandatory Rules)

1. **Chuẩn hóa liên kết (Canonical URL)**:
   * Loại bỏ các tham số tracking như `utm_source`, `utm_medium`, `fbclid`, `sp_source` trước khi tạo hash định danh.
2. **Không so sánh trực tiếp chỉ số thô khác sàn (Normalized Metrics Only)**:
   * Số lượt tìm kiếm trên Google Trends (`50K+ searches`) có ý nghĩa hành vi khác với số lượt xem hashtag trên TikTok (`2.4B views`).
   * Phải quy đổi về thang điểm chuẩn hóa `normalized_popularity` (0 - 100) dựa trên phân vị nội bộ của từng nguồn trước khi tổng hợp.
3. **Phòng vệ lỗi mạng (Fault Tolerance & Timeout)**:
   * Tất cả các cuộc gọi HTTP mạng ngoài phải được gán `AbortController` timeout tối đa 12.000ms.
   * Nếu nguồn gặp lỗi mạng hoặc bị hạn chế IP, trả về `status: 'failed'` có thông điệp minh bạch, không làm sập tiến trình server.
