/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar, type TabId } from './components/Sidebar.js';
import { Header } from './components/Header.js';
import { DashboardView } from './components/DashboardView.js';
import { NicheResearchView } from './components/NicheResearchView.js';
import { NichesListView } from './components/NichesListView.js';
import { ProductsListView } from './components/ProductsListView.js';
import { EvidenceView } from './components/EvidenceView.js';
import { ApprovalsView } from './components/ApprovalsView.js';
import { FinancialSimulatorView } from './components/FinancialSimulatorView.js';
import { ContentJobsView } from './components/ContentJobsView.js';
import { RunHistoryView } from './components/RunHistoryView.js';
import { CostCenterView } from './components/CostCenterView.js';
import { IntegrationsView } from './components/IntegrationsView.js';
import { TrendRadarView } from './components/radar/TrendRadarView.js';
import { ApprovalModal } from './components/ApprovalModal.js';
import { ContentJobModal } from './components/ContentJobModal.js';
import { api } from './services/api.js';
import type {
  Niche,
  Product,
  EvidenceSource,
  EvidenceClaim,
  ApprovalEvent,
  ContentJob,
  ResearchRun,
  IntegrationConfig,
  CostEvent,
  AuditLog,
  ApprovalAction,
  TargetPlatform,
} from './types/index.js';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [demoFilter, setDemoFilter] = useState<'all' | 'live' | 'demo'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Core Data State
  const [summary, setSummary] = useState<any>(null);
  const [niches, setNiches] = useState<Niche[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [evidenceSources, setEvidenceSources] = useState<EvidenceSource[]>([]);
  const [evidenceClaims, setEvidenceClaims] = useState<EvidenceClaim[]>([]);
  const [approvals, setApprovals] = useState<ApprovalEvent[]>([]);
  const [contentJobs, setContentJobs] = useState<ContentJob[]>([]);
  const [researchRuns, setResearchRuns] = useState<ResearchRun[]>([]);
  const [costSummary, setCostSummary] = useState<any>({
    total_runs: 0,
    total_tokens_input: 0,
    total_tokens_output: 0,
    total_cost_usd: 0,
    total_cost_vnd: 0,
    exchange_rate: 25400,
  });
  const [costEvents, setCostEvents] = useState<CostEvent[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [trendsCount, setTrendsCount] = useState<number>(0);

  // Modals state
  const [approvalModal, setApprovalModal] = useState<{
    isOpen: boolean;
    entityType: 'niche' | 'product';
    entityId: string;
    entityTitle: string;
  }>({
    isOpen: false,
    entityType: 'niche',
    entityId: '',
    entityTitle: '',
  });

  const [contentJobModal, setContentJobModal] = useState<{
    isOpen: boolean;
    product: Product | null;
  }>({
    isOpen: false,
    product: null,
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const loadAllData = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);

      const [
        summaryRes,
        nichesRes,
        productsRes,
        sourcesRes,
        claimsRes,
        approvalsRes,
        jobsRes,
        costsRes,
        integsRes,
        auditRes,
      ] = await Promise.all([
        api.getSummary().catch(() => null),
        api.getNiches(true).catch(() => ({ success: false, data: [] })),
        api.getProducts(undefined, true).catch(() => ({ success: false, data: [] })),
        api.getEvidenceSources().catch(() => ({ success: false, data: [] })),
        api.getEvidenceClaims().catch(() => ({ success: false, data: [] })),
        api.getApprovals().catch(() => ({ success: false, data: [] })),
        api.getContentJobs().catch(() => ({ success: false, data: [] })),
        api.getCosts().catch(() => null),
        api.getIntegrations().catch(() => ({ success: false, data: [] })),
        api.getAuditLogs().catch(() => ({ success: false, data: [] })),
      ]);

      if (summaryRes?.success) setSummary(summaryRes.data);
      if (nichesRes?.success) setNiches(nichesRes.data);
      if (productsRes?.success) setProducts(productsRes.data);
      if (sourcesRes?.success) setEvidenceSources(sourcesRes.data);
      if (claimsRes?.success) setEvidenceClaims(claimsRes.data);
      if (approvalsRes?.success) setApprovals(approvalsRes.data);
      if (jobsRes?.success) setContentJobs(jobsRes.data);
      if (costsRes?.success) {
        setCostSummary(costsRes.summary);
        setCostEvents(costsRes.events);
      }
      if (integsRes?.success) setIntegrations(integsRes.data);
      if (auditRes?.success) setAuditLogs(auditRes.data);

      const runsRes = await api.getJobs().catch(() => ({ success: false, data: [] }));
      if (runsRes?.success) setResearchRuns(runsRes.data);

      const trendsRes = await api.getRadarTrends().catch(() => ({ success: false, data: [] }));
      if (trendsRes?.success) setTrendsCount(trendsRes.data.length);
    } catch (err) {
      console.error('Lỗi nạp dữ liệu:', err);
      setErrorMessage('Không thể kết nối đến máy chủ. Vui lòng tải lại trang.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Filtered Niches & Products based on demoFilter
  const visibleNiches = niches.filter((n) => {
    if (demoFilter === 'all') return true;
    if (demoFilter === 'live') return n.is_demo === 0;
    return n.is_demo === 1;
  });

  const visibleProducts = products.filter((p) => {
    if (demoFilter === 'all') return true;
    if (demoFilter === 'live') return p.is_demo === 0;
    return p.is_demo === 1;
  });

  const isGeminiConfigured = Boolean(
    integrations.find((i) => i.service_name === 'gemini_api')?.configured
  );

  // Actions
  const handleOpenApproval = (entityType: 'niche' | 'product', entityId: string, entityTitle: string) => {
    setApprovalModal({
      isOpen: true,
      entityType,
      entityId,
      entityTitle,
    });
  };

  const handleSubmitApproval = async (action: ApprovalAction, comment: string, reviewer: string) => {
    try {
      const res = await api.submitApproval({
        entity_type: approvalModal.entityType,
        entity_id: approvalModal.entityId,
        action,
        comment,
        reviewer,
      });

      setApprovals([res.data, ...approvals]);

      // Update local entity status
      if (approvalModal.entityType === 'niche') {
        setNiches((prev) =>
          prev.map((n) =>
            n.id === approvalModal.entityId
              ? { ...n, status: action === 'approved' ? 'approved' : action === 'rejected' ? 'rejected' : 'discovered' }
              : n
          )
        );
      } else {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === approvalModal.entityId
              ? { ...p, status: action === 'approved' ? 'approved' : action === 'rejected' ? 'rejected' : 'verified' }
              : p
          )
        );
      }

      showToast(`Đã ghi nhận quyết định: ${action.toUpperCase()}`);
      loadAllData();
    } catch (err) {
      alert(`Lỗi phê duyệt: ${(err as Error).message}`);
    }
  };

  const handleOpenContentJobModal = (product: Product) => {
    setContentJobModal({
      isOpen: true,
      product,
    });
  };

  const handleSubmitContentJob = async (payload: {
    product_id: string;
    niche_id: string;
    title: string;
    approved_claims: string[];
    evidence_refs: string[];
    target_platform: TargetPlatform;
    audience: string;
    content_brief: string;
    budget_limit_vnd: number;
  }) => {
    try {
      const res = await api.createContentJob(payload);
      setContentJobs([res.data, ...contentJobs]);
      showToast('Đã tạo hợp đồng bàn giao nội dung Phase 2 thành công!');
      setActiveTab('content-jobs');
      loadAllData();
    } catch (err) {
      alert(`Lỗi tạo hợp đồng bàn giao: ${(err as Error).message}`);
    }
  };

  const handleStartProductResearch = async (niche: Niche) => {
    const confirmRun = window.confirm(
      `Khởi tạo tác vụ thẩm định sản phẩm cho ngách "${niche.vietnamese_title}"?`
    );
    if (!confirmRun) return;

    try {
      showToast('Đang tiến hành tìm kiếm và thẩm định sản phẩm...');
      const res = await api.researchProducts({
        niche_id: niche.id,
        force_demo: !isGeminiConfigured,
      });

      setProducts([...res.products, ...products]);
      showToast(`Đã tìm thấy ${res.products.length} sản phẩm tiềm năng!`);
      setActiveTab('products');
      loadAllData();
    } catch (err) {
      alert(`Lỗi khảo sát sản phẩm: ${(err as Error).message}`);
    }
  };

  const handleResetDemo = async () => {
    const ok = window.confirm('Khôi phục toàn bộ cơ sở dữ liệu về mẫu chuẩn hóa ban đầu?');
    if (!ok) return;

    try {
      await api.resetDemo();
      showToast('Đã khôi phục dữ liệu mẫu ban đầu thành công.');
      await loadAllData();
    } catch (err) {
      alert(`Lỗi reset: ${(err as Error).message}`);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#fbfbfa] text-stone-900">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold shadow-lg border border-stone-800 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {toastMessage}
        </div>
      )}

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        counts={{
          niches: visibleNiches.length,
          products: visibleProducts.length,
          claims: evidenceClaims.length,
          contentJobs: contentJobs.length,
          trends: trendsCount,
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header
          activeTab={activeTab}
          demoFilter={demoFilter}
          onDemoFilterChange={setDemoFilter}
          onQuickResearch={() => setActiveTab('research')}
          onResetDemo={handleResetDemo}
          isGeminiConfigured={isGeminiConfigured}
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {errorMessage ? (
            <div className="p-8 text-center bg-rose-50 rounded-2xl border border-rose-200 text-rose-800">
              <p className="font-bold text-sm">{errorMessage}</p>
              <button
                onClick={loadAllData}
                className="mt-3 px-4 py-2 text-xs font-bold rounded-xl bg-rose-800 text-white"
              >
                Tải lại dữ liệu
              </button>
            </div>
          ) : isLoading && !summary ? (
            <div className="flex flex-col items-center justify-center h-64 text-stone-400 gap-3">
              <div className="w-8 h-8 border-3 border-emerald-800/30 border-t-emerald-800 rounded-full animate-spin" />
              <span className="text-xs font-mono font-medium text-stone-600">
                Đang nạp dữ liệu Affiliate Hub...
              </span>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  summary={summary}
                  niches={visibleNiches}
                  products={visibleProducts}
                  claims={evidenceClaims}
                  contentJobs={contentJobs}
                  onNavigate={setActiveTab}
                  onSelectNiche={(nicheId) => {
                    setActiveTab('niches');
                  }}
                />
              )}

              {activeTab === 'radar' && (
                <TrendRadarView
                  onTrendApprovedToNiche={(_trend, _niche) => {
                    loadAllData();
                    setActiveTab('niches');
                  }}
                  isGeminiConfigured={isGeminiConfigured}
                />
              )}

              {activeTab === 'research' && (
                <NicheResearchView
                  onNicheCreated={(newNiche) => {
                    setNiches([newNiche, ...niches]);
                    showToast('Đã lưu ngách mới vào hệ thống thành công!');
                  }}
                  onStartProductResearch={handleStartProductResearch}
                  onOpenApproval={handleOpenApproval}
                  isGeminiConfigured={isGeminiConfigured}
                />
              )}

              {activeTab === 'niches' && (
                <NichesListView
                  niches={visibleNiches}
                  onSelectNiche={(nicheId) => {
                    setActiveTab('products');
                  }}
                  onStartProductResearch={handleStartProductResearch}
                  onOpenApproval={handleOpenApproval}
                />
              )}

              {activeTab === 'products' && (
                <ProductsListView
                  products={visibleProducts}
                  niches={niches}
                  onOpenContentJobModal={handleOpenContentJobModal}
                  onOpenApproval={handleOpenApproval}
                />
              )}

              {activeTab === 'evidence' && (
                <EvidenceView
                  sources={evidenceSources}
                  claims={evidenceClaims}
                  onClaimUpdated={(updated) => {
                    setEvidenceClaims((prev) =>
                      prev.map((c) => (c.id === updated.id ? updated : c))
                    );
                    showToast('Đã cập nhật trạng thái đối soát dữ kiện!');
                  }}
                />
              )}

              {activeTab === 'approvals' && (
                <ApprovalsView
                  approvals={approvals}
                  auditLogs={auditLogs}
                  niches={visibleNiches}
                  products={visibleProducts}
                  onOpenApproval={handleOpenApproval}
                />
              )}

              {activeTab === 'financial' && <FinancialSimulatorView />}

              {activeTab === 'content-jobs' && (
                <ContentJobsView contentJobs={contentJobs} products={products} />
              )}

              {activeTab === 'history' && <RunHistoryView runs={researchRuns} />}

              {activeTab === 'costs' && (
                <CostCenterView summary={costSummary} events={costEvents} />
              )}

              {activeTab === 'integrations' && (
                <IntegrationsView
                  integrations={integrations}
                  onIntegrationUpdated={(updated) => {
                    setIntegrations((prev) =>
                      prev.map((i) => (i.id === updated.id ? updated : i))
                    );
                    showToast(`Đã kiểm tra ${updated.display_name}!`);
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Approval Modal */}
      <ApprovalModal
        isOpen={approvalModal.isOpen}
        onClose={() => setApprovalModal({ ...approvalModal, isOpen: false })}
        entityType={approvalModal.entityType}
        entityId={approvalModal.entityId}
        entityTitle={approvalModal.entityTitle}
        onSubmit={handleSubmitApproval}
      />

      {/* Content Job Modal */}
      {contentJobModal.product && (
        <ContentJobModal
          isOpen={contentJobModal.isOpen}
          onClose={() => setContentJobModal({ isOpen: false, product: null })}
          product={contentJobModal.product}
          claims={evidenceClaims.filter(
            (c) => c.entity_id === contentJobModal.product?.id
          )}
          onSubmit={handleSubmitContentJob}
        />
      )}
    </div>
  );
}
