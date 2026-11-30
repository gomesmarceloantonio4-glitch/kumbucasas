import React from 'react';
import { Filter, X, RotateCcw } from 'lucide-react';
import { PropertyFilterState, BusinessType, PropertyType } from '../../types';
import { ANGOLA_LOCATIONS, POPULAR_FEATURES, PROPERTY_TYPES_LABELS } from '../../data/angolaLocations';

interface PropertyFiltersProps {
  filters: PropertyFilterState;
  onChange: (filters: PropertyFilterState) => void;
  onReset: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const PropertyFilters: React.FC<PropertyFiltersProps> = ({
  filters,
  onChange,
  onReset,
  isOpenMobile,
  onCloseMobile
}) => {
  const currentProvinceData = ANGOLA_LOCATIONS.find((p) => p.name === (filters.province || 'Luanda'));
  const municipalities = currentProvinceData?.municipalities || [];
  const currentMunicipalityData = municipalities.find((m) => m.name === filters.municipality);
  const neighborhoods = currentMunicipalityData?.neighborhoods || [];

  const handleToggleFeature = (feat: string) => {
    const current = filters.features || [];
    if (current.includes(feat)) {
      onChange({ ...filters, features: current.filter((f) => f !== feat) });
    } else {
      onChange({ ...filters, features: [...current, feat] });
    }
  };

  const Content = (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-800" />
          <h3 className="text-sm font-bold text-zinc-900">Filtros de Pesquisa</h3>
        </div>
        <button
          onClick={onReset}
          className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Limpar</span>
        </button>
      </div>

      {/* Business Type */}
      <div>
        <label className="text-xs font-bold text-zinc-700 block mb-2">Finalidade</label>
        <div className="grid grid-cols-3 gap-1.5 bg-zinc-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => onChange({ ...filters, businessType: 'all' })}
            className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
              !filters.businessType || filters.businessType === 'all'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...filters, businessType: 'venda' })}
            className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
              filters.businessType === 'venda'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Comprar
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...filters, businessType: 'arrendamento' })}
            className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
              filters.businessType === 'arrendamento'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Arrendar
          </button>
        </div>
      </div>

      {/* Province */}
      <div>
        <label className="text-xs font-bold text-zinc-700 block mb-1">Província</label>
        <select
          value={filters.province || 'Luanda'}
          onChange={(e) => onChange({ ...filters, province: e.target.value, municipality: undefined, neighborhood: undefined })}
          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
        >
          {ANGOLA_LOCATIONS.map((prov) => (
            <option key={prov.name} value={prov.name}>{prov.name}</option>
          ))}
        </select>
      </div>

      {/* Municipality */}
      <div>
        <label className="text-xs font-bold text-zinc-700 block mb-1">Município / Zona</label>
        <select
          value={filters.municipality || ''}
          onChange={(e) => onChange({ ...filters, municipality: e.target.value || undefined, neighborhood: undefined })}
          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
        >
          <option value="">Todos os Municípios</option>
          {municipalities.map((mun) => (
            <option key={mun.name} value={mun.name}>{mun.name}</option>
          ))}
        </select>
      </div>

      {/* Neighborhood (if any) */}
      {neighborhoods.length > 0 && (
        <div>
          <label className="text-xs font-bold text-zinc-700 block mb-1">Bairro / Condomínio</label>
          <select
            value={filters.neighborhood || ''}
            onChange={(e) => onChange({ ...filters, neighborhood: e.target.value || undefined })}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
          >
            <option value="">Todos os Bairros</option>
            {neighborhoods.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      )}

      {/* Property Type */}
      <div>
        <label className="text-xs font-bold text-zinc-700 block mb-1">Tipo de Imóvel</label>
        <select
          value={filters.propertyType || 'all'}
          onChange={(e) => onChange({ ...filters, propertyType: e.target.value as PropertyType | 'all' })}
          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
        >
          <option value="all">Todos os Tipos</option>
          {Object.entries(PROPERTY_TYPES_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-xs font-bold text-zinc-700 block mb-1">Preço em Kwanzas (Kz)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Mínimo Kz"
            value={filters.minPrice || ''}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-2.5 py-1.5 text-xs text-zinc-800"
          />
          <input
            type="number"
            placeholder="Máximo Kz"
            value={filters.maxPrice || ''}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-2.5 py-1.5 text-xs text-zinc-800"
          />
        </div>
      </div>

      {/* Tipologia Quartos */}
      <div>
        <label className="text-xs font-bold text-zinc-700 block mb-2">Tipologia (Quartos)</label>
        <div className="grid grid-cols-5 gap-1">
          {['all', '1', '2', '3', '4'].map((num) => {
            const isSel = (!filters.bedrooms && num === 'all') || filters.bedrooms?.toString() === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => onChange({ ...filters, bedrooms: num === 'all' ? undefined : parseInt(num, 10) })}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all text-center ${
                  isSel
                    ? 'bg-emerald-900 text-white'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                }`}
              >
                {num === 'all' ? 'Todos' : `T${num}${num === '4' ? '+' : ''}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Key Angola Features Checkboxes */}
      <div>
        <label className="text-xs font-bold text-zinc-700 block mb-2">Infraestruturas Críticas</label>
        <div className="space-y-1.5">
          {POPULAR_FEATURES.slice(0, 6).map((feat) => {
            const checked = filters.features?.includes(feat) || false;
            return (
              <label key={feat} className="flex items-center gap-2 cursor-pointer select-none text-xs text-zinc-700">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleToggleFeature(feat)}
                  className="rounded-md text-emerald-800 focus:ring-emerald-700"
                />
                <span className="truncate">{feat}</span>
              </label>
            );
          })}
        </div>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-72 shrink-0 bg-white rounded-3xl p-6 border border-zinc-200/80 shadow-xs h-fit sticky top-24">
        {Content}
      </div>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-sm h-full p-6 shadow-2xl overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <span className="font-bold text-base text-zinc-900">Filtros</span>
              <button onClick={onCloseMobile} className="p-1 rounded-lg text-zinc-500">
                <X className="w-6 h-6" />
              </button>
            </div>
            {Content}
            <div className="pt-4 border-t border-zinc-100">
              <button
                onClick={onCloseMobile}
                className="w-full py-3 bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md"
              >
                Ver Resultados
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
