# BÁO CÁO ĐỐI SOÁT & PHÂN TÍCH KHO MÃ NGUỒN (REPO INTEGRATION AUDIT)

**Dự án**: Affiliate Intelligence Hub — Giai đoạn 1.2 (Trend Radar Integration)  
**Tác giả**: Principal AI Systems Architect & Senior Full-Stack Engineer  
**Ngày thực hiện**: 12/11/2026  

---

## 1. Mục Đích & Bối Cảnh
Tài liệu này ghi nhận kết quả rà soát kiến trúc, bản quyền, độ tin cậy và mức độ tương thích kỹ thuật của hai kho mã nguồn mở tham khảo:
1. **Repository A — TrendRadar** (`sansan0/TrendRadar`) — Giấy phép: **GPL-3.0**
2. **Repository B — AI Trend Radar** (`ivanyinjc-blip/ai-trend-radar`) — Giấy phép: **MIT**

Mục tiêu là chắt lọc các mẫu thiết kế thu thập xu hướng, bộ lọc 3 tầng (3-layer intelligent filtering), thuật toán tính vận tốc xu hướng (velocity) và quy trình chuẩn hóa dữ liệu, đồng thời **tuyệt đối không sao chép nguyên văn mã nguồn GPL-3.0** vào hệ thống Affiliate Intelligence Hub vốn chạy trên nền tảng TypeScript / Express / React.

---

## 2. Rà Soát Chi Tiết Từng Kho Mã Nguồn

### A. Repository A — TrendRadar (`sansan0/TrendRadar`)
* **Bản quyền**: **GNU General Public License v3.0 (GPL-3.0)**.
* **Ngôn ngữ & Công nghệ chính**: Python 3.10+, Docker, Pydantic, Requests, MCP (Model Context Protocol).
* **Kiến trúc cốt lõi**:
  * *Crawlers / Data Fetchers*: Hơn 35+ module cào dữ liệu từ các nền tảng mạng xã hội Trung Quốc và quốc tế (Weibo, Zhihu, Bilibili, Douyin, Baidu, Wallstreetcn, Google News, RSS feeds).
  * *Notification Dispatchers*: Đẩy thông báo qua Feishu (Lark), DingTalk, WeChat Work, Telegram, Bark, Slack, Email.
  * *LLM Summary*: Tóm tắt tin tức bằng các mô hình LLM qua OpenAI-compatible API hoặc MCP server.
* **Đánh giá rủi ro & Hạn chế**:
  * **Rủi ro Bản quyền (CỰC KỲ CAO)**: GPL-3.0 là giấy phép có tính chất "copyleft" mạnh. Nếu sao chép trực tiếp mã nguồn GPL vào dự án, toàn bộ hệ sinh thái Affiliate Intelligence Hub sẽ buộc phải mở mã nguồn theo chuẩn GPL-3.0.
  * **Rủi ro Kỹ thuật & Bảo mật**: Nhiều collector trong TrendRadar dựa trên việc cào HTML không chính thống hoặc gọi endpoint nội bộ không có API contract ổn định, dễ bị chặn IP (Cloudflare / WAF), vi phạm điều khoản dịch vụ (TOS) của sàn.
  * **Độ lệch công nghệ**: Viết hoàn toàn bằng Python, phụ thuộc vào hạ tầng Docker riêng biệt.
* **Quyết định Kỹ thuật (Decision)**:
  * ❌ **TỪ CHỐI** sao chép bất kỳ dòng code Python/GPL-3.0 nào vào repository hiện tại.
  * ❌ **TỪ CHỐI** các module cào HTML ẩn danh, né tránh kiểm soát truy cập.
  * ✅ **TIẾP NHẬN THEO KIẾN TRÚC MÔ PHỎNG SẠCH (Clean-Room Pattern)**: Tái tạo ý tưởng *Trend Collector Adapter Pattern* và cấu trúc *Multi-source Registry* bằng TypeScript thuần, kết nối tới các nguồn cấp dữ liệu công khai, hợp pháp (RSS chuẩn, Public APIs, E-Commerce trend feeds có cấp quyền).

---

### B. Repository B — AI Trend Radar (`ivanyinjc-blip/ai-trend-radar`)
* **Bản quyền**: **MIT License** (Giấy phép thông thoáng, cho phép tích hợp, sửa đổi và đóng gói).
* **Ngôn ngữ & Công nghệ chính**: Python / TypeScript, LLM Prompt Chains, Pipeline Automation.
* **Kiến trúc cốt lõi**:
  * *Aggregation Layer*: Thu thập hotlist từ 14 nền tảng công nghệ và thảo luận lập trình viên (GitHub, Hacker News, Reddit, Twitter/X tech, RSS).
  * *3-Layer Filtering Pipeline*:
    1. **Layer 1 (Rule-based Exclusion)**: Lọc từ khóa rác, tin giật gân (clickbait), tin giải trí không liên quan, chính trị, nội dung phản cảm.
    2. **Layer 2 (Keyword/Category Relevance)**: Khớp danh mục định trước (ví dụ: công nghệ, đồ gia dụng, làm đẹp, thương mại điện tử).
    3. **Layer 3 (LLM Semantic Evaluation)**: Đưa các bản ghi chưa chắc chắn (uncertain records) qua LLM để chấm điểm mức độ liên quan và tiềm năng thực tế, kèm cơ chế bộ nhớ đệm (cache) để tiết kiệm token.
  * *Topic Clustering*: Tự động gom các bản thảo luận riêng lẻ thành cụm chủ đề cốt lõi (Topic Clusters) để theo dõi xu hướng dài hạn.
* **Quyết định Kỹ thuật (Decision)**:
  * ✅ **TIẾP NHẬN & TÁI CẤU TRÚC (Adopt & Refactor)**: Triển khai trực tiếp mô hình lọc 3 tầng (3-Layer Filter) và thuật toán gom cụm chủ đề bằng TypeScript native chạy trên Express server.
  * ✅ **MỞ RỘNG ĐẶC THÙ AFFILIATE (Affiliate-Specific Expansion)**: Bổ sung tầng tính điểm cơ hội thương mại (*Affiliate Opportunity Scoring*) — bởi vì một chủ đề "viral" trên mạng chưa chắc là một cơ hội kiếm tiền hoa hồng nếu không có sản phẩm khả dụng trên sàn TMĐT Việt Nam.

---

## 3. Bảng Tổng Hợp So Sánh & Quyết Định Module

| Thành phần chức năng | Xuất xứ tham chiếu | Trạng thái tiếp nhận | Lý do & Giải pháp kỹ thuật |
| :--- | :--- | :--- | :--- |
| **Trend Source Manager** | TrendRadar & AI Trend Radar | ✅ **Tự phát triển (TypeScript)** | Cho phép bật/tắt nguồn, chỉnh tần suất quét, chọn thị trường VN/Global, giới hạn ngân sách. |
| **Collector Adapters** | TrendRadar | ✅ **Clean-room TypeScript** | Triển khai `GoogleTrendsRssAdapter` (nguồn RSS chính thức, không cần API key, zero cost) và `EcommercePublisherFeedAdapter`. |
| **3-Layer Intelligent Filter** | AI Trend Radar | ✅ **Tái cấu trúc (Native TS)** | Layer 1 (Rule blacklist) ➔ Layer 2 (Category keywords) ➔ Layer 3 (Gemini 3.8 Flash cho dữ kiện không chắc chắn). |
| **Deduplication Engine** | Cả 2 repo | ✅ **Tự phát triển (SHA-256)** | Chuẩn hóa Canonical URL & Title hash, loại bỏ 100% dữ liệu trùng lặp khi quét định kỳ. |
| **Topic Clustering** | AI Trend Radar | ✅ **Tái cấu trúc (Native TS)** | Gom các bài viết cùng chủ đề thành cụm nóng, theo dõi lịch sử và độ nở của xu hướng. |
| **Affiliate Opportunity Scoring** | Hệ thống cốt lõi | ✅ **Module độc quyền Hub** | Tính điểm cơ hội tiếp thị liên kết (AOS): Nhu cầu x Vận tốc x Hoa hồng x Khả thi video. |
| **Notification & Alerts** | TrendRadar | ✅ **Adapter nội bộ** | Tạo bảng `trend_alerts`, hỗ trợ In-App Alert banner, Webhook REST và hợp đồng bàn giao Phase 2. |
| **Python Scrapers cào HTML ẩn** | TrendRadar | ❌ **TỪ CHỐI 100%** | Nguy cơ vi phạm pháp lý, bản quyền GPL-3.0, không ổn định trên môi trường Cloud. |

---

## 4. Kết Luận
Affiliate Intelligence Hub Phase 1.2 sẽ kế thừa triết lý lọc thông minh của `ai-trend-radar` và mô hình quản lý nguồn đa kênh của `TrendRadar`, nhưng được xây dựng bằng **100% mã nguồn TypeScript sạch, bảo vệ tuyệt đối tính an toàn bản quyền MIT/Proprietary**, đồng thời tích hợp chặt chẽ vào quy trình phê duyệt ngách và thẩm định sản phẩm đã có.
