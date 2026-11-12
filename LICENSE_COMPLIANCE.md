# TUÂN THỦ BẢN QUYỀN & GIẤY PHÉP MÃ NGUỒN (LICENSE COMPLIANCE AUDIT)

**Dự án**: Affiliate Intelligence Hub — Phase 1.2  
**Đối tượng kiểm toán**: Tích hợp module Opportunity Radar từ các dự án nguồn mở  

---

## 1. Phân Tích Giấy Phép Của Các Dự Án Tham Khảo

### Repository A: `sansan0/TrendRadar`
* **Giấy phép**: **GNU General Public License v3.0 (GPL-3.0)**.
* **Quy định pháp lý của GPL-3.0**:
  * Yêu cầu mọi tác phẩm phái sinh (derivative work) hoặc bất kỳ phần mềm nào kết hợp trực tiếp mã nguồn GPL đều phải được phân phối lại dưới cùng giấy phép GPL-3.0 (nguyên tắc "copyleft" mạnh mẽ).
  * Mã nguồn đóng hoặc phần mềm thương mại có tính sở hữu riêng (Proprietary / SaaS) không thể nhúng trực tiếp code GPL-3.0 mà không bị lây nhiễm bản quyền.
* **Hành động tuân thủ của chúng tôi**:
  * **TUYỆT ĐỐI KHÔNG COPY CODE**: Không sao chép bất kỳ tệp tin, hàm hoặc đoạn mã nguồn Python nào từ `TrendRadar`.
  * **PHƯƠNG PHÁP CLEAN-ROOM**: Chúng tôi chỉ tham khảo ý tưởng kiến trúc cấp cao (sử dụng Adapter Pattern để kết nối nhiều nguồn xu hướng) và tự viết lại 100% bằng TypeScript native cho môi trường Node.js / Express.
  * Nếu người dùng muốn chạy toàn bộ `TrendRadar` với đầy đủ 35+ crawler nội địa Trung Quốc, TrendRadar sẽ được coi như một dịch vụ độc lập chạy trong container Docker riêng, giao tiếp với Hub thông qua HTTP Webhook hoặc MCP Server mà không vi phạm ranh giới giấy phép.

---

### Repository B: `ivanyinjc-blip/ai-trend-radar`
* **Giấy phép**: **MIT License**.
* **Quy định pháp lý của MIT**:
  * Cho phép tự do sử dụng, chỉnh sửa, tái cấu trúc, phân phối và tích hợp vào cả phần mềm thương mại hoặc mã nguồn đóng, chỉ yêu cầu giữ nguyên thông tin bản quyền tác giả ban đầu.
* **Hành động tuân thủ của chúng tôi**:
  * Tái cấu trúc ý tưởng kiến trúc *Bộ Lọc 3 Tầng (3-Layer Filtering: Rule -> Keyword -> LLM Gate)* và *Gom cụm chủ đề (Topic Clustering)* bằng TypeScript hiện đại.
  * Ghi nhận tác giả tham khảo trong tài liệu kỹ thuật và mã nguồn.

---

## 2. Cam Kết Của Hệ Thống Affiliate Intelligence Hub
1. Không chứa mã nguồn vi phạm bản quyền hoặc mã nguồn copyleft lây nhiễm.
2. Tất cả các collector hoạt động đều sử dụng API công khai, hợp lệ (Public RSS, Official Feeds) theo đúng Điều khoản Sử dụng (TOS), không giả mạo định danh, không vượt rào bảo vệ (anti-scraping) trái phép.
