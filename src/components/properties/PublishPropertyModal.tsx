import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  Sparkles, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Building, 
  MapPin, 
  DollarSign, 
  Layers, 
  Phone,
  FileText,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BusinessType, PropertyType, Property, ModerationResult } from '../../types';
import { ANGOLA_LOCATIONS, POPULAR_FEATURES } from '../../data/angolaLocations';
import { publishProperty, updateProperty, evaluateModerationRules } from '../../services/propertiesService';
import { generatePropertyDescription } from '../../services/geminiService';
import { formatAOA } from '../../utils/formatters';
import { compressImageFile } from '../../utils/imageCompression';

interface PublishPropertyModalProps {
  onClose: () => void;
  onSuccess: (property: Property, moderation: ModerationResult) => void;
  onRequireAuth: () => void;
  initialProperty?: Property | null;
}

export const PublishPropertyModal: React.FC<PublishPropertyModalProps> = ({
  onClose,
  onSuccess,
  onRequireAuth,
  initialProperty
}) => {
  const { user, profile } = useAuth();

  // Form State initialized with initialProperty if editing
  const [businessType, setBusinessType] = useState<BusinessType>(initialProperty?.businessType || 'venda');
  const [propertyType, setPropertyType] = useState<PropertyType>(initialProperty?.propertyType || 'apartamento');
  const [title, setTitle] = useState(initialProperty?.title || '');
  const [description, setDescription] = useState(initialProperty?.description || '');
  const [price, setPrice] = useState<number | ''>(initialProperty?.price || '');
  const [province, setProvince] = useState(initialProperty?.province || 'Luanda');
  const [municipality, setMunicipality] = useState(initialProperty?.municipality || 'Talatona');
  const [neighborhood, setNeighborhood] = useState(initialProperty?.neighborhood || '');
  const [addressReference, setAddressReference] = useState(initialProperty?.addressReference || '');
  const [bedrooms, setBedrooms] = useState<number>(initialProperty ? initialProperty.bedrooms : 3);
  const [bathrooms, setBathrooms] = useState<number>(initialProperty ? initialProperty.bathrooms : 2);
  const [area, setArea] = useState<number | ''>(initialProperty ? initialProperty.area : 120);
  const [parkingSpots, setParkingSpots] = useState<number>(initialProperty ? initialProperty.parkingSpots : 1);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(
    initialProperty?.features || [
      'Tanque de Água (5.000L - 10.000L)',
      'Eletrobomba / Pressurizador'
    ]
  );
  const [images, setImages] = useState<string[]>(
    initialProperty?.images || [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ]
  );
  const [ownerPhone, setOwnerPhone] = useState(initialProperty?.ownerPhone || profile?.phoneNumber || '+244 952 164 306');
  const [ownerWhatsapp, setOwnerWhatsapp] = useState(initialProperty?.ownerWhatsapp || profile?.whatsappNumber || '+244 952 164 306');
  const [acceptTerms, setAcceptTerms] = useState(true);

  // Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [moderationPreview, setModerationPreview] = useState<ModerationResult | null>(null);

  // Municipalities for selected province
  const currentProvinceData = ANGOLA_LOCATIONS.find((p) => p.name === province);
  const municipalities = currentProvinceData?.municipalities || [];
  const currentMunicipalityData = municipalities.find((m) => m.name === municipality);
  const neighborhoods = currentMunicipalityData?.neighborhoods || [];

  // Toggle amenities
  const toggleFeature = (feat: string) => {
    if (selectedFeatures.includes(feat)) {
      setSelectedFeatures(selectedFeatures.filter((f) => f !== feat));
    } else {
      setSelectedFeatures([...selectedFeatures, feat]);
    }
  };

  const [isOptimizingPhotos, setIsOptimizingPhotos] = useState(false);

  // Image Upload Handler with Automatic Compression
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsOptimizingPhotos(true);
    setErrorMsg('');

    try {
      const fileList = Array.from(files);
      const compressedList: string[] = [];

      for (const file of fileList) {
        if (!file.type.startsWith('image/')) {
          continue;
        }

        try {
          const compressedDataUrl = await compressImageFile(file, {
            maxWidth: 1200,
            maxHeight: 1200,
            quality: 0.72,
            maxFileSizeKb: 150
          });
          compressedList.push(compressedDataUrl);
        } catch (compErr) {
          console.warn('Erro ao comprimir imagem:', compErr);
        }
      }

      if (compressedList.length > 0) {
        setImages((prev) => [...prev, ...compressedList]);
      }
    } catch (err: any) {
      setErrorMsg('Não foi possível processar algumas imagens. Tente novamente.');
    } finally {
      setIsOptimizingPhotos(false);
      // Reset input value so same files can be re-selected if needed
      e.target.value = '';
    }
  };

  const handleAddSampleImage = (url: string) => {
    if (!images.includes(url)) {
      setImages([...images, url]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, idx) => idx !== index));
  };

  // Generate description using Gemini
  const handleGenerateAIDescription = async () => {
    setIsGeneratingAI(true);
    try {
      const generated = await generatePropertyDescription({
        propertyType,
        businessType,
        bedrooms,
        bathrooms,
        area: Number(area) || 100,
        province,
        municipality,
        neighborhood: neighborhood || municipality,
        features: selectedFeatures
      });
      setDescription(generated);
      if (!title) {
        setTitle(`${propertyType.charAt(0).toUpperCase() + propertyType.slice(1)} T${bedrooms} em ${neighborhood || municipality}`);
      }
    } catch (e) {
      console.warn('AI generation error:', e);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Live validation
  const handleCheckModeration = () => {
    const preview = evaluateModerationRules({
      title,
      description,
      price: Number(price) || 0,
      businessType,
      images
    });
    setModerationPreview(preview);
    return preview;
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent, isDraft: boolean = false) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      onRequireAuth();
      return;
    }

    if (!title.trim() || !description.trim()) {
      setErrorMsg('Por favor, preencha o título e a descrição do imóvel.');
      return;
    }

    if (!price || Number(price) <= 0) {
      setErrorMsg('Por favor, indique um preço válido em Kwanzas (Kz).');
      return;
    }

    if (!acceptTerms) {
      setErrorMsg('É obrigatório aceitar os termos de utilização da plataforma.');
      return;
    }

    setIsSubmitting(true);

    try {
      const finalNeighborhood = neighborhood.trim() || municipality;

      const payload = {
        ownerId: user.uid,
        ownerName: profile?.displayName || user.displayName || 'Anunciante KumbuCasa',
        ownerEmail: user.email || 'utilizador@kumbucasa.ao',
        ownerPhone: ownerPhone || '+244 952 164 306',
        ownerWhatsapp: ownerWhatsapp || '+244 952 164 306',
        title: title.trim(),
        description: description.trim(),
        businessType,
        propertyType,
        price: Number(price),
        currency: 'AOA' as const,
        province,
        municipality,
        neighborhood: finalNeighborhood,
        addressReference: addressReference.trim(),
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        area: Number(area) || 0,
        parkingSpots: Number(parkingSpots),
        features: selectedFeatures,
        images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'],
        isFeatured: initialProperty?.isFeatured || false,
        status: isDraft ? ('draft' as const) : undefined
      };

      let result;
      if (initialProperty) {
        result = await updateProperty(initialProperty.id, payload, user.uid, user.email || '');
      } else {
        result = await publishProperty(payload);
      }

      onSuccess(result.property, result.moderation);
      onClose();
    } catch (err) {
      console.error('Error publishing property:', err);
      setErrorMsg('Não foi possível guardar o anúncio. Verifique os dados inseridos e tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-800 text-emerald-300 flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 leading-tight">
                {initialProperty ? 'Editar Anúncio do Imóvel' : 'Publicar Imóvel no KumbuCasa'}
              </h2>
              <p className="text-xs text-zinc-500">
                {initialProperty ? 'Actualize as características, preços ou comodidades do imóvel' : 'Divulgue a sua casa, apartamento ou terreno para milhares de interessados'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Business and Property Type */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-700" />
              1. Tipo de Negócio e Imóvel
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBusinessType('venda')}
                className={`py-3 px-4 rounded-xl text-xs font-bold transition-all border text-center ${
                  businessType === 'venda'
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-sm'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                }`}
              >
                Venda de Imóvel
              </button>
              <button
                type="button"
                onClick={() => setBusinessType('arrendamento')}
                className={`py-3 px-4 rounded-xl text-xs font-bold transition-all border text-center ${
                  businessType === 'arrendamento'
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-sm'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                }`}
              >
                Arrendamento (Aluguer)
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {[
                { id: 'moradia', label: 'Moradia / Vivenda' },
                { id: 'apartamento', label: 'Apartamento' },
                { id: 'terreno', label: 'Terreno' },
                { id: 'escritorio', label: 'Escritório' },
                { id: 'comercial', label: 'Comercial' },
                { id: 'quinta', label: 'Quinta / Espaço Rural' },
                { id: 'armazem', label: 'Armazém' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPropertyType(item.id as PropertyType)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all text-center ${
                    propertyType === item.id
                      ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                      : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Location */}
          <div className="space-y-3 pt-4 border-t border-zinc-100">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-700" />
              2. Localização em Angola
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">
                  Província *
                </label>
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    const p = ANGOLA_LOCATIONS.find((x) => x.name === e.target.value);
                    if (p && p.municipalities[0]) {
                      setMunicipality(p.municipalities[0].name);
                    }
                  }}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
                >
                  {ANGOLA_LOCATIONS.map((prov) => (
                    <option key={prov.name} value={prov.name}>{prov.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">
                  Município *
                </label>
                <select
                  value={municipality}
                  onChange={(e) => {
                    setMunicipality(e.target.value);
                    setNeighborhood('');
                  }}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
                >
                  {municipalities.map((mun) => (
                    <option key={mun.name} value={mun.name}>{mun.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">
                  Bairro ou Condomínio *
                </label>
                {neighborhoods.length > 0 ? (
                  <select
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
                  >
                    <option value="">Seleccione o Bairro</option>
                    {neighborhoods.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex: Alvalade, Miramar..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                Ponto de Referência Público (sem expor morada estrita)
              </label>
              <input
                type="text"
                value={addressReference}
                onChange={(e) => setAddressReference(e.target.value)}
                placeholder="Ex: Próximo à Cidade Financeira, perto da escola primária..."
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>

          {/* Section 3: Pricing & Physical Specs */}
          <div className="space-y-3 pt-4 border-t border-zinc-100">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-emerald-700" />
              3. Preço e Dimensões
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">
                  Preço em Kwanzas (Kz) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
                    onBlur={handleCheckModeration}
                    placeholder="Ex: 85000000 para venda ou 450000 para arrendamento"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-emerald-700 pr-14"
                    required
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-black text-emerald-800">
                    AOA (Kz)
                  </span>
                </div>
                {typeof price === 'number' && price > 0 && (
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                    Formatado: {formatAOA(price, businessType)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1">Quartos</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(Number(e.target.value))}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-2 py-2 text-xs font-bold text-center text-zinc-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1">Casas de Banho</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(Number(e.target.value))}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-2 py-2 text-xs font-bold text-center text-zinc-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1">Área (m²)</label>
                  <input
                    type="number"
                    min="1"
                    value={area}
                    onChange={(e) => setArea(e.target.value ? Number(e.target.value) : '')}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-2 py-2 text-xs font-bold text-center text-zinc-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Angolan Amenities */}
          <div className="space-y-3 pt-4 border-t border-zinc-100">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              4. Comodidades e Autonomia (Crucial em Angola)
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {POPULAR_FEATURES.map((feat) => {
                const isSelected = selectedFeatures.includes(feat);
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => toggleFeature(feat)}
                    className={`p-2.5 rounded-xl text-left text-xs font-semibold border transition-all flex items-center gap-2 ${
                      isSelected
                        ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                        : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-md flex items-center justify-center text-[10px] ${
                      isSelected ? 'bg-white text-emerald-900 font-bold' : 'border border-zinc-300'
                    }`}>
                      {isSelected ? '✓' : ''}
                    </span>
                    <span className="truncate">{feat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 5: Title & Description with AI Enhancer */}
          <div className="space-y-3 pt-4 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-700" />
                5. Título e Descrição
              </h3>
              
              {/* AI Description Button */}
              <button
                type="button"
                onClick={handleGenerateAIDescription}
                disabled={isGeneratingAI}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-800 text-white text-xs font-bold shadow-xs hover:shadow-md transition-all active:scale-95 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{isGeneratingAI ? 'A gerar com IA...' : 'Assistente IA: Redigir Descrição'}</span>
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                Título do Anúncio *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleCheckModeration}
                placeholder="Ex: Vivenda T4 com Piscina e Gerador no Condomínio Palmeiras, Talatona"
                maxLength={140}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-900 focus:ring-2 focus:ring-emerald-700"
                required
              />
              <span className="text-[10px] text-zinc-400 block text-right mt-0.5">
                {title.length}/140 caracteres
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                Descrição Detalhada *
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={handleCheckModeration}
                placeholder="Descreva a disposição dos compartimentos, acabamentos, segurança, condições de pagamento e facilidades da zona..."
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs text-zinc-800 leading-relaxed focus:ring-2 focus:ring-emerald-700"
                required
              />
            </div>
          </div>

          {/* Section 6: Photos */}
          <div className="space-y-3 pt-4 border-t border-zinc-100">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-emerald-700" />
              6. Fotografias do Imóvel
            </h3>

            {/* Photo thumbnails */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-4/3 rounded-xl overflow-hidden group border border-zinc-200">
                  <img src={img} alt={`Foto ${idx}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/70 hover:bg-rose-600 text-white transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 bg-emerald-800 text-white text-[9px] font-bold rounded-sm">
                      Capa
                    </span>
                  )}
                </div>
              ))}

              {/* Upload trigger */}
              <label className={`aspect-4/3 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer p-3 text-center transition-colors ${
                isOptimizingPhotos
                  ? 'border-emerald-500 bg-emerald-50/70 pointer-events-none'
                  : 'border-zinc-300 hover:border-emerald-600 bg-zinc-50 hover:bg-emerald-50/50'
              }`}>
                {isOptimizingPhotos ? (
                  <>
                    <div className="w-5 h-5 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin mb-1" />
                    <span className="text-[11px] font-semibold text-emerald-800">A comprimir...</span>
                    <span className="text-[9px] text-emerald-600">Optimizando fotos</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-emerald-700 mb-1" />
                    <span className="text-[11px] font-semibold text-zinc-700">Adicionar Fotos</span>
                    <span className="text-[9px] text-zinc-400">JPG, PNG (auto-comprimido)</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={isOptimizingPhotos}
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Quick architectural samples */}
            <div className="pt-1">
              <span className="text-[11px] text-zinc-500 font-medium mr-2">Fotos de exemplo:</span>
              <div className="inline-flex gap-2">
                <button
                  type="button"
                  onClick={() => handleAddSampleImage('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80')}
                  className="text-[10px] text-emerald-700 underline font-semibold"
                >
                  + Fachada Moderna
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSampleImage('https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80')}
                  className="text-[10px] text-emerald-700 underline font-semibold"
                >
                  + Sala Estar
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSampleImage('https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80')}
                  className="text-[10px] text-emerald-700 underline font-semibold"
                >
                  + Cozinha Equipada
                </button>
              </div>
            </div>
          </div>

          {/* Section 7: Contacts & Verification */}
          <div className="space-y-3 pt-4 border-t border-zinc-100">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-emerald-700" />
              7. Contactos para Compradores / Inquilinos
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">
                  Telefone Principal *
                </label>
                <input
                  type="text"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="+244 952 164 306"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-zinc-800"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 block mb-1">
                  Número de WhatsApp *
                </label>
                <input
                  type="text"
                  value={ownerWhatsapp}
                  onChange={(e) => setOwnerWhatsapp(e.target.value)}
                  placeholder="+244 952 164 306"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-zinc-800"
                  required
                />
              </div>
            </div>

            {/* Terms checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 rounded-md text-emerald-800 focus:ring-emerald-700"
                />
                <span className="text-xs text-zinc-600">
                  Declaro que as informações e fotografias são verídicas e autorizo o contacto de pessoas interessadas através do KumbuCasa nos termos da lei angolana.
                </span>
              </label>
            </div>
          </div>

          {/* Moderation live alert preview */}
          {moderationPreview && (
            <div className={`p-4 rounded-2xl border text-xs ${
              moderationPreview.riskLevel === 'low'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : moderationPreview.riskLevel === 'moderate'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              <div className="flex items-center gap-2 font-bold mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Análise de Moderação Automática: Nível {moderationPreview.riskLevel.toUpperCase()}</span>
              </div>
              <p>{moderationPreview.recommendation}</p>
              {moderationPreview.flags.length > 0 && (
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[11px]">
                  {moderationPreview.flags.map((fl, i) => (
                    <li key={i}>{fl}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Actions Footer */}
          <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 font-semibold text-xs"
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={(e) => handleSubmit(e, true)}
              className="px-5 py-2.5 rounded-xl border border-emerald-800 text-emerald-900 hover:bg-emerald-50 font-bold text-xs"
            >
              Guardar como Rascunho
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-md shadow-emerald-900/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>{isSubmitting ? 'A submeter...' : initialProperty ? 'Actualizar Anúncio' : 'Publicar Anúncio Agora'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
