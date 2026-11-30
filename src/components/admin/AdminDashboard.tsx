import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Sparkles, 
  Flag, 
  History, 
  Building2, 
  Eye, 
  RefreshCw,
  Search,
  ExternalLink,
  Database,
  CheckCircle2,
  Copy,
  Check,
  Server,
  Lock,
  ArrowRight
} from 'lucide-react';
import { Property, Report, AuditLog, PropertyStatus } from '../../types';
import { 
  getAllProperties,
  updatePropertyStatus, 
  togglePropertyFeatured, 
  getAllReports, 
  updateReportStatus, 
  getAuditLogs,
  seedPropertiesIfEmpty 
} from '../../services/propertiesService';
import { analyzePropertyRiskWithAI } from '../../services/geminiService';
import { checkSupabaseHealth, seedSupabaseWithInitialProperties, SupabaseHealth } from '../../services/supabaseService';
import { SUPABASE_URL } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import { formatAOA, formatDate } from '../../utils/formatters';

interface AdminDashboardProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
  onRefresh: () => void;
  onClose: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  properties,
  onSelectProperty,
  onRefresh,
  onClose
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'moderation' | 'reports' | 'all_properties' | 'audit' | 'supabase'>('moderation');
  const [reports, setReports] = useState<Report[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loadingExtras, setLoadingExtras] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [aiOpinions, setAiOpinions] = useState<Record<string, string>>({});
  const [loadingAi, setLoadingAi] = useState<Record<string, boolean>>({});
  
  // Supabase & Admin states
  const [adminProperties, setAdminProperties] = useState<Property[]>(properties);
  const [supabaseHealth, setSupabaseHealth] = useState<SupabaseHealth | null>(null);
  const [checkingSupabase, setCheckingSupabase] = useState(false);
  const [syncingSupabase, setSyncingSupabase] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [supabaseMessage, setSupabaseMessage] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    loadExtras();
    runCheckSupabase();
  }, []);

  useEffect(() => {
    if (adminProperties.length === 0 && properties.length > 0) {
      setAdminProperties(properties);
    }
  }, [properties]);

  const runCheckSupabase = async () => {
    setCheckingSupabase(true);
    try {
      const health = await checkSupabaseHealth();
      setSupabaseHealth(health);
    } catch (e) {
      console.warn('Error checking supabase:', e);
    } finally {
      setCheckingSupabase(false);
    }
  };

  const handleSyncToSupabase = async () => {
    setSyncingSupabase(true);
    setSupabaseMessage(null);
    try {
      const res = await seedSupabaseWithInitialProperties();
      if (res.rlsBlocked) {
        setSupabaseMessage('Atenção: A tabela "properties" tem RLS ativo no Supabase que restringe inserções da chave anónima. Execute o script SQL abaixo no SQL Editor do Supabase para desbloquear.');
      } else if (res.count > 0) {
        setSupabaseMessage(`Sucesso! ${res.count} imóveis sincronizados com o Supabase.`);
        runCheckSupabase();
        onRefresh();
        loadExtras();
      } else {
        setSupabaseMessage(res.error ? `Erro: ${res.error}` : 'Nenhum imóvel foi inserido.');
      }
    } catch (err) {
      setSupabaseMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setSyncingSupabase(false);
    }
  };

  const loadExtras = async () => {
    setLoadingExtras(true);
    try {
      const [allProps, reps, logs] = await Promise.all([
        getAllProperties(),
        getAllReports(),
        getAuditLogs()
      ]);
      if (allProps.length > 0) {
        setAdminProperties(allProps);
      } else {
        setAdminProperties(properties);
      }
      setReports(reps);
      setAuditLogs(logs);
    } catch (e) {
      console.warn('Error loading admin extras:', e);
    } finally {
      setLoadingExtras(false);
    }
  };

  const handleUpdateStatus = async (propertyId: string, status: PropertyStatus, reason: string) => {
    if (!user) return;
    setActionFeedback(null);
    try {
      await updatePropertyStatus(propertyId, status, user.uid, user.email || 'admin@kumbucasa.ao', reason);
      setActionFeedback({ text: `Estado do imóvel actualizado com sucesso.`, type: 'success' });
      onRefresh();
      await loadExtras();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setActionFeedback({ text: `Erro ao actualizar estado: ${msg}`, type: 'error' });
    }
  };

  const handleToggleFeatured = async (propertyId: string, currentState: boolean) => {
    if (!user) return;
    setActionFeedback(null);
    try {
      await togglePropertyFeatured(propertyId, !currentState, user.uid, user.email || 'admin@kumbucasa.ao');
      setActionFeedback({ text: 'Destaque actualizado com sucesso.', type: 'success' });
      onRefresh();
      await loadExtras();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setActionFeedback({ text: `Erro ao actualizar destaque: ${msg}`, type: 'error' });
    }
  };

  const handleResolveReport = async (reportId: string, status: Report['status'], notes: string) => {
    if (!user) return;
    setActionFeedback(null);
    try {
      await updateReportStatus(reportId, status, notes, user.uid, user.email || 'admin@kumbucasa.ao');
      setActionFeedback({ text: 'Denúncia actualizada com sucesso.', type: 'success' });
      await loadExtras();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setActionFeedback({ text: `Erro ao actualizar denúncia: ${msg}`, type: 'error' });
    }
  };

  const handleGetAiOpinion = async (item: Property) => {
    setLoadingAi((prev) => ({ ...prev, [item.id]: true }));
    try {
      const opinion = await analyzePropertyRiskWithAI(item);
      setAiOpinions((prev) => ({ ...prev, [item.id]: opinion }));
    } catch (e) {
      console.warn('AI analysis error:', e);
    } finally {
      setLoadingAi((prev) => ({ ...prev, [item.id]: false }));
    }
  };

  const handleReSeed = async () => {
    setSeeding(true);
    setActionFeedback(null);
    try {
      await seedPropertiesIfEmpty();
      onRefresh();
      await loadExtras();
      setActionFeedback({ text: 'Catálogo sincronizado com sucesso!', type: 'success' });
    } catch (err) {
      setActionFeedback({ text: err instanceof Error ? err.message : String(err), type: 'error' });
    } finally {
      setSeeding(false);
    }
  };

  const managedProperties = adminProperties.length > 0 ? adminProperties : properties;

  // Metrics
  const totalCount = managedProperties.length;
  const publishedCount = managedProperties.filter((p) => p.status === 'published').length;
  const inReviewCount = managedProperties.filter((p) => p.status === 'in_review').length;
  const suspendedCount = managedProperties.filter((p) => p.status === 'suspended' || p.status === 'rejected' || p.status === 'archived').length;
  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  // Filtered properties
  const filteredAll = managedProperties.filter((p) => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.municipality.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.ownerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const inReviewList = managedProperties.filter((p) => p.status === 'in_review');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl w-full max-w-6xl max-h-[94vh] overflow-y-auto shadow-2xl relative flex flex-col">
        
        {/* Admin Header */}
        <div className="sticky top-0 z-20 bg-emerald-950 text-white px-6 py-4 flex items-center justify-between border-b border-emerald-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-800 text-emerald-300 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-serif leading-tight">
                Painel Administrativo & Moderação KumbuCasa
              </h2>
              <p className="text-xs text-emerald-200/70">
                Gestão central de anúncios, relatórios de risco, denúncias e trilha de auditoria
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReSeed}
              disabled={seeding}
              className="px-3 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-xs font-semibold text-emerald-200 border border-emerald-700/50 flex items-center gap-1.5"
              title="Sincronizar base de dados"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Repor Amostras</span>
            </button>

            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              Sair do Admin
            </button>
          </div>
        </div>

        {/* Metrics Banner */}
        <div className="p-6 bg-zinc-50 border-b border-zinc-200 grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 bg-white rounded-2xl border border-zinc-200">
            <span className="text-[11px] font-bold text-zinc-500 uppercase">Total Imóveis</span>
            <p className="text-2xl font-black text-zinc-900 mt-0.5">{totalCount}</p>
          </div>
          <div className="p-3 bg-white rounded-2xl border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-700 uppercase">Publicados</span>
            <p className="text-2xl font-black text-emerald-800 mt-0.5">{publishedCount}</p>
          </div>
          <div className="p-3 bg-white rounded-2xl border border-amber-200">
            <span className="text-[11px] font-bold text-amber-700 uppercase">Em Revisão</span>
            <p className="text-2xl font-black text-amber-800 mt-0.5">{inReviewCount}</p>
          </div>
          <div className="p-3 bg-white rounded-2xl border border-rose-200">
            <span className="text-[11px] font-bold text-rose-700 uppercase">Denúncias</span>
            <p className="text-2xl font-black text-rose-800 mt-0.5">{pendingReportsCount}</p>
          </div>
          <div className="p-3 bg-white rounded-2xl border border-zinc-200 col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-zinc-500 uppercase">Suspensos</span>
            <p className="text-2xl font-black text-zinc-700 mt-0.5">{suspendedCount}</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-zinc-200 bg-white flex gap-2 pt-2">
          <button
            onClick={() => setActiveTab('moderation')}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'moderation'
                ? 'border-emerald-800 text-emerald-900 bg-emerald-50/50'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Fila de Moderação ({inReviewList.length})
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'reports'
                ? 'border-emerald-800 text-emerald-900 bg-emerald-50/50'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Flag className="w-4 h-4 text-rose-600" />
            Denúncias ({reports.length})
          </button>

          <button
            onClick={() => setActiveTab('all_properties')}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'all_properties'
                ? 'border-emerald-800 text-emerald-900 bg-emerald-50/50'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Building2 className="w-4 h-4 text-emerald-700" />
            Todos os Imóveis ({managedProperties.length})
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'audit'
                ? 'border-emerald-800 text-emerald-900 bg-emerald-50/50'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <History className="w-4 h-4 text-zinc-600" />
            Auditoria ({auditLogs.length})
          </button>

          <button
            onClick={() => {
              setActiveTab('supabase');
              runCheckSupabase();
            }}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'supabase'
                ? 'border-emerald-800 text-emerald-900 bg-emerald-50/50'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Database className="w-4 h-4 text-emerald-600" />
            Supabase DB
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 flex-1 space-y-6">
          {actionFeedback && (
            <div className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
              actionFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              <span>{actionFeedback.text}</span>
              <button onClick={() => setActionFeedback(null)} className="font-bold opacity-70 hover:opacity-100">✕</button>
            </div>
          )}
          
          {/* TAB 1: MODERATION QUEUE */}
          {activeTab === 'moderation' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">Anúncios Retidos para Revisão Manual</h3>
                  <p className="text-xs text-zinc-500">
                    Imóveis classificados com risco moderado ou elevado por regras objectivas de segurança
                  </p>
                </div>
              </div>

              {inReviewList.length === 0 ? (
                <div className="py-12 text-center bg-emerald-50/40 rounded-2xl border border-emerald-100 p-8 space-y-2">
                  <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-bold text-emerald-900">Tudo em dia na Fila de Moderação</h4>
                  <p className="text-xs text-emerald-700 max-w-md mx-auto">
                    Não existem anúncios pendentes de aprovação neste momento. Os anúncios com baixo risco são auto-publicados.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {inReviewList.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-white rounded-2xl border border-amber-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.images[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&q=80'}
                          alt={item.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-sm bg-rose-100 text-rose-800 uppercase">
                              Risco {item.riskLevel.toUpperCase()}
                            </span>
                            <span className="text-xs font-black text-emerald-950 font-serif">
                              {formatAOA(item.price, item.businessType)}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-zinc-900 line-clamp-1">{item.title}</h4>
                          <p className="text-[11px] text-zinc-500">
                            Anunciante: {item.ownerName} ({item.ownerEmail}) • {item.neighborhood}, {item.municipality}
                          </p>
                          {item.moderationNotes && (
                            <p className="text-[11px] text-amber-800 font-medium mt-1">
                              Motivo da retenção: {item.moderationNotes}
                            </p>
                          )}
                          {aiOpinions[item.id] && (
                            <div className="mt-2 p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-0.5">
                              <span className="font-bold flex items-center gap-1 text-[11px] text-emerald-800">
                                <Sparkles className="w-3 h-3 text-amber-500" />
                                Parecer Técnico da IA:
                              </span>
                              <p className="text-[11px] leading-relaxed">{aiOpinions[item.id]}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Approval / Reject CTAs */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                        <button
                          onClick={() => handleGetAiOpinion(item)}
                          disabled={loadingAi[item.id]}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-900 to-teal-950 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                          title="Analisar conformidade e risco com IA"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          <span>{loadingAi[item.id] ? 'A analisar...' : 'Parecer IA'}</span>
                        </button>
                        <button
                          onClick={() => onSelectProperty(item)}
                          className="p-2 text-zinc-600 hover:bg-zinc-100 rounded-lg text-xs"
                          title="Inspecionar"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(item.id, 'published', 'Aprovado pelo administrador')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Aprovar & Publicar
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(item.id, 'rejected', 'Rejeitado por incumprimento das regras')}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Rejeitar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: REPORTS */}
          {activeTab === 'reports' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-900">Denúncias Submetidas por Utilizadores</h3>
              {reports.length === 0 ? (
                <div className="py-12 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200 p-8">
                  <Flag className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                  <p className="text-xs text-zinc-600">Nenhuma denúncia registada no sistema.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="p-4 bg-white rounded-2xl border border-zinc-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase ${
                            rep.status === 'pending' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {rep.status === 'pending' ? 'Pendente' : 'Revisto'}
                          </span>
                          <span className="text-xs font-bold text-zinc-900 capitalize">
                            Motivo: {rep.reason.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-zinc-800">
                          Imóvel: {rep.propertyTitle} (ID: {rep.propertyId})
                        </p>
                        <p className="text-[11px] text-zinc-600 italic">
                          "{rep.description}"
                        </p>
                        <p className="text-[10px] text-zinc-400">
                          Denunciante: {rep.reporterEmail} • {formatDate(rep.createdAt)}
                        </p>
                      </div>

                      {rep.status === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleUpdateStatus(rep.propertyId, 'suspended', 'Suspenso após análise de denúncia')}
                            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                          >
                            Suspender Imóvel
                          </button>
                          <button
                            onClick={() => handleResolveReport(rep.id, 'dismissed', 'Denúncia improcedente')}
                            className="px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold"
                          >
                            Descartar
                          </button>
                          <button
                            onClick={() => handleResolveReport(rep.id, 'reviewed', 'Analisado com sucesso')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold"
                          >
                            Resolver
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ALL PROPERTIES */}
          {activeTab === 'all_properties' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Filtrar por título, zona ou proprietário..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-zinc-800 focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-zinc-200">
                <table className="w-full text-left text-xs text-zinc-700">
                  <thead className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 border-b border-zinc-200">
                    <tr>
                      <th className="p-3">Imóvel</th>
                      <th className="p-3">Preço (Kz)</th>
                      <th className="p-3">Localização</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3">Destaque</th>
                      <th className="p-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredAll.map((prop) => (
                      <tr key={prop.id} className="hover:bg-zinc-50/80">
                        <td className="p-3 flex items-center gap-2 max-w-xs">
                          <img
                            src={prop.images[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=100&q=80'}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-zinc-900 truncate">{prop.title}</p>
                            <p className="text-[10px] text-zinc-400 truncate">{prop.ownerName}</p>
                          </div>
                        </td>
                        <td className="p-3 font-bold font-serif text-emerald-950">
                          {formatAOA(prop.price, prop.businessType)}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {prop.neighborhood}, {prop.municipality}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-sm font-bold text-[10px] uppercase ${
                            prop.status === 'published' ? 'bg-emerald-100 text-emerald-800' :
                            prop.status === 'in_review' ? 'bg-amber-100 text-amber-800' :
                            prop.status === 'suspended' ? 'bg-rose-100 text-rose-800' : 'bg-zinc-100 text-zinc-700'
                          }`}>
                            {prop.status === 'published' ? 'Publicado' :
                             prop.status === 'in_review' ? 'Em Revisão' :
                             prop.status === 'suspended' ? 'Suspenso' :
                             prop.status === 'rejected' ? 'Rejeitado' :
                             prop.status === 'draft' ? 'Rascunho' :
                             prop.status === 'sold' ? 'Vendido' :
                             prop.status === 'rented' ? 'Arrendado' : prop.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => handleToggleFeatured(prop.id, !!prop.isFeatured)}
                            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                              prop.isFeatured ? 'bg-amber-100 text-amber-800' : 'bg-zinc-100 text-zinc-500'
                            }`}
                            title="Alternar Destaque"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            {prop.isFeatured ? 'Sim' : 'Não'}
                          </button>
                        </td>
                        <td className="p-3 text-right whitespace-nowrap space-x-1">
                          <button
                            onClick={() => onSelectProperty(prop)}
                            className="p-1.5 text-zinc-600 hover:text-emerald-800"
                            title="Ver"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          {prop.status !== 'published' ? (
                            <button
                              onClick={() => handleUpdateStatus(prop.id, 'published', 'Aprovado pelo admin')}
                              className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded font-semibold text-[11px]"
                            >
                              Publicar
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUpdateStatus(prop.id, 'suspended', 'Suspenso temporariamente pelo admin')}
                              className="px-2 py-1 bg-rose-100 text-rose-800 rounded font-semibold text-[11px]"
                            >
                              Suspender
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: AUDIT LOGS */}
          {activeTab === 'audit' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-zinc-900">Histórico de Auditoria & Decisões</h3>
              {auditLogs.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500">Sem registos recentes.</div>
              ) : (
                <div className="space-y-2">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs flex items-start justify-between gap-4">
                      <div>
                        <span className="font-mono font-bold text-emerald-900">{log.action}</span>
                        <p className="text-zinc-700 mt-0.5">{log.details}</p>
                        <p className="text-[10px] text-zinc-400 mt-1">Por: {log.performedByEmail || log.performedBy}</p>
                      </div>
                      <span className="text-[10px] text-zinc-400 shrink-0">{formatDate(log.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SUPABASE DATABASE MANAGEMENT */}
          {activeTab === 'supabase' && (
            <div className="space-y-6">
              {/* Connection Status Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950 via-teal-950 to-emerald-900 text-white shadow-lg relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                      </span>
                      <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                        Supabase Conectado
                      </span>
                    </div>
                    <h3 className="text-lg font-bold font-serif text-white">
                      Projeto fsxfvcpbkhvewfefgliq.supabase.co
                    </h3>
                    <p className="text-xs text-emerald-200/80 font-mono">
                      Endpoint: {SUPABASE_URL}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={runCheckSupabase}
                      disabled={checkingSupabase}
                      className="px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${checkingSupabase ? 'animate-spin' : ''}`} />
                      {checkingSupabase ? 'A verificar...' : 'Testar Conexão'}
                    </button>
                    <button
                      onClick={handleSyncToSupabase}
                      disabled={syncingSupabase}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Database className={`w-3.5 h-3.5 ${syncingSupabase ? 'animate-spin' : ''}`} />
                      {syncingSupabase ? 'A sincronizar...' : 'Sincronizar Imóveis'}
                    </button>
                  </div>
                </div>

                {/* Health details pills */}
                <div className="mt-4 pt-4 border-t border-emerald-800/60 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-emerald-300/70 text-[10px] uppercase font-bold">Estado</span>
                    <p className="font-semibold text-white">
                      {supabaseHealth?.connected ? '✅ Operacional' : '⚠️ A verificar'}
                    </p>
                  </div>
                  <div>
                    <span className="text-emerald-300/70 text-[10px] uppercase font-bold">Latência</span>
                    <p className="font-semibold text-white">
                      {supabaseHealth?.latencyMs ? `${supabaseHealth.latencyMs} ms` : '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-emerald-300/70 text-[10px] uppercase font-bold">Imóveis no Supabase</span>
                    <p className="font-semibold text-white">
                      {supabaseHealth?.propertiesCount ?? 0} registados
                    </p>
                  </div>
                  <div>
                    <span className="text-emerald-300/70 text-[10px] uppercase font-bold">Escrita Direta (RLS)</span>
                    <p className="font-semibold text-white">
                      {supabaseHealth?.rlsWritable ? '✅ Aberta' : '🔒 Restrita por RLS'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Toast/Notification if any */}
              {supabaseMessage && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold">{supabaseMessage}</p>
                  </div>
                  <button onClick={() => setSupabaseMessage(null)} className="text-amber-700 hover:text-amber-900 font-bold">✕</button>
                </div>
              )}

              {/* Tables Status */}
              <div>
                <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider mb-3">
                  Tabelas Detectadas no seu Supabase
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-emerald-950 font-mono">public.properties</span>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800">Conectada</span>
                    </div>
                    <p className="text-[11px] text-zinc-600 mt-1">Armazenamento dos anúncios imobiliários de Angola com preços em AOA.</p>
                  </div>

                  <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-emerald-950 font-mono">public.profiles</span>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800">Conectada</span>
                    </div>
                    <p className="text-[11px] text-zinc-600 mt-1">Perfis de corretores, agências imobiliárias e proprietários.</p>
                  </div>

                  <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-emerald-950 font-mono">public.favorites</span>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800">Conectada</span>
                    </div>
                    <p className="text-[11px] text-zinc-600 mt-1">Lista de imóveis favoritos guardados pelos utilizadores.</p>
                  </div>
                </div>
              </div>

              {/* SQL Migration & RLS Guide */}
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                      <Lock className="w-4 h-4 text-emerald-700" />
                      Script SQL de Configuração & Políticas RLS
                    </h4>
                    <p className="text-xs text-zinc-600 mt-0.5">
                      Para permitir inserção de novos anúncios e desbloquear todas as tabelas no Supabase:
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const sqlContent = `-- ==============================================================================
-- KUMBUCASA — POLÍTICAS RLS E EXPANSÃO DO ESQUEMA SUPABASE
-- ==============================================================================
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir leitura pública de imóveis" ON public.properties;
CREATE POLICY "Permitir leitura pública de imóveis" ON public.properties FOR SELECT USING (true);
DROP POLICY IF EXISTS "Permitir inserção de imóveis" ON public.properties;
CREATE POLICY "Permitir inserção de imóveis" ON public.properties FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Permitir actualização de imóveis" ON public.properties;
CREATE POLICY "Permitir actualização de imóveis" ON public.properties FOR UPDATE USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Permitir eliminação de imóveis" ON public.properties;
CREATE POLICY "Permitir eliminação de imóveis" ON public.properties FOR DELETE USING (true);

ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS business_type TEXT DEFAULT 'venda';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS neighborhood TEXT DEFAULT 'Central';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS area NUMERIC DEFAULT 120;
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS parking_spots INTEGER DEFAULT 1;
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS features TEXT[] DEFAULT '{}';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0;
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS risk_level TEXT DEFAULT 'low';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS moderation_notes TEXT DEFAULT 'Aprovado';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS owner_name TEXT DEFAULT 'Proprietário KumbuCasa';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS owner_phone TEXT DEFAULT '+244 923 000 000';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS owner_whatsapp TEXT DEFAULT '+244 923 000 000';

CREATE TABLE IF NOT EXISTS public.reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id TEXT,
  reporter_email TEXT,
  property_id TEXT,
  property_title TEXT,
  reason TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir acesso total a denúncias" ON public.reports;
CREATE POLICY "Permitir acesso total a denúncias" ON public.reports FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id TEXT NOT NULL,
  property_title TEXT,
  owner_id TEXT,
  sender_name TEXT NOT NULL,
  sender_phone TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  preferred_date TEXT,
  preferred_time TEXT,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir acesso a leads" ON public.leads;
CREATE POLICY "Permitir acesso a leads" ON public.leads FOR ALL USING (true) WITH CHECK (true);`;

                      navigator.clipboard.writeText(sqlContent);
                      setCopiedSql(true);
                      setTimeout(() => setCopiedSql(false), 2500);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto transition-colors"
                  >
                    {copiedSql ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copiado com Sucesso!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Código SQL</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-emerald-950 p-4 rounded-xl text-emerald-300 font-mono text-[11px] overflow-x-auto max-h-56 leading-relaxed border border-emerald-900">
                  <pre>{`-- 1. Políticas RLS para tabela 'properties'
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Permitir leitura pública" ON public.properties FOR SELECT USING (true);
CREATE POLICY "Permitir inserção pública" ON public.properties FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir actualização" ON public.properties FOR UPDATE USING (true) WITH CHECK (true);

-- 2. Colunas complementares de Angola
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS business_type TEXT DEFAULT 'venda';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS neighborhood TEXT DEFAULT 'Central';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS area NUMERIC DEFAULT 120;
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS features TEXT[] DEFAULT '{}';
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';`}</pre>
                </div>

                <div className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                  <span>💡</span>
                  <span>O ficheiro completo com todas as tabelas e dados iniciais está disponível em <code className="font-mono bg-zinc-200 px-1 py-0.5 rounded text-zinc-800">/supabase_schema.sql</code>.</span>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
