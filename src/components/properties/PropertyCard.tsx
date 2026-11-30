import React from 'react';
import { 
  Heart, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  Zap, 
  Droplets, 
  MessageCircle, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Property } from '../../types';
import { formatAOA, generateWhatsAppLink } from '../../utils/formatters';

interface PropertyCardProps {
  property: Property;
  isFavorite: boolean;
  onToggleFavorite: (property: Property) => void;
  onSelectProperty: (property: Property) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  isFavorite,
  onToggleFavorite,
  onSelectProperty
}) => {
  const hasGenerator = property.features?.some((f) => /gerador/i.test(f));
  const hasWaterTank = property.features?.some((f) => /tanque|reservatório|água/i.test(f));
  const mainImage = property.images && property.images.length > 0 
    ? property.images[0] 
    : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80';

  const whatsappLink = generateWhatsAppLink(
    property.ownerWhatsapp || property.ownerPhone || '244923000000',
    property.title,
    property.price,
    property.businessType,
    property.id
  );

  return (
    <div className="group bg-white rounded-2xl border border-zinc-200/80 hover:border-emerald-600/40 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden relative">
      
      {/* Image Thumbnail Container */}
      <div 
        onClick={() => onSelectProperty(property)}
        className="relative aspect-16/10 w-full overflow-hidden bg-zinc-100 cursor-pointer"
      >
        <img
          src={mainImage}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-70"></div>

        {/* Badges Top Left */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider text-white shadow-xs ${
            property.businessType === 'venda' ? 'bg-emerald-800' : 'bg-teal-700'
          }`}>
            {property.businessType === 'venda' ? 'Venda' : 'Arrendamento'}
          </span>

          {property.isFeatured && (
            <span className="px-2 py-1 rounded-md text-[11px] font-bold bg-amber-500 text-amber-950 flex items-center gap-1 shadow-xs">
              <Sparkles className="w-3 h-3" />
              Destaque
            </span>
          )}
        </div>

        {/* Favorite Button Top Right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(property);
          }}
          className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition-all z-10 ${
            isFavorite 
              ? 'bg-rose-500 text-white shadow-md' 
              : 'bg-black/30 hover:bg-black/50 text-white'
          }`}
          title={isFavorite ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Essential Angola Badges Bottom Right (Generator & Tank) */}
        <div className="absolute bottom-2.5 right-3 flex items-center gap-1 z-10">
          {hasGenerator && (
            <span className="bg-black/60 backdrop-blur-md text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Gerador
            </span>
          )}
          {hasWaterTank && (
            <span className="bg-black/60 backdrop-blur-md text-cyan-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
              <Droplets className="w-3 h-3" />
              Tanque
            </span>
          )}
        </div>

        {/* Location tag bottom left */}
        <div className="absolute bottom-2.5 left-3 text-white text-xs font-semibold flex items-center gap-1.5 drop-shadow-md z-10">
          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate max-w-[200px]">
            {property.neighborhood}, {property.municipality}
          </span>
        </div>
      </div>

      {/* Content Container */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        
        <div>
          {/* Price Header */}
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-xl font-black text-emerald-950 font-serif">
              {formatAOA(property.price, property.businessType)}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-sm capitalize">
              {property.propertyType}
            </span>
          </div>

          {/* Title */}
          <h3 
            onClick={() => onSelectProperty(property)}
            className="text-sm font-bold text-zinc-900 group-hover:text-emerald-800 line-clamp-2 cursor-pointer transition-colors leading-snug mb-3"
          >
            {property.title}
          </h3>

          {/* Specs Bar (Bedrooms, Bathrooms, Area) */}
          <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-zinc-100 text-xs text-zinc-600 mb-3">
            <div className="flex items-center gap-1.5" title="Quartos">
              <Bed className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-semibold text-zinc-800">
                {property.bedrooms > 0 ? `T${property.bedrooms}` : '—'}
              </span>
            </div>

            <div className="flex items-center gap-1.5" title="Casas de Banho">
              <Bath className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-semibold text-zinc-800">
                {property.bathrooms > 0 ? `${property.bathrooms} WC` : '—'}
              </span>
            </div>

            <div className="flex items-center gap-1.5" title="Área Útil">
              <Maximize2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-semibold text-zinc-800">{property.area} m²</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-1 flex items-center justify-between gap-2">
          
          {/* Advertiser info */}
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate max-w-[130px] font-medium">{property.ownerName}</span>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* WhatsApp direct */}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold transition-colors flex items-center gap-1"
              title="Conversar no WhatsApp"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span className="text-[11px] hidden sm:inline">WhatsApp</span>
            </a>

            {/* View Details */}
            <button
              onClick={() => onSelectProperty(property)}
              className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-emerald-900 text-white font-bold text-xs transition-colors"
            >
              Ver Imóvel
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
