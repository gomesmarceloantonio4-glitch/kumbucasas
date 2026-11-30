import React from 'react';
import { Building2, ShieldAlert, Phone, Mail, MapPin, CheckCircle2, MessageCircle, Award } from 'lucide-react';

interface FooterProps {
  onSelectProvince: (prov: string) => void;
  onSelectBusinessType: (type: 'all' | 'venda' | 'arrendamento') => void;
  onOpenPublish: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectProvince,
  onSelectBusinessType,
  onOpenPublish,
  onScrollToSection
}) => {
  return (
    <footer className="bg-emerald-950 text-white pt-16 pb-12 border-t border-emerald-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Trust & Anti-Scam Notice */}
        <div className="bg-emerald-900/40 rounded-2xl p-6 mb-12 border border-emerald-800/40 flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 mt-0.5">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                Dicas de Segurança KumbuCasa em Angola
              </h4>
              <p className="text-xs text-emerald-200/80 mt-1 max-w-2xl leading-relaxed">
                Nunca transfira dinheiro, sinal ou adiantamento de caução sem antes visitar o imóvel presencialmente, confirmar a identidade do proprietário ou agente imobiliário credenciado e validar os títulos de propriedade.
              </p>
            </div>
          </div>
          <button
            onClick={() => onScrollToSection('seguranca-faq')}
            className="shrink-0 text-xs font-semibold px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg transition-colors border border-emerald-700/60"
          >
            Saber Mais Dicas
          </button>
        </div>

        {/* 4 Columns Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-emerald-900/40">
          
          {/* Brand Info & Founder */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-800 flex items-center justify-center text-emerald-300">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold font-serif tracking-tight">
                Kumbu<span className="text-emerald-400 font-sans">Casa</span>
              </span>
            </div>
            
            <p className="text-xs text-emerald-200/70 leading-relaxed">
              A principal plataforma imobiliária digital de Angola. Conectamos proprietários, agentes e pessoas à procura de casas, apartamentos e terrenos em Luanda e em todas as províncias.
            </p>

            {/* Founder & Owner Badge */}
            <div className="bg-emerald-900/60 rounded-xl p-3 border border-emerald-800/80 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" />
                <span>Fundador & Proprietário</span>
              </div>
              <p className="text-xs font-bold text-white">Marcelo Gomes António</p>
            </div>

            {/* Direct Support & Contacts */}
            <div className="flex flex-col gap-2 pt-1 text-xs text-emerald-200/90">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Talatona, Luanda — Angola</span>
              </div>
              <a 
                href="tel:+244952164306" 
                className="flex items-center gap-2 hover:text-white transition-colors"
                title="Ligar para linha de apoio"
              >
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Linha de Apoio: <strong>+244 952 164 306</strong></span>
              </a>
              <a 
                href="https://wa.me/244952164306" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-2 hover:text-white transition-colors text-emerald-300"
                title="Conversar com o suporte no WhatsApp"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>WhatsApp Apoio: <strong>952 164 306</strong></span>
              </a>
              <a 
                href="mailto:gomesmarceloantonio4@gmail.com" 
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">gomesmarceloantonio4@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Quick Real Estate Links */}
          <div>
            <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Navegar Imóveis
            </h5>
            <ul className="space-y-2 text-xs text-emerald-200/70">
              <li>
                <button 
                  onClick={() => onSelectBusinessType('venda')}
                  className="hover:text-white transition-colors"
                >
                  Casas e Vivendas à Venda em Luanda
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectBusinessType('arrendamento')}
                  className="hover:text-white transition-colors"
                >
                  Apartamentos para Arrendar em Luanda
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectProvince('Luanda')}
                  className="hover:text-white transition-colors"
                >
                  Condomínios Fechados em Talatona
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectProvince('Benguela')}
                  className="hover:text-white transition-colors"
                >
                  Imóveis em Benguela & Lobito
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectProvince('Huíla')}
                  className="hover:text-white transition-colors"
                >
                  Imóveis no Lubango (Huíla)
                </button>
              </li>
              <li>
                <button 
                  onClick={onOpenPublish}
                  className="text-emerald-400 font-semibold hover:underline mt-1 inline-block"
                >
                  + Anunciar o seu imóvel grátis
                </button>
              </li>
            </ul>
          </div>

          {/* Zones in Luanda */}
          <div>
            <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Zonas Populares em Luanda
            </h5>
            <ul className="space-y-2 text-xs text-emerald-200/70">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Talatona & Palmeiras</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Centralidade do Kilamba</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Alvalade & Maianga</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Miramar & Maculusso</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Benfica & Morro Bento</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Projecto Nova Vida & Viana</span>
              </li>
            </ul>
          </div>

          {/* Institutional & Legal */}
          <div>
            <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Institucional
            </h5>
            <ul className="space-y-2 text-xs text-emerald-200/70">
              <li>
                <button onClick={() => onScrollToSection('como-funciona')} className="hover:text-white transition-colors">
                  Sobre o KumbuCasa
                </button>
              </li>
              <li>
                <button onClick={() => onScrollToSection('seguranca-faq')} className="hover:text-white transition-colors">
                  Perguntas Frequentes (FAQ)
                </button>
              </li>
              <li>
                <button onClick={() => onScrollToSection('seguranca-faq')} className="hover:text-white transition-colors">
                  Moderação e Verificação de Imóveis
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onScrollToSection('seguranca-faq')} 
                  className="hover:text-white transition-colors text-left"
                >
                  Termos e Condições de Uso
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onScrollToSection('seguranca-faq')} 
                  className="hover:text-white transition-colors text-left"
                >
                  Política de Privacidade & Segurança
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-300/60 gap-4">
          <p>© {new Date().getFullYear()} KumbuCasa Angola • Fundador & Proprietário: <strong className="text-emerald-300 font-semibold">Marcelo Gomes António</strong>. Linha de Apoio: <strong className="text-emerald-300 font-semibold">+244 952 164 306</strong></p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Moeda Oficial: Kwanza (AOA / Kz)
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
