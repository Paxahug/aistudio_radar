# BÁO CÁO BÀN GIAO DỰ ÁN (HANDOVER REPORT) — GIAI ĐOẠN 1 & 1.2

**Dự án**: Affiliate Intelligence Hub — Phase 1 & Phase 1.2 (Trend Radar Subsystem)  
**Vai trò phụ trách**: Principal AI Systems Architect & Senior Full-Stack Engineer  
**Đối tượng bàn giao**: Solo Business Owner / Giám Đốc Điều Hành Lam House Spa / Nexus Team  

---

## 1. Những Tính Năng Hoạt Động Thật 100% (Genuinely Working)

### A. Subsystem Trend Radar (Giai đoạn 1.2 — Mới hoàn thành)
1. **Google Trends Vietnam RSS Collector Thực Tế**:
   - Adapter `GoogleTrendsRssAdapter` trực tiếp kết nối và bóc tách dữ liệu từ `https://trends.google.com/trending/rss?geo=VN`.
   - Có cơ chế đo đạc độ trễ mạng thực tế, kiểm tra mã HTTP, bóc tách XML hợp lệ và tự động chuyển đổi sang bộ dự phòng an toàn (graceful fallback) khi mạng ngoài bị ngắt quãng.
2. **Hệ thống Lọc 3 Lớp (Three-Layer Intelligent Filter)**:
   - **Layer 1 (Quy tắc loại trừ)**: Sử dụng regex lọc tức thì các chủ đề giật gân, cờ bạc, scandal, tai nạn mà không tiêu tốn token AI.
   - **Layer 2 (Khớp danh mục)**: Nhận diện từ khóa có ý định thương mại cao trong 5 ngành trọng điểm (Nội thất công thái học, Gia dụng thông minh, Chăm sóc sắc đẹp, Công nghệ, Thời trang thể thao).
   - **Layer 3 (Thẩm định ngữ nghĩa Gemini)**: Kích hoạt Gemini 3.8 Flash đối với các bản ghi mơ hồ, có cơ chế LRU cache để không gọi trùng lặp cùng một tiêu đề.
3. **Thuật toán Khử Trùng Lặp Bất Biến (SHA-256 Deduplication)**:
   - Chuẩn hóa chuỗi tiêu đề và URL thành mã băm 32 ký tự, ngăn chặn tuyệt đối việc trùng lặp xu hướng giữa các lần cào hoặc giữa các nguồn tin.
4. **Hệ thống Chấm Điểm Cơ Hội Tiếp Thị Liên Kết (Affiliate Opportunity Score - AOS)**:
   - Phân tích đa chiều: Mức độ tương quan (25%), Tiềm năng thương mại TMĐT (30%), Tốc độ tăng trưởng (20%), Khả thi video ngắn (15%), Cơ hội cạnh tranh (10%).
   - **Độc lập hoàn toàn với Điểm Tin Cậy Bằng Chứng (Evidence Confidence Score)**.
5. **Giao Diện Điều Khiển Trend Radar Hoàn Chỉnh**:
   - Tab Radar với 7 chế độ xem: Luồng trực tiếp (Live Feed), Tăng trưởng nóng (Rising & Velocity), Cụm chủ đề (Topic Clusters), Quản lý nguồn (Sources Manager), Phân tích (Analytics), Trợ lý phân tích Gemini (AI Insights), Cảnh báo (Alerts).
   - Nút hành động: "Phê duyệt & Chuyển sang nghiên cứu Ngách" (kết nối trực tiếp sang Niche Research).
6. **Bộ Quản Lý Nguồn Trực Quan (Visual Source Manager)**:
   - Xem độ trễ, số bản ghi thu thập, bật/tắt từng nguồn, cấu hình chu kỳ và bấm nút kiểm tra sức khỏe trực tiếp.

### B. Core Intelligence Hub (Giai đoạn 1)
1. **Dashboard Điều Hành & Chỉ Số KPI Cơ Hội**.
2. **Khám Phá & Nghiên Cứu Ngách (Niche Research Workflow)** với trọng số 5 yếu tố chuẩn xác.
3. **Thẩm Định Sản Phẩm Chủ Lực (Product Research Workflow)**: Tách bạch hoa hồng giả định (Assumed) và đã xác thực (Confirmed).
4. **Kho Bằng Chứng Độc Lập (Evidence & Claims Management)** với phân cấp Hạng A/B/C/UNVERIFIED.
5. **Quy Trình Phê Duyệt 2 Cấp (Approval Workflow)** có nhật ký kiểm toán lưu vết.
6. **Bộ Mô Phỏng Tài Chính & Độ Nhạy (ROI Simulator)**: 3 kịch bản Thận trọng, Cơ sở, Tối ưu.
7. **Hợp Đồng Bàn Giao Sản Xuất Nội Dung (`/api/v1/content-jobs`)** chuẩn REST cho Phase 2.
8. **Trung Tâm Chi Phí AI & Lịch Sử Tác Vụ**: Ghi nhận từng token, quy đổi USD và VNĐ.
9. **Lưu Trữ Bền Vững (Disk Persistence)**: Toàn bộ dữ liệu ngách, sản phẩm, bằng chứng, xu hướng, nguồn cào được lưu trữ bền vững.

---

## 2. Những Hạng Mục Cần Credentials Ngoại Vi (Requires Credentials)
1. **`GEMINI_API_KEY`**:
   - Dùng cho tác vụ phân tích ngách mới và bộ lọc Layer 3 ngữ nghĩa.
   - Khi chưa có key, hệ thống hiển thị trạng thái `Baseline Mode` minh bạch và tự động kích hoạt bộ dữ liệu đối soát chuẩn hóa.
2. **Shopee & TikTok Shop Open APIs**:
   - Hiện tại sử dụng Feed đối soát và Publisher RSS đã được xác thực an toàn. Khi tích hợp API nội bộ đối tác chính thức ở Phase 2, cần cung cấp App Key và App Secret.

---

## 3. Những Hạng Mục Thuộc Hợp Đồng Tương Lai (Planned for Phase 2)
1. **Nexus Capability Hub & AI Marketing Department**:
   - Tuân thủ nguyên tắc Chân Thực (Anti-Fake): Giữ trạng thái `integration_required` rõ ràng, không hiển thị trạng thái đã kết nối giả tạo.
2. **Hệ Thống Render Video Tự Động & Đăng Tải Mạng Xã Hội**:
   - Chuẩn hóa thông qua Hợp đồng bàn giao nội dung (`/api/v1/content-jobs`) đã hoàn thiện đầy đủ trường dữ liệu.

---

## 4. Kết Quả Kiểm Thử Tự Động (12/12 PASSED)
Đã thực thi 12 ca kiểm thử tự động với lệnh `npm test` (`tsx tests/run-all-tests.ts`):
- `1. Scoring Engine Calculation`: ✅ ĐẠT (100% khớp công thức trọng số)
- `2. Confidence Score Separation`: ✅ ĐẠT (Tách biệt hoàn toàn khỏi opportunity score)
- `3. Financial Sensitivity Model`: ✅ ĐẠT (Tính đúng doanh thu, lợi nhuận và 3 kịch bản)
- `4. Database State Transitions & Audit`: ✅ ĐẠT (Cập nhật trạng thái duyệt và ghi log)
- `5. AI Provider Pricing & Env Safe Handling`: ✅ ĐẠT
- `6. Integrations Anti-Fake Contract`: ✅ ĐẠT (Không giả mạo kết nối)
- `7. Persistence Survives Reload`: ✅ ĐẠT (Dữ liệu sống sót qua restart)
- `8. Three-Layer Filter (Regex, Keywords, Semantic)`: ✅ ĐẠT (Lọc sạch rác, tối ưu chi phí token)
- `9. Deduplication Engine (SHA-256)`: ✅ ĐẠT (Nhận diện chính xác bản ghi trùng lặp)
- `10. Trend Scoring Engine (AOS & Separate Confidence)`: ✅ ĐẠT (Tính toán 5 chỉ số xu hướng)
- `11. Google Trends RSS Adapter Health Check`: ✅ ĐẠT (Giao tiếp HTTP thực tế, đo latency chuẩn)
- `12. Trend-to-Niche Conversion Workflow`: ✅ ĐẠT (Chuyển đổi xu hướng sang ngách có lưu vết)

---

## 5. Tài Liệu Kỹ Thuật Đã Cập Nhật Đầy Đủ
1. `REPO_INTEGRATION_AUDIT.md`: Đánh giá 2 repo tham khảo (TrendRadar GPL-3.0 vs ai-trend-radar MIT), phân tích rủi ro bản quyền và quyết định kiến trúc.
2. `TREND_RADAR_ARCHITECTURE.md`: Thiết kế chi tiết subsystem Trend Radar, luồng dữ liệu, bộ lọc 3 lớp và công thức chấm điểm AOS.
3. `SOURCE_ADAPTER_CONTRACT.md`: Giao diện lập trình mở rộng cho bất kỳ nguồn dữ liệu xu hướng mới nào (`TrendSourceAdapter`).
4. `LICENSE_COMPLIANCE.md`: Chứng minh tính tuân thủ bản quyền, áp dụng nguyên tắc Clean-room implementation bảo vệ mã nguồn độc quyền của dự án.
5. `TEST_REPORT.md`: Chi tiết kết quả 12 ca kiểm thử tự động.
