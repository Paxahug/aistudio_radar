# API CONTRACTS SPECIFICATION: AFFILIATE INTELLIGENCE HUB (v1)

Tất cả các endpoint thuộc phiên bản 1 được tiền tố tại: `/api/v1/*`.
Định dạng dữ liệu: JSON `application/json`.

---

## 1. Nghiên Cứu Ngách (Niche Research)

### `POST /api/v1/research/niches`
Khởi tạo tác vụ nghiên cứu ngách tiềm năng.

**Request Body:**
```json
{
  "keyword": "bàn ghế công thái học",
  "discovery_period": "last_30_days",
  "language": "vi",
  "force_demo": false
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "run_id": "c88b2f90-1c94-4d8b-967b-123456789abc",
  "run": {
    "id": "c88b2f90-1c94-4d8b-967b-123456789abc",
    "run_type": "niche_discovery",
    "status": "completed",
    "progress_percent": 100,
    "model_used": "gemini-3.8-flash",
    "tokens_input": 1840,
    "tokens_output": 620,
    "estimated_cost_usd": 0.00043,
    "execution_ms": 3150
  },
  "niche": {
    "id": "niche-uuid",
    "vietnamese_title": "Nội thất & Bàn ghế Công thái học Home Office",
    "category": "Nội thất & Làm việc",
    "opportunity_score": 87.5,
    "confidence_score": 88.0,
    "demand_score": 89,
    "growth_score": 92,
    "affiliate_potential_score": 86,
    "competition_score": 80,
    "content_feasibility_score": 90,
    "primary_keywords": ["ghế công thái học", "bàn nâng hạ thông minh"],
    "top_platforms": ["TikTok Shop", "Shopee"]
  }
}
```

---

## 2. Nghiên Cứu Sản Phẩm (Product Research)

### `POST /api/v1/research/products`
Khởi tạo tác vụ tìm kiếm và kiểm định sản phẩm cho một ngách đã duyệt.

**Request Body:**
```json
{
  "niche_id": "niche-01-ergonomic",
  "keyword": "ghế công thái học dưới 5 triệu",
  "force_demo": false
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "run_id": "job-uuid",
  "products": [
    {
      "id": "prod-uuid",
      "name": "Ghế Công Thái Học Sihoo M57 Chống Đau Lưng",
      "brand": "Sihoo",
      "price_min_vnd": 3890000,
      "price_max_vnd": 4250000,
      "assumed_commission_rate": 8.0,
      "confirmed_commission_rate": 8.5,
      "is_commission_confirmed": true,
      "eligibility_status": "eligible",
      "confidence_score": 92.0,
      "opportunity_score": 89.0
    }
  ]
}
```

---

## 3. Quản Lý Tác Vụ (Job Status & History)

### `GET /api/v1/jobs/:id`
Truy vấn tiến trình, chi phí và nhật ký thực thi của một tác vụ cụ thể.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "job-uuid",
    "run_type": "niche_discovery",
    "status": "completed",
    "progress_percent": 100,
    "status_log": [
      "[10:00:01] Khởi tạo tác vụ",
      "[10:00:04] Gemini 3.8 Flash trích xuất dữ kiện",
      "[10:00:08] Hoàn tất tính điểm cơ hội"
    ],
    "tokens_input": 1840,
    "tokens_output": 620,
    "estimated_cost_usd": 0.00043,
    "execution_ms": 3200
  }
}
```

---

## 4. Quy Trình Phê Duyệt (Approval Workflow)

### `POST /api/v1/approvals`
**Request Body:**
```json
{
  "entity_type": "niche",
  "entity_id": "niche-01-ergonomic",
  "action": "approved",
  "comment": "Ngách biên độ hoa hồng cao và nhu cầu làm việc tại nhà đang tăng mạnh.",
  "reviewer": "Solo Business Owner"
}
```

---

## 5. Bàn Giao Sản Xuất Nội Dung (Content Production Job Handoff)

### `POST /api/v1/content-jobs`
Hợp đồng dữ liệu chuyển giao sang ứng dụng Content Production ở Phase 2.

**Request Body:**
```json
{
  "product_id": "prod-01-sihoo-m57",
  "approved_claims": [
    "Hoa hồng 8.5% xác thực Shopee Mall",
    "Chất liệu lưới vân rồng thoáng mát 4 mùa"
  ],
  "evidence_refs": ["src-01-shopee-vietnam"],
  "target_platform": "tiktok",
  "audience": "Dân IT và kế toán văn phòng ngồi trên 8 tiếng/ngày",
  "content_brief": "Video 45s: 3 sai lầm khiến bạn đau thắt lưng khi ngồi làm việc và cách chỉnh Sihoo M57",
  "budget_limit": 800000,
  "approval_state": "handover_ready"
}
```

---

## 6. Chi Phí & Tài Chính (Cost Center & Sensitivity)

### `GET /api/v1/costs`
Tổng hợp toàn bộ chi phí token AI và các chi phí khác.

### `POST /api/v1/calculator/financial`
Mô phỏng doanh thu và ma trận độ nhạy dựa trên các giả định thực tế:
- `impressions`: Lượt xem ước tính
- `ctr_percent`: Tỷ lệ nhấp chuột vào link
- `conversion_rate_percent`: Tỷ lệ chốt đơn mua hàng
- `average_order_value_vnd`: Giá trị đơn hàng trung bình
- `assumed_commission_rate` & `confirmed_commission_rate`

---

## 7. Trạng Thái Tích Hợp (Integrations & Health Checks)

### `GET /api/v1/integrations`
Danh sách dịch vụ: Gemini API, Nexus Hub, Content App, Marketing Agent, Shopee API, TikTok Shop API.

### `POST /api/v1/integrations/health-check`
Kiểm tra kết nối chân thực. Nếu là dịch vụ tương lai chưa cấu hình secret thật, hệ thống sẽ trả về trạng thái `integration_required` với thông báo minh bạch, **tuyệt đối không giả mạo trạng thái đã kết nối**.
