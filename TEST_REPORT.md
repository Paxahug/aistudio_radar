# BÁO CÁO KIỂM THỬ (TEST REPORT): AFFILIATE INTELLIGENCE HUB (PHASE 1 & 1.2)

- **Ngày kiểm thử**: 12/11/2026
- **Môi trường thực thi**: Linux Node.js 22 + TypeScript + tsx
- **Lệnh chạy**: `npm test` (`tsx tests/run-all-tests.ts`)
- **Kiểm tra biên dịch & mã nguồn**: `compile_applet` (OK) + `lint_applet` (`tsc --noEmit` OK, 0 lỗi)
- **Tổng số ca kiểm thử**: 12
- **Kết quả tổng thể**: **12/12 PASSED (100% THÀNH CÔNG)**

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

### 8. `Three-Layer Filter: Excludes spam/gambling (L1), matches categories (L2), and semantic gates (L3)`
- **Mục tiêu**: Kiểm định cơ chế lọc 3 lớp mô phỏng từ AI Trend Radar.
  - **Layer 1**: Lọc loại trừ danh sách đen từ khóa tiêu cực, cờ bạc, lừa đảo, giải trí giật gân (chặn ở mức regex không tốn token LLM).
  - **Layer 2**: Khớp mẫu từ khóa thương mại điện tử/affiliate có nhu cầu mua sắm cao (nội thất, gia dụng, công nghệ, thời trang).
  - **Layer 3**: Đánh giá ngữ nghĩa thông minh cho các bản ghi lưỡng lự (uncertain) với bộ nhớ đệm LRU cache.
- **Dữ liệu đầu vào**: Mẫu tiêu đề scandal/cờ bạc vs mẫu thiết bị bàn nâng hạ/nồi chiên không dầu.
- **Kết quả kỳ vọng**: Bản ghi rác bị loại ngay tại Layer 1; bản ghi thương mại được duyệt tại Layer 2 không tốn phí AI.
- **Trạng thái**: ✅ **PASS**

### 9. `Deduplication Engine: Generates deterministic SHA-256 hash and rejects duplicates`
- **Mục tiêu**: Đảm bảo hệ thống tạo mã định danh chuỗi chuẩn hóa `SHA-256(title | url)` bất biến, loại bỏ hoàn toàn các xu hướng trùng lặp do khoảng trắng, chữ hoa/thường hay nhiều nguồn cùng đưa tin.
- **Dữ liệu đầu vào**: Chuỗi tiêu đề có khoảng trắng dư thừa và URL giống nhau.
- **Kết quả kỳ vọng**: Mã hash trùng khớp 100%, phương thức `isTrendDuplicate()` nhận diện chính xác bản ghi đã tồn tại.
- **Trạng thái**: ✅ **PASS**

### 10. `Trend Scoring Engine: Computes multi-factor AOS score and keeps evidence confidence separated`
- **Mục tiêu**: Kiểm tra thuật toán tính Điểm Cơ Hội Tiếp Thị Liên Kết (Affiliate Opportunity Score - AOS) kết hợp đa yếu tố: Độ liên quan (25%), Khả thi thương mại TMĐT (30%), Tốc độ tăng trưởng (20%), Tiềm năng sản xuất video ngắn (15%), và Cơ hội cạnh tranh (10%). Điểm tin cậy bằng chứng độc lập được tính dựa trên cấp độ tin cậy của nguồn (Hạng A/B/C/UNVERIFIED).
- **Dữ liệu đầu vào**: Bản ghi xu hướng thiết bị gia dụng với traffic 100K+ và tốc độ tăng trưởng +50%.
- **Kết quả kỳ vọng**: Tất cả điểm thành phần nằm chuẩn xác trong khoảng 0-100; AOS > 60 đối với sản phẩm tiêu dùng; gợi ý hành động cụ thể cho content affiliate.
- **Trạng thái**: ✅ **PASS**

### 11. `Google Trends Adapter: Performs real HTTP health check and graceful fallback`
- **Mục tiêu**: Kiểm định khả năng giao tiếp mạng thực tế của Adapter Google Trends RSS Vietnam (`https://trends.google.com/trending/rss?geo=VN`), đo lường độ trễ mạng thực (latency ms), kiểm tra status 'ok'/'error' và xử lý đối soát dự phòng an toàn khi có sự cố mạng ngoài.
- **Trạng thái**: ✅ **PASS**

### 12. `Conversion Workflow: Converts approved trend into actionable niche with persistent lineage`
- **Mục tiêu**: Kiểm tra quy trình chuyển đổi xuyên suốt (End-to-End Workflow) từ một Xu hướng Radar đã được kiểm định sang một Ngách thị trường chính thức (`niches`) kèm theo sự kiện phê duyệt kiểm toán (`approval_events`) và nhật ký kiểm toán (`audit_logs`).
- **Dữ liệu đầu vào**: Xu hướng "Đèn Bàn Chống Cận Thị Học Sinh".
- **Kết quả kỳ vọng**: Trạng thái xu hướng chuyển sang `approved_for_product_research`, ngách mới được tạo với đầy đủ điểm số và danh mục kế thừa, nhật ký kiểm toán ghi nhận dấu vết người duyệt.
- **Trạng thái**: ✅ **PASS**
