import React, { useState } from 'react';
import { X, Flag, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Property, Report } from '../../types';
import { submitReport } from '../../services/propertiesService';
import { useAuth } from '../../context/AuthContext';

interface ReportModalProps {
  property: Property;
  onClose: () => void;
  onSuccess: (report: Report) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({ property, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [reason, setReason] = useState<Report['reason']>('preco_enganoso');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsSubmitting(true);
    try {
      const report = await submitReport({
        reporterId: user?.uid || 'anon-visitor',
        reporterEmail: user?.email || 'anonimo@kumbucasa.ao',
        propertyId: property.id,
        propertyTitle: property.title,
        reason,
        description: description.trim()
      });
      setSubmitted(true);
      setTimeout(() => {
        onSuccess(report);
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Error submitting report:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl relative p-6 animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
          <div className="flex items-center gap-2.5 text-amber-600">
            <Flag className="w-5 h-5" />
            <h3 className="font-bold text-zinc-900 text-base">Denunciar Imóvel</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-zinc-900">Denúncia Enviada</h4>
            <p className="text-xs text-zinc-600">
              Obrigado pela sua contribuição para a segurança da comunidade KumbuCasa. A nossa equipa de moderação irá analisar o anúncio.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Imóvel em análise:</p>
              <p className="text-xs font-bold text-zinc-800 line-clamp-1">{property.title}</p>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">Motivo da Denúncia *</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as Report['reason'])}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800"
              >
                <option value="preco_enganoso">Preço Enganoso ou Irreal</option>
                <option value="inexistente">Imóvel Inexistente / Já Arrendado ou Vendido</option>
                <option value="fraude">Suspeita de Fraude ou Pedido de Caução Prévia</option>
                <option value="fotos_falsas">Fotografias Falsas ou da Internet</option>
                <option value="duplicado">Anúncio Duplicado</option>
                <option value="conteudo_inadequado">Conteúdo ou Contactos Inadequados</option>
                <option value="info_incorreta">Informações da Localização Incorretas</option>
                <option value="outro">Outro Motivo</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">Detalhes Adicionais *</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explique o que identificou de irregular neste anúncio..."
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-xs text-zinc-800"
                required
              />
            </div>

            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>Uma denúncia isolada não elimina automaticamente o imóvel. Será analisada por critérios documentados.</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs"
              >
                {isSubmitting ? 'A enviar...' : 'Submeter Denúncia'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
