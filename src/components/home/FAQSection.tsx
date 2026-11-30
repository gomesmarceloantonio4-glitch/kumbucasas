import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ShieldAlert } from 'lucide-react';

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Os preços no KumbuCasa são exibidos em que moeda?',
      a: 'Todos os preços da plataforma são obrigatoriamente cotados em Kwanza Angolano (AOA / Kz), respeitando a legislação cambial e financeira da República de Angola.'
    },
    {
      q: 'Como funciona a caução e o pagamento de arrendamento em Luanda?',
      a: 'Em Angola, os contratos de arrendamento habitacional ou comercial costumam acordar pagamentos adiantados (geralmente semestrais ou anuais, conforme pactuado pelas partes), acrescidos de um mês de caução para garantia de conservação do imóvel. Recomendamos formalizar sempre um Contrato de Arrendamento com reconhecimento notarial e recibos devidos.'
    },
    {
      q: 'Como posso proteger-me contra burlas imobiliárias?',
      a: 'A regra de ouro do KumbuCasa é: NUNCA efectue transferências bancárias, depósitos ou pagamentos de "taxa de visita" antes de conhecer fisicamente o imóvel e verificar a identificação do proprietário ou da imobiliária legalmente registada. O KumbuCasa possui um sistema de moderação activa que retém anúncios com padrões suspeitos para revisão manual.'
    },
    {
      q: 'Quais documentos devem ser verificados na compra de um imóvel ou terreno?',
      a: 'Ao comprar um imóvel em Angola, solicite sempre: o Termo de Quitação ou Direito de Superfície emitido pelo Governo Provincial ou Administração Municipal, a Certidão de Registo Predial da Conservatória, a Memória Descritiva do lote e o documento de identificação (Bilhete de Identidade) do vendedor legítimo.'
    },
    {
      q: 'Como funciona a publicação automática de anúncios?',
      a: 'Quando submete um imóvel, o nosso motor de moderação analisa objectivamente a consistência dos dados, a faixa de preços para a zona e a autenticidade das fotos. Anúncios conformes são publicados de imediato. Apenas anúncios com inconsistências ou elevado risco são encaminhados para a equipa de moderação.'
    },
    {
      q: 'É grátis anunciar no KumbuCasa?',
      a: 'Sim! Tanto proprietários particulares como agentes imobiliários e imobiliárias podem publicar os seus imóveis sem qualquer custo na plataforma.'
    }
  ];

  return (
    <section id="seguranca-faq" className="py-20 bg-zinc-50 border-t border-zinc-200/60">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12 space-y-3">
          <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest bg-emerald-100/70 px-3 py-1 rounded-full">
            Dúvidas Frequentes & Apoio Legal
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-serif text-zinc-900">
            Perguntas Frequentes sobre o Mercado Imobiliário em Angola
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            Respostas essenciais para quem procura casa para arrendar ou comprar em Luanda
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden transition-all shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left font-bold text-xs sm:text-sm text-zinc-900 flex items-center justify-between gap-4 hover:bg-zinc-50 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-emerald-700' : ''
                  }`} />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-zinc-600 leading-relaxed border-t border-zinc-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
