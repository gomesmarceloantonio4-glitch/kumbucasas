import React from 'react';
import { MapPin, ArrowRight } from 'lucide-react';

interface PopularLocationsProps {
  onSelectLocation: (province: string, municipality?: string, neighborhood?: string) => void;
}

export const PopularLocations: React.FC<PopularLocationsProps> = ({ onSelectLocation }) => {
  const locations = [
    {
      name: 'Talatona',
      tagline: 'Condomínios de alto padrão & Cidade Financeira',
      province: 'Luanda',
      municipality: 'Talatona',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
      badge: 'Luanda Sul'
    },
    {
      name: 'Centralidade do Kilamba',
      tagline: 'Apartamentos T3 e T4 com infraestruturas completas',
      province: 'Luanda',
      municipality: 'Belas',
      neighborhood: 'Kilamba',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
      badge: 'Belas'
    },
    {
      name: 'Alvalade & Maianga',
      tagline: 'Zonas nobres consolidadas no centro de Luanda',
      province: 'Luanda',
      municipality: 'Luanda (Ingombota / Maianga)',
      neighborhood: 'Alvalade',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80',
      badge: 'Centro Nobre'
    },
    {
      name: 'Miramar & Maculusso',
      tagline: 'Zona diplomática com vista para a baía',
      province: 'Luanda',
      municipality: 'Luanda (Ingombota / Maianga)',
      neighborhood: 'Miramar',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
      badge: 'Diplomático'
    },
    {
      name: 'Benguela & Lobito',
      tagline: 'Moradias à beira-mar e tranquilidade costeira',
      province: 'Benguela',
      municipality: 'Lobito',
      image: 'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=600&q=80',
      badge: 'Litoral'
    },
    {
      name: 'Lubango (Huíla)',
      tagline: 'Clima ameno e paisagens na Senhora do Monte',
      province: 'Huíla',
      municipality: 'Lubango',
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
      badge: 'Planalto Sul'
    }
  ];

  return (
    <section className="py-16 bg-zinc-50 border-y border-zinc-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
              Mercado Nacional
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-serif text-zinc-900 mt-1">
              Localizações Mais Procuradas em Angola
            </h2>
          </div>
          <p className="text-xs text-zinc-500 max-w-sm mt-1 sm:mt-0">
            Descubra os bairros com maior procura para habitação e investimento imobiliário
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {locations.map((loc) => (
            <div
              key={loc.name}
              onClick={() => onSelectLocation(loc.province, loc.municipality, loc.neighborhood)}
              className="group relative h-64 rounded-3xl overflow-hidden cursor-pointer shadow-xs hover:shadow-xl transition-all duration-300"
            >
              <img
                src={loc.image}
                alt={loc.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/40 to-transparent"></div>

              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold border border-white/20">
                  {loc.badge}
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 text-white">
                <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-medium mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{loc.province}</span>
                </div>
                <h3 className="text-xl font-bold font-serif leading-tight group-hover:text-emerald-300 transition-colors">
                  {loc.name}
                </h3>
                <p className="text-xs text-emerald-100/80 mt-1 line-clamp-1">
                  {loc.tagline}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-white group-hover:translate-x-1 transition-transform">
                  <span>Ver imóveis na zona</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
