import React, { useState } from 'react';
import { Search, MapPin, Building, KeyRound, SlidersHorizontal, ShieldCheck, Zap, Droplets } from 'lucide-react';
import { PropertyFilterState, BusinessType, PropertyType } from '../../types';
import { ANGOLA_LOCATIONS } from '../../data/angolaLocations';

interface HeroSectionProps {
  onSearch: (filters: PropertyFilterState) => void;
  totalProperties: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearch, totalProperties }) => {
  const [businessType, setBusinessType] = useState<BusinessType>('venda');
  const [selectedProvince, setSelectedProvince] = useState<string>('Luanda');
  const [selectedMunicipality, setSelectedMunicipality] = useState<string>('');
  const [propertyType, setPropertyType] = useState<PropertyType | 'all'>('all');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [bedrooms, setBedrooms] = useState<string>('all');

  const currentProvinceData = ANGOLA_LOCATIONS.find((p) => p.name === selectedProvince);
  const municipalities = currentProvinceData?.municipalities || [];

  const handleExecuteSearch = () => {
    let minPrice: number | undefined;
    let maxPrice: number | undefined;

    if (businessType === 'venda') {
      if (priceRange === 'under50m') maxPrice = 50000000;
      else if (priceRange === '50m_150m') { minPrice = 50000000; maxPrice = 150000000; }
      else if (priceRange === '150m_350m') { minPrice = 150000000; maxPrice = 350000000; }
      else if (priceRange === 'above350m') minPrice = 350000000;
    } else {
      if (priceRange === 'under300k') maxPrice = 300000;
      else if (priceRange === '300k_600k') { minPrice = 300000; maxPrice = 600000; }
      else if (priceRange === '600k_1500k') { minPrice = 600000; maxPrice = 1500000; }
      else if (priceRange === 'above1500k') minPrice = 1500000;
    }

    const filters: PropertyFilterState = {
      businessType,
      province: selectedProvince || undefined,
      municipality: selectedMunicipality || undefined,
      propertyType: propertyType === 'all' ? undefined : propertyType,
      minPrice,
      maxPrice,
      bedrooms: bedrooms === 'all' ? undefined : parseInt(bedrooms, 10),
      sortBy: 'recent'
    };

    onSearch(filters);
  };

  const handleQuickTag = (tag: string) => {
    if (tag === 'Talatona') {
      setSelectedProvince('Luanda');
      setSelectedMunicipality('Talatona');
      onSearch({ province: 'Luanda', municipality: 'Talatona' });
    } else if (tag === 'Kilamba') {
      setSelectedProvince('Luanda');
      setSelectedMunicipality('Belas');
      onSearch({ province: 'Luanda', municipality: 'Belas', neighborhood: 'Kilamba' });
    } else if (tag === 'Vivenda') {
      setPropertyType('moradia');
      onSearch({ propertyType: 'moradia' });
    } else if (tag === 'Apartamento') {
      setPropertyType('apartamento');
      onSearch({ propertyType: 'apartamento' });
    } else if (tag === 'Gerador') {
      onSearch({ features: ['Gerador Eléctrico Próprio'] });
    }
  };

  return (
    <div className="relative bg-gradient-to-b from-emerald-950 via-emerald-900 to-teal-950 text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background architectural pattern */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:24px_24px]"></div>
      
      {/* Glow orb */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-teal-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative max-w-5xl mx-auto text-center space-y-6">
        
        {/* Market Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-800/60 border border-emerald-400/30 text-emerald-200 text-xs font-semibold backdrop-blur-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Plataforma Imobiliária Oficial para Angola • Luanda & Províncias</span>
        </div>

        {/* Main Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-serif tracking-tight text-white leading-tight">
          Encontre a Casa dos Seus Sonhos <br className="hidden sm:inline" />
          em <span className="text-emerald-400 underline decoration-emerald-500/50 decoration-wavy decoration-2">Luanda</span> e em Angola
        </h1>

        <p className="text-base sm:text-lg text-emerald-100/80 max-w-2xl mx-auto font-normal leading-relaxed">
          Compre, arrende ou venda imóveis em Kwanzas com transparência. Anúncios verificados, informações de gerador, tanques de água e contacto directo via WhatsApp.
        </p>

        {/* Search Engine Card */}
        <div className="mt-8 bg-white text-zinc-900 rounded-3xl p-4 sm:p-6 shadow-2xl border border-white/20 backdrop-blur-xl">
          
          {/* Business Type Tabs */}
          <div className="flex items-center justify-center sm:justify-start gap-2 mb-5 border-b border-zinc-100 pb-4">
            <button
              onClick={() => {
                setBusinessType('venda');
                setPriceRange('all');
              }}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                businessType === 'venda'
                  ? 'bg-emerald-900 text-white shadow-md'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              Comprar Imóvel
            </button>
            <button
              onClick={() => {
                setBusinessType('arrendamento');
                setPriceRange('all');
              }}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                businessType === 'arrendamento'
                  ? 'bg-emerald-900 text-white shadow-md'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <Building className="w-4 h-4" />
              Arrendar Casa
            </button>
          </div>

          {/* Form Filter Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
            
            {/* Province & Municipality */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                Localização (Província)
              </label>
              <select
                value={selectedProvince}
                onChange={(e) => {
                  setSelectedProvince(e.target.value);
                  setSelectedMunicipality('');
                }}
                className="w-full bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700 focus:outline-hidden transition-all"
              >
                {ANGOLA_LOCATIONS.map((prov) => (
                  <option key={prov.name} value={prov.name}>
                    {prov.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Municipality */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                Município / Zona
              </label>
              <select
                value={selectedMunicipality}
                onChange={(e) => setSelectedMunicipality(e.target.value)}
                className="w-full bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700 focus:outline-hidden transition-all"
              >
                <option value="">Todos os Municípios</option>
                {municipalities.map((mun) => (
                  <option key={mun.name} value={mun.name}>
                    {mun.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Property Type */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-emerald-700" />
                Tipo de Imóvel
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType | 'all')}
                className="w-full bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700 focus:outline-hidden transition-all"
              >
                <option value="all">Qualquer Tipo</option>
                <option value="moradia">Vivenda / Moradia</option>
                <option value="apartamento">Apartamento</option>
                <option value="terreno">Terreno</option>
                <option value="escritorio">Escritório</option>
                <option value="comercial">Comercial</option>
                <option value="armazem">Armazém</option>
              </select>
            </div>

            {/* Price Filter in Kz */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
                Faixa de Preço (Kz)
              </label>
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700 focus:outline-hidden transition-all"
              >
                <option value="all">Qualquer Preço</option>
                {businessType === 'venda' ? (
                  <>
                    <option value="under50m">Até 50.000.000 Kz</option>
                    <option value="50m_150m">50M Kz a 150M Kz</option>
                    <option value="150m_350m">150M Kz a 350M Kz</option>
                    <option value="above350m">Acima de 350.000.000 Kz</option>
                  </>
                ) : (
                  <>
                    <option value="under300k">Até 300.000 Kz/mês</option>
                    <option value="300k_600k">300.000 Kz a 600.000 Kz</option>
                    <option value="600k_1500k">600.000 Kz a 1.500.000 Kz</option>
                    <option value="above1500k">Acima de 1.500.000 Kz/mês</option>
                  </>
                )}
              </select>
            </div>

          </div>

          {/* Search Button and Quartos row */}
          <div className="mt-4 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Bedrooms pills */}
            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs font-bold text-zinc-500 mr-2 shrink-0">Quartos:</span>
              {['all', '1', '2', '3', '4'].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setBedrooms(num)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    bedrooms === num
                      ? 'bg-emerald-800 text-white'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                  }`}
                >
                  {num === 'all' ? 'Todos' : `T${num}${num === '4' ? '+' : ''}`}
                </button>
              ))}
            </div>

            {/* Search Execute Button */}
            <button
              onClick={handleExecuteSearch}
              className="w-full sm:w-auto px-8 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-800/30 flex items-center justify-center gap-2 transform active:scale-95 transition-all"
            >
              <Search className="w-4 h-4 text-emerald-200" />
              <span>Pesquisar Imóveis</span>
            </button>
          </div>

        </div>

        {/* Quick suggestions */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs">
          <span className="text-emerald-200/70 font-medium">Zonas frequentes:</span>
          {['Talatona', 'Kilamba', 'Vivenda', 'Apartamento', 'Gerador'].map((tag) => (
            <button
              key={tag}
              onClick={() => handleQuickTag(tag)}
              className="px-3 py-1 rounded-full bg-emerald-900/50 hover:bg-emerald-800/80 border border-emerald-700/40 text-emerald-200 transition-colors"
            >
              #{tag}
            </button>
          ))}
        </div>

        {/* Highlights Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 max-w-4xl mx-auto border-t border-emerald-800/40 text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/50 flex items-center justify-center text-emerald-300 shrink-0">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <p className="text-lg font-black text-white">{totalProperties}+</p>
              <p className="text-xs text-emerald-200/70">Imóveis Activos</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/50 flex items-center justify-center text-emerald-300 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-lg font-black text-white">Autonomia</p>
              <p className="text-xs text-emerald-200/70">Gerador & Energia</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/50 flex items-center justify-center text-emerald-300 shrink-0">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <p className="text-lg font-black text-white">Reservatório</p>
              <p className="text-xs text-emerald-200/70">Tanques de Água</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/50 flex items-center justify-center text-emerald-300 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-lg font-black text-white">Segurança</p>
              <p className="text-xs text-emerald-200/70">Moderação Activa</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
