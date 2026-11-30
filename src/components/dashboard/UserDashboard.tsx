import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Heart, 
  User, 
  Eye, 
  Trash2, 
  CheckCircle, 
  PauseCircle, 
  PlayCircle, 
  PlusCircle, 
  ShieldCheck, 
  Edit3, 
  ExternalLink,
  MessageCircle,
  Phone,
  Calendar,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Property, Favorite, PropertyStatus, PropertyLead } from '../../types';
import { formatAOA, formatDate } from '../../utils/formatters';
import { 
  updatePropertyStatus, 
  deleteProperty, 
  getUserLeads, 
  updateLeadStatus 
} from '../../services/propertiesService';

interface UserDashboardProps {
  initialTab?: string;
  userProperties: Property[];
  favorites: Favorite[];
  onOpenPublish: () => void;
  onEditProperty: (property: Property) => void;
  onSelectProperty: (property: Property) => void;
  onRefresh: () => void;
  onClose: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  initialTab = 'properties',
  userProperties,
  favorites,
  onOpenPublish,
  onEditProperty,
  onSelectProperty,
  onRefresh,
  onClose
}) => {
  const { user, profile, updateProfileData } = useAuth();
  const [activeTab, setActiveTab] = useState<'properties' | 'leads' | 'favorites' | 'profile'>(
    (initialTab as any) || 'properties'
  );

  const [leads, setLeads] = useState<PropertyLead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  // Edit profile local state
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [phoneNumber, setPhoneNumber] = useState(profile?.phoneNumber || '');
  const [whatsappNumber, setWhatsappNumber] = useState(profile?.whatsappNumber || '');
  const [agencyName, setAgencyName] = useState(profile?.agencyName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (user) {
      loadLeads();
    }
  }, [user]);

  const loadLeads = async () => {
    if (!user) return;
    setLoadingLeads(true);
    try {
      const fetched = await getUserLeads(user.uid);
      setLeads(fetched);
    } catch (e) {
      console.warn('Error loading leads:', e);
    } finally {
      setLoadingLeads(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfileData({
      displayName,
      phoneNumber,
      whatsappNumber,
      agencyName,
      bio
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleStatusChange = async (propertyId: string, status: PropertyStatus) => {
    if (!user) return;
    try {
      await updatePropertyStatus(propertyId, status, user.uid, user.email || '', 'Alterado no painel do utilizador');
      onRefresh();
    } catch (e) {
      console.warn('Erro ao alterar estado do imóvel:', e);
    }
  };

  const handleDelete = async (propertyId: string) => {
    if (!user) return;
    if (confirm('Tem a certeza de que deseja eliminar este anúncio? Esta acção é irreversível.')) {
      await deleteProperty(propertyId, user.uid);
      onRefresh();
    }
  };

  const handleLeadStatus = async (leadId: string, status: PropertyLead['status']) => {
    await updateLeadStatus(leadId, status);
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
  };

  const totalViews = userProperties.reduce((acc, p) => acc + (p.viewsCount || 0), 0);
  const activeCount = userProperties.filter((p) => p.status === 'published').length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[92vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        
        {/* Top Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-900 text-white flex items-center justify-center font-bold">
              {profile?.displayName?.charAt(0) || 'U'}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 leading-tight">
                Painel do Utilizador — {profile?.displayName}
              </h2>
              <p className="text-xs text-zinc-500">
                {profile?.email} • Perfil {profile?.role?.toUpperCase()}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-xs font-bold"
          >
            Fechar Painel
          </button>
        </div>

        {/* Dashboard Tabs */}
        <div className="px-6 border-b border-zinc-100 bg-zinc-50 flex gap-2 pt-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('properties')}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'properties'
                ? 'bg-white text-emerald-900 border-emerald-800 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900 border-transparent'
            }`}
          >
            <Building2 className="w-4 h-4 text-emerald-700" />
            Meus Imóveis ({userProperties.length})
          </button>

          <button
            onClick={() => setActiveTab('leads')}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'leads'
                ? 'bg-white text-emerald-900 border-emerald-800 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900 border-transparent'
            }`}
          >
            <Calendar className="w-4 h-4 text-emerald-700" />
            Pedidos de Visita ({leads.length})
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'favorites'
                ? 'bg-white text-emerald-900 border-emerald-800 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900 border-transparent'
            }`}
          >
            <Heart className="w-4 h-4 text-rose-500" />
            Favoritos ({favorites.length})
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-4 font-bold text-xs rounded-t-xl transition-all flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'profile'
                ? 'bg-white text-emerald-900 border-emerald-800 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900 border-transparent'
            }`}
          >
            <User className="w-4 h-4 text-zinc-600" />
            Meu Perfil & Contactos
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 flex-1">
          
          {/* TAB 1: PROPERTIES */}
          {activeTab === 'properties' && (
            <div className="space-y-6">
              
              {/* Stats Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <p className="text-xs font-bold text-emerald-800 uppercase">Imóveis Publicados</p>
                  <p className="text-2xl font-black text-emerald-950 mt-1">{activeCount}</p>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <p className="text-xs font-bold text-zinc-600 uppercase">Total Anúncios</p>
                  <p className="text-2xl font-black text-zinc-900 mt-1">{userProperties.length}</p>
                </div>
                <div className="p-4 rounded-2xl bg-teal-50 border border-teal-100">
                  <p className="text-xs font-bold text-teal-800 uppercase">Visualizações Acumuladas</p>
                  <p className="text-2xl font-black text-teal-950 mt-1">{totalViews}</p>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900">Gerir Meus Anúncios</h3>
                <button
                  onClick={onOpenPublish}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-300" />
                  Publicar Novo Imóvel
                </button>
              </div>

              {/* Properties List */}
              {userProperties.length === 0 ? (
                <div className="py-12 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200 p-8 space-y-3">
                  <Building2 className="w-10 h-10 text-zinc-400 mx-auto" />
                  <h4 className="text-sm font-bold text-zinc-800">Ainda não tem imóveis publicados</h4>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Publique gratuitamente moradias, apartamentos ou terrenos para venda e arrendamento em Angola.
                  </p>
                  <button
                    onClick={onOpenPublish}
                    className="mt-2 px-5 py-2.5 bg-emerald-800 text-white rounded-xl text-xs font-bold"
                  >
                    Publicar Meu Primeiro Imóvel
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {userProperties.map((prop) => (
                    <div
                      key={prop.id}
                      className="p-4 bg-white rounded-2xl border border-zinc-200 hover:border-emerald-600/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={prop.images[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&q=80'}
                          alt={prop.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase ${
                              prop.status === 'published' ? 'bg-emerald-100 text-emerald-800' :
                              prop.status === 'in_review' ? 'bg-amber-100 text-amber-800' :
                              prop.status === 'draft' ? 'bg-zinc-200 text-zinc-800' :
                              prop.status === 'sold' ? 'bg-zinc-200 text-zinc-700' :
                              prop.status === 'rented' ? 'bg-teal-100 text-teal-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {prop.status === 'published' ? 'Publicado' :
                               prop.status === 'in_review' ? 'Em Revisão' :
                               prop.status === 'draft' ? 'Rascunho' :
                               prop.status === 'sold' ? 'Vendido' :
                               prop.status === 'rented' ? 'Arrendado' :
                               prop.status === 'suspended' ? 'Suspenso' :
                               prop.status === 'rejected' ? 'Rejeitado' :
                               prop.status === 'archived' ? 'Arquivado' : prop.status}
                            </span>
                            <span className="text-xs font-black text-emerald-950 font-serif">
                              {formatAOA(prop.price, prop.businessType)}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-zinc-900 line-clamp-1">{prop.title}</h4>
                          <p className="text-[11px] text-zinc-500">
                            {prop.neighborhood}, {prop.municipality} • Publicado em {formatDate(prop.createdAt)}
                          </p>
                        </div>
                      </div>

                      {/* Management Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => onEditProperty(prop)}
                          className="p-2 text-emerald-800 hover:bg-emerald-50 rounded-lg flex items-center gap-1 text-xs font-bold"
                          title="Editar Anúncio"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span className="hidden sm:inline">Editar</span>
                        </button>

                        <button
                          onClick={() => onSelectProperty(prop)}
                          className="p-2 text-zinc-600 hover:text-emerald-800 rounded-lg hover:bg-zinc-100"
                          title="Visualizar página"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>

                        {prop.status === 'published' ? (
                          <>
                            <button
                              onClick={() => handleStatusChange(prop.id, 'sold')}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg"
                            >
                              Marcar Vendido
                            </button>
                            <button
                              onClick={() => handleStatusChange(prop.id, 'rented')}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg"
                            >
                              Marcar Arrendado
                            </button>
                            <button
                              onClick={() => handleStatusChange(prop.id, 'suspended')}
                              className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg"
                              title="Pausar anúncio"
                            >
                              <PauseCircle className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(prop.id, 'published')}
                            className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg flex items-center gap-1"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            Reactivar
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(prop.id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                          title="Eliminar anúncio"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* TAB 2: LEADS & INQUIRIES */}
          {activeTab === 'leads' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-900">
                Pedidos de Visita e Contactos Recebidos
              </h3>

              {leads.length === 0 ? (
                <div className="py-12 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200 p-8 space-y-2">
                  <Calendar className="w-8 h-8 text-zinc-300 mx-auto" />
                  <p className="text-xs text-zinc-600">Ainda não recebeu pedidos de visita nos seus imóveis.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {leads.map((lead) => {
                    const waLink = `https://wa.me/${lead.senderPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Olá ${lead.senderName}, vi o seu pedido de visita no KumbuCasa para o imóvel "${lead.propertyTitle}".`)}`;
                    return (
                      <div
                        key={lead.id}
                        className="p-4 bg-white rounded-2xl border border-zinc-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase ${
                              lead.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                              lead.status === 'contacted' ? 'bg-teal-100 text-teal-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {lead.status === 'completed' ? 'Concluído' :
                               lead.status === 'contacted' ? 'Contactado' : 'Pendente'}
                            </span>
                            <span className="text-xs font-bold text-zinc-900">
                              {lead.senderName} ({lead.senderPhone})
                            </span>
                          </div>

                          <p className="text-xs text-emerald-900 font-semibold">
                            Imóvel: {lead.propertyTitle}
                          </p>

                          {lead.preferredDate && (
                            <p className="text-xs text-zinc-600 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-zinc-400" />
                              Data sugerida: <span className="font-semibold text-zinc-800">{lead.preferredDate} às {lead.preferredTime || '10:00'}</span>
                            </p>
                          )}

                          <p className="text-xs text-zinc-700 italic">
                            "{lead.message}"
                          </p>

                          <p className="text-[10px] text-zinc-400">
                            Recebido em: {formatDate(lead.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          {lead.status !== 'completed' && (
                            <button
                              onClick={() => handleLeadStatus(lead.id, 'completed')}
                              className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-xs font-semibold"
                            >
                              Concluir
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FAVORITES */}
          {activeTab === 'favorites' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-900">Imóveis Marcados nos Favoritos</h3>
              {favorites.length === 0 ? (
                <div className="py-12 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200 p-8 space-y-2">
                  <Heart className="w-8 h-8 text-zinc-300 mx-auto" />
                  <p className="text-xs text-zinc-600">Ainda não guardou nenhum imóvel.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {favorites.map((fav) => (
                    <div
                      key={fav.id}
                      className="p-3 rounded-2xl border border-zinc-200 hover:border-emerald-600/30 bg-white shadow-xs space-y-2"
                    >
                      <img
                        src={fav.propertyImage || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80'}
                        alt={fav.propertyTitle}
                        className="w-full aspect-16/10 object-cover rounded-xl"
                      />
                      <p className="text-sm font-black text-emerald-950 font-serif">
                        {formatAOA(fav.propertyPrice)}
                      </p>
                      <p className="text-xs font-bold text-zinc-800 line-clamp-1">{fav.propertyTitle}</p>
                      <p className="text-[11px] text-zinc-500">{fav.propertyLocation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PROFILE */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-xl space-y-4">
              <h3 className="text-sm font-bold text-zinc-900">Informações Pessoais & Contactos</h3>

              {profileSaved && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Perfil actualizado com sucesso!
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">Nome de Apresentação</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1">Telefone Principal</label>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+244 952 164 306"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-zinc-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1">WhatsApp de Atendimento</label>
                  <input
                    type="text"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+244 952 164 306"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-zinc-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">Empresa ou Imobiliária (opcional)</label>
                <input
                  type="text"
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  placeholder="Ex: Luanda Prestige Imobiliária"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">Breve Biografia / Apresentação</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Conte um pouco sobre a sua experiência ou agência no mercado de Luanda..."
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs text-zinc-800"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-xs"
              >
                Guardar Alterações
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
