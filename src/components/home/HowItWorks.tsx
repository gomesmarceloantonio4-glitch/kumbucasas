import React from 'react';
import { Search, ShieldCheck, MessageCircle, FileCheck, CheckCircle2 } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  return (
    <section id="como-funciona" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Simplicidade & Segurança
          </span>
          <h2 className="text-3xl sm:text-4xl font-black font-serif text-zinc-900">
            Como Funciona o KumbuCasa
          </h2>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Eliminamos intermediários duvidosos e facilitamos a ponte directa entre proprietários legítimos, agentes credenciados e compradores em Angola.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          
          {/* Step 1 */}
          <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200/80 relative space-y-4 text-left hover:shadow-lg transition-all group">
            <span className="text-3xl font-black text-emerald-900/20 font-serif absolute top-4 right-4">
              01
            </span>
            <div className="w-12 h-12 rounded-2xl bg-emerald-900 text-emerald-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900">Pesquise com Filtros Reais</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Filtre por município de Luanda ou províncias, tipo de negócio, preço em Kwanzas (Kz) e verifique comodidades como gerador próprio e tanque de água.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200/80 relative space-y-4 text-left hover:shadow-lg transition-all group">
            <span className="text-3xl font-black text-emerald-900/20 font-serif absolute top-4 right-4">
              02
            </span>
            <div className="w-12 h-12 rounded-2xl bg-emerald-800 text-emerald-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900">Moderação de Risco</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Todos os anúncios passam por regras automáticas de validação e triagem preventiva contra burlas de caução ou valores irrealistas.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200/80 relative space-y-4 text-left hover:shadow-lg transition-all group">
            <span className="text-3xl font-black text-emerald-900/20 font-serif absolute top-4 right-4">
              03
            </span>
            <div className="w-12 h-12 rounded-2xl bg-teal-800 text-teal-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900">Contacto Directo WhatsApp</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Converse directamente com o anunciante com mensagem pré-formatada no WhatsApp, esclareça dúvidas e agende visitas presenciais ao imóvel.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200/80 relative space-y-4 text-left hover:shadow-lg transition-all group">
            <span className="text-3xl font-black text-emerald-900/20 font-serif absolute top-4 right-4">
              04
            </span>
            <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900">Negociação Segura em Kz</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Feche o negócio com contratos legais e verificação do Direito de Superfície e certidões prediais antes de qualquer transacção financeira.
            </p>
          </div>

        </div>

        {/* Founder & Official Support Commitment Card */}
        <div className="mt-14 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-emerald-800/40">
          <div className="flex items-center gap-4 text-left w-full md:w-auto">
            <div className="w-14 h-14 rounded-2xl bg-emerald-800/80 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-900/80 px-2.5 py-0.5 rounded-full border border-emerald-700/60">
                  Fundador & Proprietário
                </span>
                <span className="text-xs text-emerald-200 font-medium">KumbuCasa Oficial</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-serif text-white mt-1">
                Marcelo Gomes António
              </h3>
              <p className="text-xs text-emerald-100/75 mt-0.5 max-w-xl leading-relaxed">
                Compromisso directo com a transparência, segurança contra burlas e apoio dedicado a compradores e proprietários em toda a Angola.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-start md:justify-end shrink-0">
            <a
              href="tel:+244952164306"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-2 border border-white/20 transition-colors"
            >
              <span>+244 952 164 306</span>
            </a>
            <a
              href="https://wa.me/244952164306"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 text-xs font-black flex items-center gap-2 shadow-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Linha de Apoio WhatsApp</span>
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
