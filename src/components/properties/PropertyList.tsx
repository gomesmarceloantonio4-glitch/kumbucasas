import React, { useState } from 'react';
import { 
  SlidersHorizontal, 
  LayoutGrid, 
  List as ListIcon, 
  ArrowUpDown, 
  Home, 
  PlusCircle, 
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Bed,
  Bath,
  Maximize2,
  MapPin,
  MessageCircle,
  Heart
} from 'lucide-react';
import { Property, PropertyFilterState } from '../../types';
import { PropertyCard } from './PropertyCard';
import { PROPERTY_TYPES_LABELS } from '../../data/angolaLocations';
import { formatAOA, generateWhatsAppLink } from '../../utils/formatters';

interface PropertyListProps {
  properties: Property[];
  favorites: string[];
  onToggleFavorite: (property: Property) => void;
  onSelectProperty: (property: Property) => void;
  onOpenMobileFilters: () => void;
  onOpenPublish: () => void;
  filters: PropertyFilterState;
  onUpdateFilters: (filters: PropertyFilterState) => void;
  onResetFilters: () => void;
  totalFiltered: number;
}

const ITEMS_PER_PAGE = 6;

export const PropertyList: React.FC<PropertyListProps> = ({
  properties,
  favorites,
  onToggleFavorite,
  onSelectProperty,
  onOpenMobileFilters,
  onOpenPublish,
  filters,
  onUpdateFilters,
  onResetFilters,
  totalFiltered
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [localSearch, setLocalSearch] = useState(filters.searchQuery || '');

  // Calculate pagination
  const totalPages = Math.ceil(properties.length / ITEMS_PER_PAGE) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProperties = properties.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateFilters({ ...filters, searchQuery: localSearch.trim() || undefined });
    setCurrentPage(1);
  };

  return (
    <div className="flex-1 space-y-6">
      
      {/* Control Bar: Title, Count, Quick Search, Sort, View Mode Toggle */}
      <div className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-xs space-y-4">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-zinc-900 font-serif">
                {filters.province || 'Angola'} • {filters.businessType === 'arrendamento' ? 'Arrendamento' : filters.businessType === 'venda' ? 'Compra e Venda' : 'Todos os Imóveis'}
              </h2>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                {totalFiltered} {totalFiltered === 1 ? 'imóvel' : 'imóveis'}
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Valores em Kwanzas (Kz) com destaques de gerador e tanques de água
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center bg-zinc-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'grid' ? 'bg-white text-emerald-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                }`}
                title="Visualização em Grelha"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'list' ? 'bg-white text-emerald-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                }`}
                title="Visualização em Lista"
              >
                <ListIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Filter Button */}
            <button
              onClick={onOpenMobileFilters}
              className="lg:hidden flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros</span>
            </button>

            {/* Sort Selector */}
            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={filters.sortBy || 'recent'}
                onChange={(e) => {
                  onUpdateFilters({ ...filters, sortBy: e.target.value as any });
                  setCurrentPage(1);
                }}
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-zinc-800 focus:ring-2 focus:ring-emerald-700"
              >
                <option value="recent">Mais Recentes</option>
                <option value="price_asc">Preço: Menor para Maior</option>
                <option value="price_desc">Preço: Maior para Menor</option>
                <option value="area_desc">Maior Área Útil (m²)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Quick Search Row */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Pesquisar por condomínio, rua, bairro ou palavra-chave..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            Pesquisar
          </button>
          {filters.searchQuery && (
            <button
              type="button"
              onClick={() => {
                setLocalSearch('');
                onUpdateFilters({ ...filters, searchQuery: undefined });
              }}
              className="px-3 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-xs font-semibold"
            >
              Limpar
            </button>
          )}
        </form>

      </div>

      {/* Active Filter Badges */}
      {(filters.municipality || filters.propertyType || filters.features?.length || filters.minPrice || filters.maxPrice || filters.bedrooms || filters.searchQuery) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-zinc-500 font-semibold mr-1">Filtros activos:</span>

          {filters.searchQuery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-900 text-xs font-semibold">
              Busca: "{filters.searchQuery}"
              <button onClick={() => { setLocalSearch(''); onUpdateFilters({ ...filters, searchQuery: undefined }); }} className="hover:text-emerald-700">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.municipality && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-900 text-xs font-semibold">
              Município: {filters.municipality}
              <button onClick={() => onUpdateFilters({ ...filters, municipality: undefined })} className="hover:text-emerald-700">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.propertyType && filters.propertyType !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-900 text-xs font-semibold">
              Tipo: {PROPERTY_TYPES_LABELS[filters.propertyType] || filters.propertyType}
              <button onClick={() => onUpdateFilters({ ...filters, propertyType: undefined })} className="hover:text-emerald-700">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.bedrooms && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-900 text-xs font-semibold">
              T{filters.bedrooms}
              <button onClick={() => onUpdateFilters({ ...filters, bedrooms: undefined })} className="hover:text-emerald-700">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.features?.map((f) => (
            <span key={f} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-800 text-xs font-semibold">
              {f}
              <button
                onClick={() => onUpdateFilters({ ...filters, features: filters.features?.filter((x) => x !== f) })}
                className="hover:text-zinc-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          <button
            onClick={() => {
              setLocalSearch('');
              onResetFilters();
              setCurrentPage(1);
            }}
            className="text-xs font-bold text-rose-600 hover:underline ml-2"
          >
            Limpar todos
          </button>
        </div>
      )}

      {/* Property Cards View */}
      {properties.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-zinc-300 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto">
            <Home className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-zinc-900">
            Nenhum imóvel encontrado com os critérios actuais
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 max-w-md mx-auto">
            Experimente alargar a faixa de preços, remover filtros de tipologia ou escolher outro município em Angola.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setLocalSearch('');
                onResetFilters();
                setCurrentPage(1);
              }}
              className="px-5 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar Filtros</span>
            </button>
            <button
              onClick={onOpenPublish}
              className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Publicar Imóvel Nesta Zona</span>
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {paginatedProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavorite={favorites.includes(property.id)}
              onToggleFavorite={onToggleFavorite}
              onSelectProperty={onSelectProperty}
            />
          ))}
        </div>
      ) : (
        /* Horizontal List View */
        <div className="space-y-4">
          {paginatedProperties.map((property) => {
            const isFav = favorites.includes(property.id);
            const waLink = generateWhatsAppLink(
              property.ownerWhatsapp || property.ownerPhone || '244923000000',
              property.title,
              property.price,
              property.businessType,
              property.id
            );

            return (
              <div
                key={property.id}
                onClick={() => onSelectProperty(property)}
                className="group bg-white rounded-2xl border border-zinc-200/80 hover:border-emerald-600/40 p-4 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col md:flex-row gap-5 cursor-pointer relative"
              >
                <div className="w-full md:w-64 h-48 md:h-44 rounded-xl overflow-hidden shrink-0 relative bg-zinc-100">
                  <img
                    src={property.images[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80'}
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase text-white ${
                    property.businessType === 'venda' ? 'bg-emerald-800' : 'bg-teal-700'
                  }`}>
                    {property.businessType === 'venda' ? 'Venda' : 'Arrendamento'}
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between mb-1">
                      <span className="text-xl font-black text-emerald-950 font-serif">
                        {formatAOA(property.price, property.businessType)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(property);
                        }}
                        className={`p-2 rounded-full transition-colors ${
                          isFav ? 'bg-rose-50 text-rose-500' : 'text-zinc-400 hover:text-rose-500'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <h3 className="text-base font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                      {property.title}
                    </h3>

                    <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>{property.neighborhood}, {property.municipality}, {property.province}</span>
                    </p>

                    <p className="text-xs text-zinc-600 line-clamp-2 mt-2 leading-relaxed">
                      {property.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs text-zinc-600">
                      <span className="flex items-center gap-1">
                        <Bed className="w-4 h-4 text-emerald-700" />
                        T{property.bedrooms}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath className="w-4 h-4 text-emerald-700" />
                        {property.bathrooms} WC
                      </span>
                      <span className="flex items-center gap-1">
                        <Maximize2 className="w-4 h-4 text-emerald-700" />
                        {property.area} m²
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>WhatsApp</span>
                      </a>
                      <button className="px-3 py-1.5 bg-zinc-900 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold">
                        Ver Detalhes
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <p className="text-xs text-zinc-500 font-medium">
            A exibir <span className="font-bold text-zinc-800">{startIndex + 1}</span>–
            <span className="font-bold text-zinc-800">{Math.min(startIndex + ITEMS_PER_PAGE, properties.length)}</span> de{' '}
            <span className="font-bold text-zinc-800">{properties.length}</span> imóveis
          </p>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setCurrentPage((p) => Math.max(p - 1, 1));
                window.scrollTo({ top: 300, behavior: 'smooth' });
              }}
              disabled={safeCurrentPage === 1}
              className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed"
              title="Página Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                onClick={() => {
                  setCurrentPage(num);
                  window.scrollTo({ top: 300, behavior: 'smooth' });
                }}
                className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                  safeCurrentPage === num
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {num}
              </button>
            ))}

            <button
              onClick={() => {
                setCurrentPage((p) => Math.min(p + 1, totalPages));
                window.scrollTo({ top: 300, behavior: 'smooth' });
              }}
              disabled={safeCurrentPage === totalPages}
              className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed"
              title="Próxima Página"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
