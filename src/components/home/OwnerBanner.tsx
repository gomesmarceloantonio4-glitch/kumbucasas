import React from 'react';
import { PlusCircle, ShieldCheck, CheckCircle2, TrendingUp } from 'lucide-react';

interface OwnerBannerProps {
  onOpenPublish: () => void;
}

export const OwnerBanner: React.FC<OwnerBannerProps> = ({ onOpenPublish }) => {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl">
          {/* Subtle decoration */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:20px_20px] opacity-15 pointer-events-none"></div>

          <div className="max-w-2xl space-y-5 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 text-emerald-300 text-xs font-bold border border-emerald-700/60">
              <TrendingUp className="w-3.5 h-3.5" />
              Para Proprietários, Agentes e Imobiliárias em Angola
            </span>

            <h2 className="text-2xl sm:text-4xl font-black font-serif leading-tight">
              Tem um imóvel para vender ou arrendar em Luanda?
            </h2>

            <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed font-normal">
              Publique o seu anúncio no KumbuCasa com publicação automática para anúncios legítimos, assistente de redação com inteligência artificial e contacto directo no WhatsApp dos clientes mais qualificados.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-emerald-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Sem comissões ocultas de intermediação</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Gestão fácil do estado: Arrendado / Vendido</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Visibilidade para milhares de famílias e empresas</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Fotos em alta resolução e destaques de infraestrutura</span>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={onOpenPublish}
                className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-950/40 transition-all flex items-center gap-2 transform active:scale-95"
              >
                <PlusCircle className="w-5 h-5 text-emerald-200" />
                <span>Publicar Imóvel Gratuitamente</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
