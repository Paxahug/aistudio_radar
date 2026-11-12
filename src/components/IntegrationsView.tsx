import React, { useState } from 'react';
import {
  Cpu,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  ShoppingBag,
  Film,
  Network,
} from 'lucide-react';
import type { IntegrationConfig } from '../types/index.js';
import { api } from '../services/api.js';

interface IntegrationsViewProps {
  integrations: IntegrationConfig[];
  onIntegrationUpdated: (updated: IntegrationConfig) => void;
}

export const IntegrationsView: React.FC<IntegrationsViewProps> = ({
  integrations,
  onIntegrationUpdated,
}) => {
  const [checkingId, setCheckingId] = useState<string | null>(null);

  const handleHealthCheck = async (serviceId: string) => {
    setCheckingId(serviceId);
    try {
      const res = await api.checkIntegrationHealth(serviceId);
      onIntegrationUpdated(res.data);
    } catch (err) {
      alert(`Lỗi kiểm tra sức khỏe: ${(err as Error).message}`);
    } finally {
      setCheckingId(null);
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'ai':
        return <Sparkles className="w-4 h-4 text-emerald-700" />;
      case 'marketplace':
        return <ShoppingBag className="w-4 h-4 text-teal-700" />;
      case 'production':
        return <Film className="w-4 h-4 text-indigo-700" />;
      default:
        return <Network className="w-4 h-4 text-sky-700" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Anti-Fake Policy Banner */}
      <div className="p-5 rounded-2xl bg-stone-900 text-stone-100 border border-stone-800 shadow-xs flex items-start gap-4">
        <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white">
            Nguyên Tắc Minh Bạch & Chống Giả Lập Kết Nối (Anti-Fake Integration Policy)
          </h3>
          <p className="text-xs text-stone-300 leading-relaxed">
            Hệ thống tuân thủ cam kết kỹ thuật: <strong>Tuyệt đối không bao giờ báo cáo một dịch vụ bên ngoài đã kết nối khi chưa có token/khóa xác thực thật sự</strong>. Các dịch vụ tương lai (Nexus Hub, Content App, Shopee API) được giữ ở trạng thái minh bạch <em>INTEGRATION REQUIRED</em> và cung cấp chế độ kiểm thử chuẩn hóa để bảo vệ tính toàn vẹn của dữ liệu kinh doanh.
          </p>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item) => {
          const isConnected = item.status === 'connected';
          const isChecking = checkingId === item.id;

          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition-all bg-white shadow-xs flex flex-col justify-between ${
                isConnected ? 'border-emerald-600/40' : 'border-stone-200/90'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-stone-100">
                      {getCategoryIcon(item.category)}
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-stone-400 font-mono block">
                        {item.category}
                      </span>
                      <h4 className="text-sm font-bold text-stone-900 leading-snug">
                        {item.display_name}
                      </h4>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase border ${
                      isConnected
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-amber-100 text-amber-900 border-amber-300'
                    }`}
                  >
                    {isConnected ? 'Đã kết nối' : 'INTEGRATION REQUIRED'}
                  </span>
                </div>

                <p className="text-xs text-stone-600 mt-2 mb-3 leading-relaxed">
                  {item.health_message}
                </p>

                {item.endpoint_url && (
                  <div className="p-2 rounded-lg bg-stone-50 border border-stone-100 text-[11px] font-mono text-stone-600 mb-3 truncate">
                    Endpoint: {item.endpoint_url}
                  </div>
                )}

                {item.requires_credentials.length > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] font-semibold text-stone-500 block mb-1">
                      Biến môi trường cần thiết:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {item.requires_credentials.map((cred) => (
                        <span
                          key={cred}
                          className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 font-semibold border border-stone-200"
                        >
                          {cred}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <span className="text-[10px] text-stone-400 font-mono">
                  {item.last_health_check
                    ? `Kiểm tra: ${new Date(item.last_health_check).toLocaleTimeString('vi-VN')}`
                    : 'Chưa kiểm tra'}
                </span>

                <button
                  disabled={isChecking}
                  onClick={() => handleHealthCheck(item.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
                  <span>{isChecking ? 'Đang kiểm tra...' : 'Kiểm tra sức khỏe'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
