# BÁO CÁO KIỂM THỬ (TEST REPORT): AFFILIATE INTELLIGENCE HUB

- **Ngày kiểm thử**: 12/11/2026
- **Môi trường thực thi**: Linux Node.js 22 + TypeScript + tsx
- **Lệnh chạy**: `npm test` (`tsx tests/run-all-tests.ts`)
- **Tổng số ca kiểm thử**: 7
- **Kết quả tổng thể**: **7/7 PASSED (100% THÀNH CÔNG)**

---

## Danh Sách Chi Tiết Các Ca Kiểm Thử

### 1. `Scoring Engine: Calculates transparent opportunity score accurately with standard weights`
- **Mục tiêu**: Kiểm tra tính toán điểm cơ hội theo đúng trọng số chuẩn: Nhu cầu 25%, Tăng trưởng 20%, Tiềm năng affiliate 25%, Cơ hội cạnh tranh 15%, Tính khả thi nội dung 15%.
- **Dữ liệu đầu vào**: Demand=80, Growth=90, Affiliate=70, Competition=60, Feasibility=80.
- **Kết quả kỳ vọng**: `opportunity_score` = 76.5, `demand_contribution` = 20, `growth_contribution` = 18.
- **Trạng thái**: ✅ **PASS**

### 2. `Confidence Engine: Separates evidence confidence from opportunity score and penalizes unverified/unknown claims`
- **Mục tiêu**: Đảm bảo điểm tin cậy bằng chứng hoàn toàn độc lập với điểm cơ hội. Khi không có bằng chứng hoặc dữ kiện là UNKNOWN, điểm tin cậy phải giảm thấp. Khi có dữ kiện xác thực từ nguồn hạng A, điểm tin cậy phải vượt trên 85%.
- **Dữ liệu đầu vào**: Bộ 4 dữ kiện xác thực + 2 nguồn Hạng A vs Bộ 2 dữ kiện UNKNOWN từ nguồn UNVERIFIED.
- **Kết quả kỳ vọng**: Bộ tin cậy cao >= 85%, bộ không xác thực <= 35%.
- **Trạng thái**: ✅ **PASS**

### 3. `Financial Model: Distinguishes assumed vs confirmed commission and builds sensitivity matrix`
- **Mục tiêu**: Kiểm định sự tách bạch giữa hoa hồng giả định (Assumed) và hoa hồng đã đối soát (Confirmed). Kiểm tra tính toán lượt click, đơn hàng, GMV, hoa hồng dự kiến, chi phí sản xuất, lợi nhuận ròng và ma trận độ nhạy (-30%, cơ sở, +30%).
- **Dữ liệu đầu vào**: 100.000 views, CTR 3%, CVR 2%, AOV 500.000 VNĐ, hoa hồng 8% (giả định) vs 12% (xác nhận).
- **Kết quả kỳ vọng**: Phản ánh chính xác `is_confirmed_commission`, tính đúng GMV 30.000.000 VNĐ, hoa hồng 2.400.000 VNĐ (giả định) và 3.600.000 VNĐ (xác nhận).
- **Trạng thái**: ✅ **PASS**

### 4. `Database Repository: Creates records, triggers audit logs and updates approval states`
- **Mục tiêu**: Kiểm tra chu trình tạo ngách, ghi nhật ký kiểm toán, chuyển đổi trạng thái phê duyệt (approval event) tự động cập nhật trạng thái ngách sang 'approved', và tạo hợp đồng bàn giao nội dung (`content_jobs`).
- **Trạng thái**: ✅ **PASS**

### 5. `AI Provider: Safely handles environment configuration and pricing conversion`
- **Mục tiêu**: Kiểm định chuyển đổi giá token đầu vào ($0.10/1M) và đầu ra ($0.40/1M) sang VNĐ tỷ giá 25.400 VNĐ/USD.
- **Trạng thái**: ✅ **PASS**

### 6. `Integrations Contract: Rejects fake connected states for unimplemented future services`
- **Mục tiêu**: Kiểm định nguyên tắc chống giả lập kết nối. Dịch vụ tương lai Nexus Capability Hub và Content App phải giữ trạng thái `integration_required` thay vì tự xưng đã kết nối.
- **Trạng thái**: ✅ **PASS**

### 7. `Persistence: Data persists to disk and survives class reload`
- **Mục tiêu**: Ghi dữ liệu vào kho lưu trữ, tạo một phiên bản DatabaseRepository hoàn toàn mới mô phỏng quá trình khởi động lại server hoặc tải lại trang, xác minh dữ liệu đã ghi vẫn tồn tại trọn vẹn.
- **Trạng thái**: ✅ **PASS**
