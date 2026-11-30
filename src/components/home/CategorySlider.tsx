import React from 'react';
import { Home, Building, Trees, Briefcase, Store, Warehouse, Mountain } from 'lucide-react';
import { PropertyType } from '../../types';

interface CategorySliderProps {
  onSelectCategory: (type: PropertyType) => void;
  selectedCategory?: PropertyType | 'all';
}

export const CategorySlider: React.FC<CategorySliderProps> = ({
  onSelectCategory,
  selectedCategory
}) => {
  const categories = [
    { id: 'moradia', label: 'Moradias & Vivendas', icon: Home, desc: 'Casas com quintal e gerador' },
    { id: 'apartamento', label: 'Apartamentos', icon: Building, desc: 'T1 a T4 em condomínios' },
    { id: 'terreno', label: 'Terrenos Legalizados', icon: Trees, desc: 'Com direito de superfície' },
    { id: 'escritorio', label: 'Escritórios', icon: Briefcase, desc: 'Espaços corporativos' },
    { id: 'comercial', label: 'Comercial & Lojas', icon: Store, desc: 'Alta visibilidade' },
    { id: 'quinta', label: 'Quintas & Rurais', icon: Mountain, desc: 'Espaços de lazer e campo' },
    { id: 'armazem', label: 'Armazéns & Logística', icon: Warehouse, desc: 'Polos industriais' },
  ];

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
              Categorias Principais
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-serif text-zinc-900 mt-1">
              Explore por Tipo de Imóvel
            </h2>
          </div>
          <p className="text-xs text-zinc-500 max-w-xs mt-1 sm:mt-0">
            Encontre a tipologia ideal para morar ou expandir o seu negócio em Angola
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id as PropertyType)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 group flex flex-col justify-between ${
                  isSelected
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-md scale-102'
                    : 'bg-zinc-50 hover:bg-emerald-50/60 border-zinc-200 hover:border-emerald-600/40 text-zinc-900'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                  isSelected 
                    ? 'bg-white/20 text-emerald-300' 
                    : 'bg-white text-emerald-800 shadow-xs group-hover:scale-110 transition-transform'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-zinc-900'}`}>
                    {cat.label}
                  </h3>
                  <p className={`text-[10px] mt-0.5 line-clamp-1 ${
                    isSelected ? 'text-emerald-200' : 'text-zinc-500'
                  }`}>
                    {cat.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

      </div>
    </section>
  );
};
