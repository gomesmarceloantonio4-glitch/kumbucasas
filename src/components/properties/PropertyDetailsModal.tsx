import React, { useState } from 'react';
import { 
  X, 
  Heart, 
  Share2, 
  Flag, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  Car, 
  CheckCircle, 
  Phone, 
  MessageCircle, 
  ShieldCheck, 
  Calendar, 
  Eye, 
  AlertCircle,
  Copy,
  Check,
  Calculator,
  Clock,
  Send
} from 'lucide-react';
import { Property, PropertyLead } from '../../types';
import { formatAOA, formatDate, generateWhatsAppLink } from '../../utils/formatters';
import { submitPropertyLead } from '../../services/propertiesService';
import { useAuth } from '../../context/AuthContext';

interface PropertyDetailsModalProps {
  property: Property;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (property: Property) => void;
  onOpenReport: (property: Property) => void;
  onSelectSimilarProperty: (property: Property) => void;
  allProperties: Property[];
}

export const PropertyDetailsModal: React.FC<PropertyDetailsModalProps> = ({
  property,
  onClose,
  isFavorite,
  onToggleFavorite,
  onOpenReport,
  onSelectSimilarProperty,
  allProperties
}) => {
  const { user, profile } = useAuth();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'calculator' | 'schedule'>('details');

  // Visit Schedule Form state
  const [visitorName, setVisitorName] = useState(profile?.displayName || '');
  const [visitorPhone, setVisitorPhone] = useState(profile?.phoneNumber || profile?.whatsappNumber || '');
  const [visitorEmail, setVisitorEmail] = useState(user?.email || '');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00');
  const [visitMessage, setVisitMessage] = useState('Gostaria de agendar uma visita presencial para conhecer o imóvel.');
  const [isSubmittingVisit, setIsSubmittingVisit] = useState(false);
  const [visitSubmitted, setVisitSubmitted] = useState(false);

  const images = property.images && property.images.length > 0
    ? property.images
    : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'];

  const whatsappLink = generateWhatsAppLink(
    property.ownerWhatsapp || property.ownerPhone || '244923000000',
    property.title,
    property.price,
    property.businessType,
    property.id
  );

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: property.title,
        text: `Confira este imóvel no KumbuCasa: ${property.title} por ${formatAOA(property.price, property.businessType)}`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleScheduleVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorPhone.trim()) return;

    setIsSubmittingVisit(true);
    try {
      await submitPropertyLead({
        propertyId: property.id,
        propertyTitle: property.title,
        ownerId: property.ownerId,
        senderName: visitorName.trim(),
        senderPhone: visitorPhone.trim(),
        senderEmail: visitorEmail.trim() || 'contacto@kumbucasa.ao',
        preferredDate,
        preferredTime,
        message: visitMessage.trim()
      });
      setVisitSubmitted(true);
      setTimeout(() => {
        setVisitSubmitted(false);
        setActiveTab('details');
      }, 2500);
    } catch (err) {
      console.warn('Error submitting visit:', err);
    } finally {
      setIsSubmittingVisit(false);
    }
  };

  // Angola Tax & Legal Fee Calculations
  const price = property.price || 0;
  const isSale = property.businessType === 'venda';
  const ipTransmissao = isSale ? price * 0.02 : 0; // 2% Imposto Predial de Transmissão (Sisa em Angola)
  const impostoSelo = isSale ? price * 0.003 : 0; // 0.3% Imposto do Selo
  const despesasNotariais = isSale ? Math.min(price * 0.01, 800000) : 0; // Emolumentos e certidão predial
  const totalCustoCompra = price + ipTransmissao + impostoSelo + despesasNotariais;

  const caucaoArrendamento = !isSale ? price * 1 : 0; // 1 mês de caução estimada
  const adiantamentoSemestral = !isSale ? price * 6 : 0; // 6 meses adiantados comum em Luanda

  const similar = allProperties
    .filter((p) => p.id !== property.id && (p.municipality === property.municipality || p.propertyType === property.propertyType))
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        
        {/* Sticky Header with Close and Quick Actions */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white ${
              property.businessType === 'venda' ? 'bg-emerald-800' : 'bg-teal-700'
            }`}>
              {property.businessType === 'venda' ? 'Para Venda' : 'Para Arrendamento'}
            </span>
            <span className="text-xs font-semibold text-zinc-500 capitalize bg-zinc-100 px-2.5 py-1 rounded-full">
              {property.propertyType}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Share */}
            <button
              onClick={handleShare}
              className="p-2 rounded-xl text-zinc-600 hover:text-emerald-800 hover:bg-emerald-50 transition-colors"
              title="Partilhar Imóvel"
            >
              {copiedLink ? <Check className="w-5 h-5 text-emerald-600" /> : <Share2 className="w-5 h-5" />}
            </button>

            {/* Favorite */}
            <button
              onClick={() => onToggleFavorite(property)}
              className={`p-2 rounded-xl transition-colors ${
                isFavorite 
                  ? 'bg-rose-50 text-rose-600' 
                  : 'text-zinc-600 hover:text-rose-600 hover:bg-rose-50'
              }`}
              title="Guardar Imóvel"
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>

            {/* Report */}
            <button
              onClick={() => onOpenReport(property)}
              className="p-2 rounded-xl text-zinc-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
              title="Denunciar Anúncio"
            >
              <Flag className="w-5 h-5" />
            </button>

            {/* Close */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors ml-1"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Gallery Section */}
        <div className="p-6 pb-2">
          <div className="aspect-16/9 sm:aspect-21/9 w-full bg-zinc-950 rounded-2xl overflow-hidden relative shadow-inner">
            <img
              src={images[activeImageIndex]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
            {images.length > 1 && (
              <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1 rounded-full font-medium">
                {activeImageIndex + 1} de {images.length} fotos
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2.5 mt-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    activeImageIndex === idx
                      ? 'border-emerald-600 ring-2 ring-emerald-600/30'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modal Tab Navigation (Detalhes, Agendar Visita, Simulador de Impostos) */}
        <div className="px-6 border-b border-zinc-100 flex gap-2 pt-2 bg-zinc-50/70">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-2.5 px-4 text-xs font-bold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'details'
                ? 'border-emerald-800 text-emerald-950 bg-white shadow-xs'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Ficha do Imóvel
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`py-2.5 px-4 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'schedule'
                ? 'border-emerald-800 text-emerald-950 bg-white shadow-xs'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-700" />
            Agendar Visita
          </button>
          <button
            onClick={() => setActiveTab('calculator')}
            className={`py-2.5 px-4 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'calculator'
                ? 'border-emerald-800 text-emerald-950 bg-white shadow-xs'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Calculator className="w-3.5 h-3.5 text-emerald-700" />
            Simulador de Custos em Angola
          </button>
        </div>

        {/* TAB 1: DETAILS */}
        {activeTab === 'details' && (
          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Main Info (Col 1 & 2) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Price & Location Title */}
              <div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-black text-emerald-950 font-serif">
                    {formatAOA(property.price, property.businessType)}
                  </span>
                  {property.businessType === 'arrendamento' && (
                    <span className="text-sm font-semibold text-zinc-500">Kz / mês</span>
                  )}
                </div>

                <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 leading-snug">
                  {property.title}
                </h1>

                <div className="flex items-center gap-2 mt-2 text-sm text-zinc-600">
                  <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    Bairro {property.neighborhood}, {property.municipality}, Província de {property.province}
                  </span>
                </div>

                {property.addressReference && (
                  <p className="text-xs text-zinc-500 mt-1 italic pl-6">
                    Referência: {property.addressReference}
                  </p>
                )}
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Bed className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Quartos</p>
                    <p className="text-sm font-bold text-zinc-900">
                      {property.bedrooms > 0 ? `T${property.bedrooms}` : 'Sob consulta'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Bath className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Casas de Banho</p>
                    <p className="text-sm font-bold text-zinc-900">{property.bathrooms} WC</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Maximize2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Área Útil</p>
                    <p className="text-sm font-bold text-zinc-900">{property.area} m²</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Estacionamento</p>
                    <p className="text-sm font-bold text-zinc-900">{property.parkingSpots} vagas</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-base font-bold text-zinc-900 mb-3">
                  Descrição Completa do Imóvel
                </h3>
                <div className="text-sm text-zinc-700 leading-relaxed space-y-3 whitespace-pre-line bg-white rounded-xl">
                  {property.description}
                </div>
              </div>

              {/* Amenities & Equipments */}
              {property.features && property.features.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-zinc-900 mb-3">
                    Comodidades e Infraestruturas
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {property.features.map((feature, idx) => (
                      <div 
                        key={idx}
                        className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/50 border border-emerald-900/10 text-xs font-semibold text-emerald-950"
                      >
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Metadata Tags */}
              <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  Publicado em: {formatDate(property.createdAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-zinc-400" />
                  Visualizações: {property.viewsCount || 1}
                </span>
                <span className="text-zinc-400">Ref: #{property.id}</span>
              </div>

            </div>

            {/* Advertiser Card & Contact Sidebar (Col 3) */}
            <div className="space-y-6">
              
              <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200/80 shadow-xs space-y-5">
                
                {/* Advertiser Identity */}
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-900 text-white flex items-center justify-center font-bold text-xl shadow-md">
                    {property.ownerName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-zinc-900 leading-tight">
                      {property.ownerName}
                    </h4>
                    <div className="flex items-center gap-1 mt-1 text-xs text-emerald-700 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Anunciante Verificado</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5">Membro no KumbuCasa</p>
                  </div>
                </div>

                {/* Direct WhatsApp CTA Button */}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2.5 transition-all transform active:scale-95"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Contactar via WhatsApp</span>
                </a>

                {/* Schedule Visit Shortcut */}
                <button
                  type="button"
                  onClick={() => setActiveTab('schedule')}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-900 hover:bg-emerald-950 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <Calendar className="w-4 h-4 text-emerald-300" />
                  <span>Agendar Visita ao Imóvel</span>
                </button>

                {/* Phone reveal button */}
                {showPhone ? (
                  <div className="p-3 bg-white rounded-xl border border-zinc-200 text-center space-y-1">
                    <span className="text-xs text-zinc-500 block">Número de Telefone:</span>
                    <a 
                      href={`tel:${property.ownerPhone}`} 
                      className="text-base font-mono font-bold text-emerald-900 hover:underline block"
                    >
                      {property.ownerPhone}
                    </a>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPhone(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-emerald-700" />
                    <span>Ver Número de Telefone</span>
                  </button>
                )}

                {/* Anti Fraud Warning */}
                <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/60 text-xs text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Aviso de Protecção</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Nunca pague adiantado para reservas sem confirmação jurídica e visita presencial com o anunciante.
                  </p>
                </div>

              </div>

              {/* Similar Listings */}
              {similar.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 mb-3">
                    Imóveis Semelhantes
                  </h4>
                  <div className="space-y-3">
                    {similar.map((sim) => (
                      <div
                        key={sim.id}
                        onClick={() => onSelectSimilarProperty(sim)}
                        className="flex gap-3 p-2 rounded-xl bg-zinc-50 hover:bg-emerald-50/70 border border-zinc-100 cursor-pointer transition-colors group"
                      >
                        <img
                          src={sim.images[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80'}
                          alt={sim.title}
                          className="w-16 h-16 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-emerald-950 font-serif">
                            {formatAOA(sim.price, sim.businessType)}
                          </p>
                          <p className="text-xs font-medium text-zinc-800 line-clamp-1 group-hover:text-emerald-800">
                            {sim.title}
                          </p>
                          <p className="text-[11px] text-zinc-500 truncate">
                            {sim.neighborhood}, {sim.municipality}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

        {/* TAB 2: SCHEDULE VISIT */}
        {activeTab === 'schedule' && (
          <div className="p-6 max-w-2xl mx-auto w-full space-y-6">
            <div>
              <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-800" />
                Agendar Visita ao Imóvel
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Envie o seu pedido de agendamento directamente ao anunciante ({property.ownerName}).
              </p>
            </div>

            {visitSubmitted ? (
              <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
                <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-emerald-950">Pedido Enviado com Sucesso!</h4>
                <p className="text-xs text-emerald-800 max-w-sm mx-auto">
                  O anunciante foi notificado e entrará em contacto consigo via telefone ou WhatsApp para confirmar a visita.
                </p>
              </div>
            ) : (
              <form onSubmit={handleScheduleVisit} className="space-y-4 bg-zinc-50 p-6 rounded-2xl border border-zinc-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">Seu Nome Completo *</label>
                    <input
                      type="text"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="Ex: António Silva"
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">Contacto WhatsApp / Telefone *</label>
                    <input
                      type="text"
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(e.target.value)}
                      placeholder="+244 952 164 306"
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-zinc-800"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">Data Preferencial da Visita</label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">Horário Preferencial</label>
                    <select
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800"
                    >
                      <option value="09:00">Manhã (09:00 - 10:30)</option>
                      <option value="11:00">Fim de Manhã (11:00 - 12:30)</option>
                      <option value="14:00">Início de Tarde (14:00 - 15:30)</option>
                      <option value="16:00">Fim de Tarde (16:00 - 17:30)</option>
                      <option value="Sabado">Sábado de Manhã</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1">Mensagem ou Perguntas ao Anunciante</label>
                  <textarea
                    rows={3}
                    value={visitMessage}
                    onChange={(e) => setVisitMessage(e.target.value)}
                    placeholder="Indique se tem urgência ou detalhes que gostaria de averiguar previamente..."
                    className="w-full bg-white border border-zinc-200 rounded-xl p-3 text-xs text-zinc-800"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('details')}
                    className="text-xs font-semibold text-zinc-500 hover:underline"
                  >
                    ← Voltar aos detalhes
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmittingVisit}
                    className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmittingVisit ? 'A enviar pedido...' : 'Confirmar Envio'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: ANGOLA TAX & FINANCIAL CALCULATOR */}
        {activeTab === 'calculator' && (
          <div className="p-6 max-w-2xl mx-auto w-full space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-900 leading-tight">
                  Simulador de Custos e Impostos em Angola
                </h3>
                <p className="text-xs text-zinc-500">
                  Estimativas legais de transmissão de imóveis e emolumentos em Luanda
                </p>
              </div>
            </div>

            {isSale ? (
              <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-200 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
                  <span className="text-xs font-bold text-zinc-600">Valor Declarado do Imóvel:</span>
                  <span className="text-base font-black font-serif text-emerald-950">{formatAOA(price)}</span>
                </div>

                <div className="space-y-2.5 text-xs text-zinc-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-zinc-900">Imposto Predial de Transmissão (2%)</p>
                      <p className="text-[11px] text-zinc-500">Antiga Sisa sobre aquisição onerosa de imóveis</p>
                    </div>
                    <span className="font-mono font-bold text-zinc-800">{formatAOA(ipTransmissao)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-zinc-900">Imposto do Selo (0,3%)</p>
                      <p className="text-[11px] text-zinc-500">Código do Imposto do Selo de Angola</p>
                    </div>
                    <span className="font-mono font-bold text-zinc-800">{formatAOA(impostoSelo)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-zinc-900">Emolumentos Notariais & Conservatória (~1%)</p>
                      <p className="text-[11px] text-zinc-500">Escritura pública e certidão de registo predial</p>
                    </div>
                    <span className="font-mono font-bold text-zinc-800">{formatAOA(despesasNotariais)}</span>
                  </div>
                </div>

                <div className="pt-4 border-t-2 border-emerald-900/20 flex items-center justify-between">
                  <span className="text-sm font-black text-emerald-950 uppercase">Total Estimado de Aquisição:</span>
                  <span className="text-xl font-black font-serif text-emerald-800">{formatAOA(totalCustoCompra)}</span>
                </div>

                <p className="text-[11px] text-zinc-400 italic">
                  * Valores indicativos calculados com base na tabela tributária da AGT (Administração Geral Tributária de Angola).
                </p>
              </div>
            ) : (
              <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-200 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
                  <span className="text-xs font-bold text-zinc-600">Renda Mensal Acordada:</span>
                  <span className="text-base font-black font-serif text-emerald-950">{formatAOA(price, 'arrendamento')}</span>
                </div>

                <div className="space-y-2.5 text-xs text-zinc-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-zinc-900">Caução de Segurança (1 mês)</p>
                      <p className="text-[11px] text-zinc-500">Garantia reembolsável de bom estado do imóvel</p>
                    </div>
                    <span className="font-mono font-bold text-zinc-800">{formatAOA(caucaoArrendamento)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-zinc-900">Modalidade Semestral (6 meses)</p>
                      <p className="text-[11px] text-zinc-500">Prática frequente em Luanda</p>
                    </div>
                    <span className="font-mono font-bold text-zinc-800">{formatAOA(adiantamentoSemestral)}</span>
                  </div>
                </div>

                <div className="pt-4 border-t-2 border-emerald-900/20 flex items-center justify-between">
                  <span className="text-sm font-black text-emerald-950 uppercase">Entrada Inicial com Caução (6+1):</span>
                  <span className="text-xl font-black font-serif text-emerald-800">{formatAOA(adiantamentoSemestral + caucaoArrendamento)}</span>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
