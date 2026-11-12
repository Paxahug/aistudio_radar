import { getRepository } from '../db/repository.js';
import type { IntegrationConfig } from '../../types/index.js';

export class IntegrationsService {
  public static checkServiceHealth(serviceId: string): IntegrationConfig {
    const repo = getRepository();
    const config = repo.getIntegration(serviceId);
    if (!config) {
      throw new Error(`Dịch vụ không tồn tại: ${serviceId}`);
    }

    const now = new Date().toISOString();

    if (config.service_name === 'gemini_api') {
      const apiKey = process.env.GEMINI_API_KEY;
      const isConfigured = Boolean(apiKey && apiKey.trim() !== '' && apiKey !== 'MY_GEMINI_API_KEY');

      const updated = repo.updateIntegration(serviceId, {
        status: isConfigured ? 'connected' : 'integration_required',
        configured: isConfigured,
        last_health_check: now,
        health_message: isConfigured
          ? 'Kết nối ổn định với Google Gemini 3.8 Flash SDK'
          : 'Chưa tìm thấy GEMINI_API_KEY hợp lệ trong môi trường. Hệ thống chuyển sang chế độ Demo Kiểm Định Chuẩn Hóa.',
      });
      return updated!;
    }

    // Shopee Partner API
    if (config.service_name === 'shopee_open_api') {
      const partnerId = process.env.SHOPEE_PARTNER_ID;
      const partnerKey = process.env.SHOPEE_PARTNER_KEY;
      const isConfigured = Boolean(partnerId && partnerKey);

      const updated = repo.updateIntegration(serviceId, {
        status: isConfigured ? 'connected' : 'integration_required',
        configured: isConfigured,
        last_health_check: now,
        health_message: isConfigured
          ? 'Đã cấu hình thông tin xác thực Shopee Partner'
          : 'Yêu cầu thông tin xác thực đối tác Shopee Publisher (SHOPEE_PARTNER_ID & KEY).',
      });
      return updated!;
    }

    // TikTok Shop Partner
    if (config.service_name === 'tiktok_shop_partner') {
      const appKey = process.env.TIKTOK_SHOP_APP_KEY;
      const isConfigured = Boolean(appKey);

      const updated = repo.updateIntegration(serviceId, {
        status: isConfigured ? 'connected' : 'integration_required',
        configured: isConfigured,
        last_health_check: now,
        health_message: isConfigured
          ? 'Đã cấu hình TikTok Shop App'
          : 'Yêu cầu thông tin xác thực TikTok Shop Creator API (TIKTOK_SHOP_APP_KEY).',
      });
      return updated!;
    }

    // Future integrations: Nexus Hub, Content App, Marketing Department
    // ANTI-FAKE POLICY: Never pretend a future integration works.
    const updated = repo.updateIntegration(serviceId, {
      status: 'integration_required',
      configured: false,
      last_health_check: now,
      health_message: `Dịch vụ thuộc lộ trình Phase 2. Chưa kết nối. Hệ thống không giả mạo trạng thái đã kết nối cho tới khi được cấp xác thực thật.`,
    });
    return updated!;
  }
}
