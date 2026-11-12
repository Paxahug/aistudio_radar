import React, { useState } from 'react';
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldCheck,
  Filter,
  Search,
  BookOpen,
} from 'lucide-react';
import type { EvidenceSource, EvidenceClaim } from '../types/index.js';
import { api } from '../services/api.js';

interface EvidenceViewProps {
  sources: EvidenceSource[];
  claims: EvidenceClaim[];
  onClaimUpdated: (updatedClaim: EvidenceClaim) => void;
}

export const EvidenceView: React.FC<EvidenceViewProps> = ({
  sources,
  claims,
  onClaimUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'claims' | 'sources'>('claims');
  const [searchTerm, setSearchTerm] = useState('');
  const [claimTypeFilter, setClaimTypeFilter] = useState<string>('all');
  const [verificationFilter, setVerificationFilter] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const sourceMap = new Map<string, EvidenceSource>();
  sources.forEach((s) => sourceMap.set(s.id, s));

  const handleVerify = async (claimId: string, status: 'verified' | 'refuted') => {
    setUpdatingId(claimId);
    try {
      const res = await api.verifyClaim(claimId, status, 'Chuyên viên đối soát');
      onClaimUpdated(res.data);
    } catch (err) {
      alert(`Lỗi xác minh: ${(err as Error).message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredClaims = claims.filter((c) => {
    const matchSearch =
      c.statement.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.claim_value.toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = claimTypeFilter === 'all' || c.claim_type === claimTypeFilter;
    const matchVerif = verificationFilter === 'all' || c.verification_status === verificationFilter;
    return matchSearch && matchType && matchVerif;
  });

  const getReliabilityColor = (grade: string) => {
    switch (grade) {
      case 'A':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'B':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'C':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-rose-100 text-rose-800 border-rose-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Switcher & Metrics */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-stone-100 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('claims')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'claims' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Dữ kiện & Phát biểu ({claims.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('sources')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'sources' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Nguồn tài liệu độc lập ({sources.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-stone-600">
          <div>
            Xác minh: <span className="font-bold text-emerald-700">{claims.filter((c) => c.verification_status === 'verified').length}</span>
          </div>
          <div className="w-px h-4 bg-stone-200" />
          <div>
            Nguồn Hạng A: <span className="font-bold text-sky-700">{sources.filter((s) => s.reliability_rating === 'A').length}</span>
          </div>
        </div>
      </div>

      {activeTab === 'claims' ? (
        <div className="space-y-3">
          {/* Filters */}
          <div className="bg-white p-3 rounded-xl border border-stone-200/80 shadow-xs flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Lọc dữ kiện bằng chứng..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-stone-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20"
              />
            </div>

            <select
              value={claimTypeFilter}
              onChange={(e) => setClaimTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg bg-white"
            >
              <option value="all">Tất cả loại dữ kiện</option>
              <option value="commission">Hoa hồng (Commission)</option>
              <option value="price">Giá bán (Price)</option>
              <option value="growth_trend">Tăng trưởng (Growth)</option>
              <option value="search_demand">Nhu cầu tìm kiếm (Demand)</option>
              <option value="conversion">Tỷ lệ chuyển đổi (CVR)</option>
            </select>

            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg bg-white"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="verified">Đã xác minh (Verified)</option>
              <option value="unverified">Chưa đối soát (Unverified)</option>
              <option value="refuted">Bác bỏ (Refuted)</option>
            </select>
          </div>

          {/* Claims List Table/Cards */}
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200/80 text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5">Loại & Thực thể</th>
                    <th className="p-3.5">Nội dung dữ kiện phát biểu</th>
                    <th className="p-3.5 font-mono">Định lượng</th>
                    <th className="p-3.5">Độ tin cậy</th>
                    <th className="p-3.5">Nguồn tham chiếu</th>
                    <th className="p-3.5 text-right">Đối soát</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredClaims.map((claim) => {
                    const src = sourceMap.get(claim.source_id);
                    const isVerified = claim.verification_status === 'verified';
                    const isRefuted = claim.verification_status === 'refuted';

                    return (
                      <tr key={claim.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="p-3.5 whitespace-nowrap">
                          <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                            {claim.claim_type}
                          </span>
                          <span className="block text-[10px] text-stone-400 mt-0.5 font-mono">
                            {claim.entity_type} · {claim.entity_id.slice(0, 10)}
                          </span>
                        </td>

                        <td className="p-3.5 max-w-md">
                          <p className="text-stone-900 font-medium leading-relaxed">
                            {claim.statement}
                          </p>
                          {claim.verified_by && (
                            <span className="text-[10px] text-emerald-700 font-medium block mt-0.5">
                              Xác thực bởi: {claim.verified_by}
                            </span>
                          )}
                        </td>

                        <td className="p-3.5 whitespace-nowrap font-mono font-bold text-stone-800">
                          {claim.claim_value}
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                              claim.confidence === 'HIGH'
                                ? 'bg-emerald-100 text-emerald-800'
                                : claim.confidence === 'MEDIUM'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {claim.confidence}
                          </span>
                        </td>

                        <td className="p-3.5 max-w-xs">
                          {src ? (
                            <div className="text-[11px]">
                              <span className="font-medium text-stone-800 block truncate">{src.title}</span>
                              <span className="text-[10px] text-stone-400">{src.publisher}</span>
                            </div>
                          ) : (
                            <span className="text-stone-400 italic text-[11px]">Nguồn tổng hợp</span>
                          )}
                        </td>

                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              disabled={updatingId === claim.id || isVerified}
                              onClick={() => handleVerify(claim.id, 'verified')}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isVerified
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold'
                                  : 'text-stone-500 hover:text-emerald-700 hover:bg-emerald-50 border-stone-200'
                              }`}
                              title="Xác minh dữ kiện đúng"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>

                            <button
                              disabled={updatingId === claim.id || isRefuted}
                              onClick={() => handleVerify(claim.id, 'refuted')}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isRefuted
                                  ? 'bg-rose-50 text-rose-700 border-rose-300 font-bold'
                                  : 'text-stone-500 hover:text-rose-700 hover:bg-rose-50 border-stone-200'
                              }`}
                              title="Bác bỏ dữ kiện sai hoặc thiếu căn cứ"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Sources Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sources.map((src) => (
            <div
              key={src.id}
              className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span
                    className={`px-2 py-0.5 rounded-lg font-mono font-bold text-xs border ${getReliabilityColor(
                      src.reliability_rating
                    )}`}
                  >
                    Hạng {src.reliability_rating}
                  </span>
                  <span className="text-[10px] font-mono text-stone-400 uppercase">{src.source_type}</span>
                </div>

                <h4 className="text-sm font-bold text-stone-900 leading-snug mb-1">
                  {src.title}
                </h4>
                <p className="text-xs font-semibold text-emerald-800 mb-2">
                  {src.publisher}
                </p>

                <div className="p-3 bg-stone-50 rounded-xl border border-stone-100 text-xs text-stone-600 italic leading-relaxed mb-3">
                  "{src.snapshot_excerpt}"
                </div>
              </div>

              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                <span className="text-[10px] text-stone-400 font-mono">ID: {src.id}</span>
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-emerald-800 font-semibold hover:underline text-[11px]"
                  >
                    <span>Xem nguồn gốc</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
