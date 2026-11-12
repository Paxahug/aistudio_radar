# TREND RADAR SUBSYSTEM ARCHITECTURE (PHASE 1.2)

## 1. Sơ Đồ Kiến Trúc Luồng Dữ Liệu (Pipeline Architecture)

```
[ Nguồn Cấp Xu Hướng Hợp Pháp & Công Khai ]
  ├── Google Trends Vietnam RSS (trends.google.com/trending/rss?geo=VN)
  ├── Shopee / TikTok Shop Verified Category Trends Feed
  └── Public RSS / News Consumer Trends Feed
          │
          ▼
[ 1. Trend Collector Adapters ] (TypeScript Clean-Room)
  ├── Phân tích cú pháp RSS/XML/JSON
  ├── Chuẩn hóa trường dữ liệu: Title, URL, PubDate, Snippet, Raw Metrics
  └── Ghi nhận nguồn gốc (Source Provenance & Reliability Grade)
          │
          ▼
[ 2. Data Normalization & Hash Deduplication ]
  ├── Sinh Canonical ID: SHA-256(platform + canonical_url + normalized_title)
  ├── Loại bỏ trùng lặp đối chiếu với SQLite/D1 Cache
  └── Tính toán chỉ số phổ biến chuẩn hóa (Normalized Popularity: 0 - 100)
          │
          ▼
[ 3. Bộ Lọc Thông Minh 3 Tầng (3-Layer Intelligent Filtering) ]
  ├── Layer 1: Rule-Based Exclusion (Lọc từ cấm: chính trị, scandal giải trí, rác)
  ├── Layer 2: Keyword & Niche Relevance (Khớp ngành hàng tiêu dùng, gia dụng, làm đẹp, setup...)
  └── Layer 3: Gemini 3.8 Flash Semantic Evaluation (Chỉ gọi cho bản ghi không chắc chắn, có Cache)
          │
          ▼
[ 4. Topic Clustering & Velocity Tracking ]
  ├── Gom nhóm xu hướng tương đồng thành Cụm Chủ Đề (Topic Clusters)
  ├── Tính vận tốc xu hướng (Velocity Score = ΔRank / ΔTime)
  └── Đánh giá tín hiệu tương tác (Engagement Signals)
          │
          ▼
[ 5. Affiliate Opportunity Scoring (AOS) & Product Linkage ]
  ├── Tiềm năng chuyển đổi thành Sản phẩm Tiếp thị Liên kết (E-Commerce Viability)
  ├── Tách biệt Điểm Cơ Hội Thị Trường (AOS) và Độ Tin Cậy Bằng Chứng (Confidence)
  └── Đề xuất danh mục sản phẩm và ngân sách sản xuất nội dung ước tính
          │
          ▼
[ 6. Persistent Repository & Radar Dashboard ]
  ├── Bảng: trend_sources, trends, trend_topics, trend_collector_runs, trend_alerts
  ├── Giao diện trực quan: Live Feed, Trending Topics, Rising Opportunities, Source Manager
  └── Tích hợp quy trình: Bấm 1 chạm chuyển xu hướng thành "Ngách Khảo Sát" hoặc "Khảo Sát Sản Phẩm"
```

---

## 2. Các Thành Phần Module Hệ Thống

### A. Source Manager & Collector Registry
* Quản lý trạng thái nguồn dữ liệu: `enabled` / `disabled`.
* Cấu hình tham số: `market` (VN, Global), `schedule_interval` (15m, 1h, 6h, 24h), `max_items_per_run`.
* Hỗ trợ kích hoạt thủ công (Manual Trigger) và kiểm tra sức khỏe trực tiếp.

### B. Bộ Lọc 3 Tầng Giảm Thiểu Chi Phí LLM (Cost-Optimized Filter)
* **Layer 1 (Tốc độ < 1ms, Chi phí $0)**: Danh sách loại trừ tĩnh (Blacklist Regex) loại bỏ các tin tức tai nạn, chính trị, scandal showbiz không có tiềm năng thương mại.
* **Layer 2 (Tốc độ < 5ms, Chi phí $0)**: Bộ từ khóa từ điển ngành hàng (Whitelist Whitelist & Category Matching). Bản ghi có điểm khớp cao được thông qua ngay.
* **Layer 3 (Chỉ kích hoạt khi không chắc chắn)**: Gửi mảng rút gọn tiêu đề tới **Gemini 3.8 Flash** với prompt định dạng JSON có kiểm soát chi phí. Sử dụng bộ nhớ đệm (LRU cache) để tránh gọi lại các tiêu đề tương tự.

### C. Công Thức Tính Điểm Cơ Hội Xu Hướng (Affiliate Opportunity Score - AOS)
Một tin tức "hot" không đồng nghĩa với việc kiếm được tiền affiliate. Do đó, điểm cơ hội xu hướng được tính toán dựa trên:
* **Mức độ liên quan ngành hàng (Niche Relevance)**: 25%
* **Khả thi thương mại & có sản phẩm đối soát (E-Commerce Viability)**: 30%
* **Vận tốc lan truyền & Độ nóng (Velocity & Popularity)**: 20%
* **Tính khả thi sáng tạo video ngắn (Content Creation Feasibility)**: 15%
* **Mức độ cạnh tranh (Competition Opportunity)**: 10%

---

## 3. Tương Thích & Tính Nhất Quán Hệ Thống
* Giữ nguyên 100% các thực thể cơ sở dữ liệu Phase 1 (`niches`, `products`, `evidence_claims`, `content_jobs`, `approval_events`).
* Xu hướng sau khi được phê duyệt có thể chuyển đổi mượt mà sang **Niche Research** hoặc tạo ngay **Product Research** mà không cần nhập lại từ khóa.
