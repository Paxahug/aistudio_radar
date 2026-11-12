# BÁO CÁO BÀN GIAO DỰ ÁN (HANDOVER REPORT) — GIAI ĐOẠN 1

**Dự án**: Affiliate Intelligence Hub — Phase 1  
**Vai trò phụ trách**: Principal AI Systems Architect & Senior Full-Stack Engineer  
**Đối tượng bàn giao**: Solo Business Owner / Giám Đốc Điều Hành Lam House Spa / Nexus Team  

---

## 1. Những Tính Năng Hoạt Động Thật 100% (Genuinely Working)
1. **Toàn bộ hệ thống Dashboard điều hành & KPI**:
   - Thống kê tổng số ngách, tỷ lệ phê duyệt, số sản phẩm đã xác thực, số lượng bằng chứng, số tác vụ sẵn sàng bàn giao sản xuất nội dung, và chi phí AI tiêu thụ thời gian thực.
2. **Quy trình Khám phá & Nghiên cứu Ngách (Niche Research Workflow)**:
   - Cho phép người dùng nhập từ khóa ngách Việt Nam (ví dụ: Mỹ phẩm thuần chay, Thiết bị công thái học, Bếp thông minh...).
   - Gọi trực tiếp đến Gemini 3.8 Flash qua server adapter (nếu có key) hoặc chạy với bộ dữ liệu đối chiếu chuẩn hóa.
   - Tự động phân tách: Nhu cầu (25%), Tăng trưởng (20%), Tiềm năng hoa hồng (25%), Cơ hội cạnh tranh (15%), Khả thi nội dung (15%).
3. **Nghiên cứu & Thẩm định Sản phẩm (Product Research Workflow)**:
   - Xuất phát từ ngách đã duyệt để tìm kiếm 2-3 sản phẩm chủ lực.
   - Phân biệt rõ ràng giữa **Hoa hồng giả định (Assumed Commission)** và **Hoa hồng đã xác thực (Confirmed Commission)**.
   - Thẩm định điều kiện mở bán, đánh giá review, sàn hỗ trợ.
4. **Hệ thống Quản lý Bằng chứng (Evidence & Claims Management)**:
   - Quản lý các nguồn kiểm định độc lập (Shopee Analytics, TikTok Shop Insights, Viện nghiên cứu).
   - Đánh giá độ tin cậy Hạng A, B, C hoặc UNVERIFIED.
   - Phân loại dữ kiện: Giá bán, Hoa hồng, Nhu cầu tìm kiếm, Xu hướng, Chuyển đổi. Cho phép chuyên viên tự nhấn "Xác minh" hoặc "Bác bỏ".
5. **Quy trình Phê duyệt Đa cấp (Approval Workflow)**:
   - Phê duyệt (Approve), Từ chối (Reject), Đánh dấu theo dõi (Bookmark), Yêu cầu điều tra sâu (Investigate).
   - Tự động sinh nhật ký kiểm toán (Audit Log) lưu rõ ai duyệt, vào lúc nào và ghi chú gì.
6. **Bộ Mô Phỏng Tài Chính & Phân Tích Độ Nhạy (ROI & Sensitivity Simulator)**:
   - Tính toán doanh thu và lợi nhuận ròng dựa trên lượt xem thực tế, CTR, CVR, AOV và chi phí sản xuất.
   - Bảng kịch bản: Thận trọng (-30%), Cơ sở (Mặc định), Tối ưu (+30%).
7. **Theo Dõi Chi Phí & Lịch Sử Tác Vụ (Cost Center & Run History)**:
   - Ghi nhận chính xác số token input/output của từng lần gọi, quy đổi USD và VNĐ.
   - Theo dõi trạng thái tiến trình từng giây (`queued`, `running`, `completed`, `failed`).
8. **Lưu Trữ Bền Vững (Persistence)**:
   - Dữ liệu lưu trữ đĩa nguyên tử, không bao giờ mất sau khi restart server hoặc reload trình duyệt.
   - Phân tách rõ ràng huy hiệu `DEMO DATA` trên các bản ghi mẫu.

---

## 2. Những Hạng Mục Cần Credentials Ngoại Vi (Requires Credentials)
1. **`GEMINI_API_KEY`**:
   - Dùng để thực hiện phân tích thị trường mới thời gian thực với Google AI.
   - Khi chưa có key, hệ thống hiển thị trạng thái `INTEGRATION REQUIRED` rõ ràng và tự động chuyển tiếp sang chế độ Khảo Sát Mẫu Chuẩn Hóa để trải nghiệm không bị gián đoạn.
2. **Shopee Open API & TikTok Shop Partner API**:
   - Ở Phase 1, các sản phẩm được đối soát qua báo cáo và dữ kiện trích xuất. Khi tích hợp API chính thức ở Phase 2/3, sẽ cần thông tin đăng ký đối tác (App Key/Secret).

---

## 3. Những Hạng Mục Thuộc Hợp Đồng Tương Lai (Mocked / Planned for Phase 2)
1. **Sinh video AI & Tự động xuất bản mạng xã hội**:
   - Nghiêm ngặt tuân thủ phạm vi Phase 1: Không cố tình làm giả việc đã render video hay tự đăng lên TikTok.
   - Thay vào đó, Phase 1 hoàn thiện **Hợp đồng bàn giao nội dung (`/api/v1/content-jobs`)** chứa đầy đủ kịch bản brief, đối tượng khán giả, ngân sách tối đa và các phát ngôn đã được kiểm định an toàn để sẵn sàng đẩy sang ứng dụng Content Production.
2. **Nexus Capability Hub & AI Marketing Department**:
   - Giữ trạng thái minh bạch `CHƯA KẾT NỐI (INTEGRATION REQUIRED)` và cung cấp nút kiểm tra sức khỏe chân thực.

---

## 4. Các Ca Kiểm Thử Đã Thực Thi & Kết Quả
Đã thực thi 7 ca kiểm thử tự động với lệnh `npm test`:
- `Scoring Engine Calculation`: ✅ ĐẠT (100% khớp công thức trọng số)
- `Confidence Score Separation`: ✅ ĐẠT (Tách biệt hoàn toàn khỏi opportunity score)
- `Financial Sensitivity Model`: ✅ ĐẠT (Tính đúng doanh thu, lợi nhuận và 3 kịch bản)
- `Database State Transitions & Audit`: ✅ ĐẠT (Cập nhật trạng thái duyệt và ghi log)
- `AI Provider Pricing & Env Safe Handling`: ✅ ĐẠT
- `Integrations Anti-Fake Contract`: ✅ ĐẠT (Không giả mạo kết nối)
- `Disk Persistence Reload`: ✅ ĐẠT (Dữ liệu sống sót qua restart)

---

## 5. Bước Triển Khai Tiếp Theo (Next Implementation Steps)
1. **Kết nối ứng dụng Content Production**: Lắng nghe webhook khi một `content_job` chuyển sang trạng thái `ready_for_handoff`.
2. **Tích hợp Webhook n8n / Nexus Hub**: Đăng ký endpoint nhận bản tin nghiên cứu tự động theo chu kỳ mỗi tuần.
3. **Mở rộng nguồn dữ liệu**: Kết nối thêm Google Trends RSS và Shopee Top Products Feed.
