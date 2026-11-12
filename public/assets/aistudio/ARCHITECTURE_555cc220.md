# SYSTEM ARCHITECTURE: AFFILIATE INTELLIGENCE HUB (PHASE 1)

## 1. Tổng Quan Kiến Trúc (Architecture Diagram)

```
[ Client / Browser (React 19 + TypeScript + Tailwind) ]
       │
       │ HTTP / JSON API (REST v1)
       ▼
[ Server (Express on Node.js / server.ts) ]
  ├── [ Route Handlers: /api/v1/* ]
  ├── [ Research Service (Niche & Product Orchestrator) ]
  ├── [ Scoring & Financial Engine (Transparent Weights & Sensitivity) ]
  ├── [ AI Provider Layer (@google/genai Server Adapter) ]
  │      └── Google Gemini 3.8 Flash (Structured JSON, Retries, Cost Calc)
  └── [ Database Repository Pattern (SQLite / D1 Schema Compatible) ]
         └── Disk Persistence: /data/affiliate_hub.json (Atomic Writes)
```

---

## 2. Các Thành Phần Module Cốt Lõi

### A. Repository & Adapter Pattern
- Lưu trữ dữ liệu chuẩn hóa theo các bảng quan hệ SQLite/D1 (`niches`, `products`, `programs`, `affiliate_links`, `evidence_sources`, `evidence_claims`, `research_runs`, `scores`, `approval_events`, `content_jobs`, `integration_configs`, `cost_events`, `audit_logs`).
- Khóa định danh UUID v4 ngẫu nhiên, timestamps ISO-8601 (`created_at`, `updated_at`).
- Hỗ trợ migration tuần tự và cơ chế ghi file an toàn (atomic write via temp file + rename) đảm bảo dữ liệu **hoàn toàn sống sót sau khi khởi động lại server hoặc reload trình duyệt**.

### B. Gemini 3.8 Flash Server Adapter
- **SDK**: `@google/genai` (bản mới nhất).
- **Header xác thực**: `'User-Agent': 'aistudio-build'`.
- **Cơ chế chống lỗi**:
  - Timeout 20,000ms sử dụng `Promise.race()`.
  - Exponential Backoff Retry (thử lại tối đa 2 lần khi gặp lỗi mạng tạm thời).
  - Khung JSON Schema nghiêm ngặt (`responseMimeType: 'application/json'`, `responseSchema`).
- **Bộ đo lường tài chính**:
  - Ghi nhận `tokens_input` ($0.10 / 1M) và `tokens_output` ($0.40 / 1M).
  - Tự động chuyển đổi tỷ giá VNĐ (1 USD = 25.400 VNĐ).
  - Lưu trữ mọi lần gọi vào `cost_events`.

### C. Công Thức Tính Điểm Độc Lập (Dual Scoring System)
1. **Điểm Cơ Hội Ngách (Opportunity Score)**:
   - Nhu cầu tìm kiếm (Demand): **25%**
   - Tiềm năng hoa hồng & chuyển đổi (Affiliate Potential): **25%**
   - Xu hướng tăng trưởng (Growth Trend): **20%**
   - Cơ hội cạnh tranh (Competition Opportunity): **15%**
   - Tính khả thi sản xuất nội dung (Content Feasibility): **15%**
2. **Độ Tin Cậy Bằng Chứng (Evidence Confidence Score)**:
   - Tính toán hoàn toàn tách rời khỏi Điểm Cơ Hội.
   - Thưởng điểm khi có nhiều dữ kiện xác thực từ nguồn Hạng A/B (Shopee Mall, TikTok Insights, Viện nghiên cứu).
   - Phạt điểm nặng khi dữ liệu là UNKNOWN hoặc chưa đối soát.

### D. Máy Trạng Thái Công Việc (Job State Machine)
- `queued` ➔ `running` ➔ `completed` | `failed` | `awaiting_approval`.
- Mọi thay đổi đều được ghi log chi tiết trong `status_log` của tác vụ và `audit_logs` của hệ thống.

---

## 3. Khả Năng Mở Rộng & Hợp Đồng Bàn Giao Tương Lai
- **Nexus Capability Hub**: Sẵn sàng tích hợp thông qua bus sự kiện khi Phase 2 khởi chạy.
- **Content Production App**: Đã hoàn thiện hợp đồng `POST /api/v1/content-jobs` với đầy đủ thông tin:
  - `product_id`, `approved_claims`, `evidence_refs`, `target_platform`, `target_audience`, `content_brief`, `budget_limit_vnd`, `approval_state`.
- **Nguyên tắc Chân Thực (Anti-Fake Policy)**: Không bao giờ giả lập kết nối thành công nếu dịch vụ bên ngoài chưa được cấp credentials thật.
