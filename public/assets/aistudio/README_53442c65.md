# AFFILIATE INTELLIGENCE HUB — GIAI ĐOẠN 1 (PHASE 1)

Nền tảng nghiên cứu ngách và sản phẩm Tiếp thị Liên kết (Affiliate Opportunity Research) thông minh tại thị trường Việt Nam (Shopee, TikTok Shop, Lazada, Accesstrade, MasOffer), thiết kế kiến trúc chuẩn module để tích hợp về sau với **Nexus Capability Hub**, **Content Production App** và **AI Marketing Department**.

---

## 🎯 Mục Tiêu Người Dùng
Hỗ trợ chủ kinh doanh đơn lẻ (Solo Business Owner / Lead Marketer):
1. **Khám phá ngách thị trường tiềm năng tại Việt Nam** với từ khóa, danh mục và dữ liệu cập nhật.
2. **Thẩm định bằng chứng (Evidence Verification)** từ các nguồn độc lập, phân tách rõ giữa điểm cơ hội thị trường và độ tin cậy bằng chứng.
3. **Phân biệt hoa hồng giả định (Assumed Commission) và hoa hồng đã đối soát (Confirmed Commission)**.
4. **Mô phỏng tài chính & độ nhạy (Sensitivity Analysis)** trên số lượt hiển thị, CTR, CVR, AOV thực tế thay vì những cam kết lợi nhuận ảo.
5. **Quy trình phê duyệt (Approval Workflow)**: Chuyển ngách sang nghiên cứu sản phẩm, chuyển sản phẩm đã duyệt sang bàn giao sản xuất nội dung (`/api/v1/content-jobs`).

---

## 🏗️ Kiến Trúc Công Nghệ
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS (phong cách tối giản, tinh tế, tông màu xanh ngọc/emerald, ấm áp, tối ưu trên cả tablet lễ tân/văn phòng và desktop).
- **Backend**: Node.js + Express REST API (`server.ts` tích hợp Vite middleware trong môi trường dev).
- **Database / Storage**: Adapter & Repository Pattern tương thích 100% chuẩn **SQLite / Cloudflare D1**, lưu trữ nguyên tử (atomic persistence) trên đĩa, dữ liệu sống sót qua reload/restart.
- **AI Engine**: Gemini 3.8 Flash thông qua SDK chính thức `@google/genai` (chạy hoàn toàn server-side, bảo mật API Key, cơ chế retry số mũ, timeout, schema validation JSON cấu trúc, tự động tính token và chi phí USD/VNĐ).
- **Security**: Không bao giờ lộ Secret ra client, áp dụng nguyên tắc kiểm tra sức khỏe chân thực (Không bao giờ báo cáo kết nối giả mạo cho các service tương lai).

---

## 🚀 Khởi Chạy Nhanh (Quick Start)

### Cài đặt dependencies:
```bash
npm install
```

### Chạy ứng dụng Full-Stack (Dev):
```bash
npm run dev
# Mở trình duyệt tại http://localhost:3000
```

### Chạy bộ kiểm thử tự động (Unit & Integration Tests):
```bash
npm test
```

### Kiểm tra cú pháp mã nguồn:
```bash
npm run lint
```

### Biên dịch ứng dụng (Production Build):
```bash
npm run build
```

---

## 📂 Danh Sách Tài Liệu Dự Án
- **[ARCHITECTURE.md](./ARCHITECTURE.md)**: Sơ đồ kiến trúc tổng thể, luồng dữ liệu, AI Adapter và trạng thái công việc.
- **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)**: Chi tiết lược đồ SQLite/D1, bảng dữ liệu, khóa ngoại, chỉ mục và migrations.
- **[API_CONTRACTS.md](./API_CONTRACTS.md)**: Đặc tả hợp đồng REST API `/api/v1/*` phiên bản 1.
- **[ENV_EXAMPLE.md](./ENV_EXAMPLE.md)**: Hướng dẫn cấu hình biến môi trường an toàn.
- **[TEST_REPORT.md](./TEST_REPORT.md)**: Báo cáo kết quả kiểm thử tự động (7/7 tests passed).
- **[HANDOVER.md](./HANDOVER.md)**: Báo cáo bàn giao Phase 1, hạng mục hoạt động thực tế, hạng mục cần thông tin xác thực và lộ trình Phase 2.
