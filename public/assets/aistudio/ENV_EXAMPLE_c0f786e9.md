# ENVIRONMENT VARIABLES SPECIFICATION: AFFILIATE INTELLIGENCE HUB

Tệp mẫu cấu hình môi trường: `.env.example`

```bash
# ==========================================
# GEMINI AI PROVIDER CONFIGURATION
# ==========================================
# GEMINI_API_KEY: Bắt buộc để thực hiện các cuộc gọi phân tích ngách và sản phẩm trực tiếp từ máy chủ.
# Khóa này được nạp tự động bởi Google AI Studio Build thông qua bảng Secrets.
# TUYỆT ĐỐI KHÔNG lưu trữ hoặc phơi bày khóa này ở client/frontend.
GEMINI_API_KEY="AIzaSy..."

# ==========================================
# APPLICATION HOST & PORT
# ==========================================
# Cổng máy chủ nội bộ. AI Studio dev server yêu cầu port 3000.
PORT=3000
NODE_ENV=development

# APP_URL: URL gốc của ứng dụng (Cloud Run runtime injects).
APP_URL="https://ais-dev-gvxt3edekzjeya6a6hnxvj-651553002741.asia-east1.run.app"

# ==========================================
# PHASE 2 INTEGRATION HOOKS (FUTURE CONFIG)
# ==========================================
# Khi Phase 2 khởi chạy, cấu hình các biến bảo mật bên dưới:
# NEXUS_HUB_URL="https://api.nexus-hub.internal/v1"
# NEXUS_API_KEY="sk_nexus_..."
# CONTENT_APP_ENDPOINT="https://content-studio.internal/api/v1/handoff"
# SHOPEE_PARTNER_ID=""
# SHOPEE_PARTNER_KEY=""
# TIKTOK_SHOP_APP_KEY=""
# TIKTOK_SHOP_APP_SECRET=""
```

## Lưu Ý An Toàn Bảo Mật
1. Tất cả các yêu cầu phân tích AI và kết nối mạng ngoài đều thực thi ở tầng **Server-side (Node.js/Express)**.
2. Không bao giờ gán prefix `VITE_` cho các khóa bí mật như `GEMINI_API_KEY` hay Partner Secrets.
3. Nếu biến môi trường `GEMINI_API_KEY` vắng mặt, ứng dụng tự động thông báo rõ ràng "INTEGRATION REQUIRED" và cho phép kích hoạt chế độ khảo sát mẫu chuẩn hóa (Demo Mode) mà không gây sập hệ thống.
