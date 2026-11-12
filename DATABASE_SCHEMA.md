# DATABASE SCHEMA SPECIFICATION: AFFILIATE INTELLIGENCE HUB

Tương thích chuẩn: **SQLite 3.x** và **Cloudflare D1**.
Mã nguồn DDL khởi tạo: `src/server/db/schema.sql`.

---

## 1. Danh Sách Các Bảng Dữ Liệu (Entities)

### `niches` (Ngách Thị Trường)
| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả |
| :--- | :--- | :--- | :--- |
| `id` | TEXT (UUID) | PRIMARY KEY | Khóa chính ngách |
| `name` | TEXT | NOT NULL | Tên định danh kỹ thuật |
| `vietnamese_title`| TEXT | NOT NULL | Tên ngách tiếng Việt hiển thị |
| `category` | TEXT | NOT NULL | Ngành hàng (Gia dụng, Mỹ phẩm, Thiết bị...) |
| `market` | TEXT | DEFAULT 'VN' | Thị trường mục tiêu |
| `status` | TEXT | DEFAULT 'discovered' | 'draft', 'discovered', 'analyzed', 'approved', 'rejected' |
| `opportunity_score`| REAL | DEFAULT 0.0 | Điểm cơ hội tổng hợp (0 - 100) |
| `confidence_score` | REAL | DEFAULT 0.0 | Độ tin cậy bằng chứng độc lập (0 - 100%) |
| `demand_score` | REAL | DEFAULT 0.0 | Điểm nhu cầu thị trường (Trọng số 25%) |
| `growth_score` | REAL | DEFAULT 0.0 | Điểm tăng trưởng xu hướng (Trọng số 20%) |
| `affiliate_potential_score` | REAL | DEFAULT 0.0 | Điểm tiềm năng hoa hồng (Trọng số 25%) |
| `competition_score` | REAL | DEFAULT 0.0 | Điểm cơ hội cạnh tranh (Trọng số 15%) |
| `content_feasibility_score` | REAL | DEFAULT 0.0 | Điểm khả thi nội dung (Trọng số 15%) |
| `primary_keywords` | TEXT (JSON Array) | NOT NULL | Danh sách từ khóa người dùng tìm kiếm |
| `target_audiences` | TEXT (JSON Array) | NOT NULL | Nhóm khách hàng tiềm năng |
| `top_platforms` | TEXT (JSON Array) | NOT NULL | Sàn phân phối tối ưu (Shopee, TikTok Shop...) |
| `notes` | TEXT | DEFAULT '' | Phân tích thị trường chuyên sâu |
| `is_demo` | INTEGER (0/1) | DEFAULT 0 | Phân tách dữ liệu mẫu và dữ liệu thật |
| `created_at` | TEXT (ISO-8601) | NOT NULL | Thời điểm khởi tạo |
| `updated_at` | TEXT (ISO-8601) | NOT NULL | Thời điểm cập nhật cuối |

---

### `products` (Sản Phẩm Khảo Sát)
| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả |
| :--- | :--- | :--- | :--- |
| `id` | TEXT (UUID) | PRIMARY KEY | Khóa chính sản phẩm |
| `niche_id` | TEXT | FK -> niches(id) | Ngách trực thuộc |
| `name` | TEXT | NOT NULL | Tên sản phẩm chính thức |
| `brand` | TEXT | NOT NULL | Nhãn hàng / Thương hiệu |
| `category` | TEXT | NOT NULL | Phân loại sản phẩm |
| `thumbnail_url` | TEXT | DEFAULT '' | Ảnh đại diện sản phẩm (nếu có nguồn tin cậy) |
| `direct_url` | TEXT | DEFAULT '' | Link tham khảo gốc |
| `status` | TEXT | DEFAULT 'discovered' | 'discovered', 'verified', 'approved', 'rejected', 'flagged' |
| `price_min_vnd` | REAL | NULLABLE | Giá thấp nhất khảo sát được (VNĐ) |
| `price_max_vnd` | REAL | NULLABLE | Giá cao nhất khảo sát được (VNĐ) |
| `assumed_commission_rate` | REAL | NOT NULL | Mức hoa hồng giả định (% thông thường) |
| `confirmed_commission_rate` | REAL | NULLABLE | Mức hoa hồng đã có bằng chứng niêm yết |
| `is_commission_confirmed` | INTEGER (0/1) | DEFAULT 0 | 1 nếu hoa hồng đã xác thực, 0 nếu là giả định |
| `eligibility_status` | TEXT | DEFAULT 'unknown' | 'eligible', 'requires_approval', 'restricted', 'unknown' |
| `sales_volume_estimate` | TEXT | NULLABLE | Sản lượng bán ước lượng |
| `rating` | REAL | NULLABLE | Điểm đánh giá (1.0 - 5.0) |
| `review_count` | INTEGER | NULLABLE | Lượt đánh giá |
| `platforms` | TEXT (JSON Array) | NOT NULL | Các sàn đang mở bán |
| `opportunity_score` | REAL | DEFAULT 0.0 | Điểm tiềm năng sản phẩm |
| `confidence_score` | REAL | DEFAULT 0.0 | Độ tin cậy dữ liệu sản phẩm |
| `is_demo` | INTEGER (0/1) | DEFAULT 0 | Cờ dữ liệu mẫu |

---

### `evidence_sources` (Nguồn Bằng Chứng)
Lưu trữ các nguồn kiểm định độc lập:
- `id`: UUID
- `title`: Tên báo cáo hoặc trang tham chiếu
- `source_type`: 'search_grounding' | 'marketplace_listing' | 'ad_library' | 'creator_post' | 'report' | 'manual_entry'
- `url`: Địa chỉ nguồn
- `publisher`: Đơn vị công bố (ví dụ: Shopee Analytics, Viện Nghiên Cứu Bán Lẻ VN)
- `reliability_rating`: 'A' (Rất uy tín), 'B' (Tin cậy cao), 'C' (Tham khảo), 'UNVERIFIED' (Chưa kiểm chứng)
- `snapshot_excerpt`: Trích đoạn nội dung chứng minh

---

### `evidence_claims` (Dữ Kiện Bằng Chứng Trích Xuất)
- `id`: UUID
- `source_id`: FK -> evidence_sources(id)
- `entity_type`: 'niche' | 'product'
- `entity_id`: ID của ngách hoặc sản phẩm liên quan
- `claim_type`: 'price' | 'commission' | 'search_demand' | 'growth_trend' | 'conversion' | 'competition'
- `statement`: Nội dung phát biểu dữ kiện
- `claim_value`: Giá trị định lượng (ví dụ: "8.5%", "1.8B views")
- `confidence`: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN'
- `verification_status`: 'verified' | 'unverified' | 'refuted'
- `verified_by`: Người hoặc tài liệu xác thực
- `verified_at`: Thời điểm xác nhận

---

### `research_runs` (Lịch Sử Thực Thi Tác Vụ)
- `id`: UUID
- `run_type`: 'niche_discovery' | 'product_discovery' | 'evidence_deep_dive'
- `query_keyword`: Từ khóa truy vấn
- `status`: 'queued' | 'running' | 'completed' | 'failed' | 'awaiting_approval'
- `progress_percent`: Tiến trình (0-100%)
- `status_log`: Mảng chuỗi ghi nhận từng bước thực thi thời gian thực
- `model_used`: Tên mô hình AI ('gemini-3.8-flash')
- `tokens_input` & `tokens_output`: Số token tiêu thụ
- `estimated_cost_usd`: Chi phí ước tính theo USD
- `execution_ms`: Thời gian xử lý (mili giây)

---

### `approval_events` (Nhật Ký Phê Duyệt)
- `id`: UUID
- `entity_type`: 'niche' | 'product'
- `entity_id`: ID đối tượng
- `action`: 'approved' | 'rejected' | 'bookmarked' | 'investigate_requested'
- `reviewer`: Người duyệt
- `comment`: Lý do hoặc ghi chú chỉ đạo
- `previous_status` -> `next_status`

---

### `content_jobs` (Hợp Đồng Bàn Giao Sản Xuất Nội Dung Phase 2)
- `id`: UUID
- `product_id`: FK -> products(id)
- `niche_id`: FK -> niches(id)
- `title`: Tiêu đề kịch bản / brief
- `status`: 'queued' | 'ready_for_handoff' | 'in_production' | 'completed'
- `approved_claims`: Các dữ kiện đã kiểm định được phép đưa vào nội dung (tránh vi phạm chính sách quảng cáo sàn)
- `evidence_refs`: Danh sách nguồn tham chiếu bằng chứng
- `target_platform`: 'tiktok' | 'youtube_shorts' | 'facebook_reels' | 'blog'
- `target_audience`: Đối tượng người xem
- `content_brief`: Hướng dẫn kịch bản chi tiết
- `budget_limit_vnd`: Ngân sách sản xuất tối đa
- `approval_state`: 'pre_approved' | 'handover_ready'

---

### `integration_configs` & `cost_events` & `audit_logs`
- Quản lý trạng thái các cổng API (Gemini, Shopee, TikTok Shop, Nexus Hub, Content App).
- Hạch toán toàn bộ chi phí token AI và chi phí vận hành.
- Lưu nhật ký kiểm toán không thể xóa nhầm.
