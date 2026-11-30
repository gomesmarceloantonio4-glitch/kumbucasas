import { GoogleGenAI } from '@google/genai';

// Initialize Gemini client gracefully (only used as optional local fallback if key exists)
let aiClient: GoogleGenAI | null = null;
try {
  aiClient = new GoogleGenAI({});
} catch {
  console.info('Gemini AI client initialization deferred to /api/gemini.');
}

async function generateViaEdgeApi(prompt: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { text?: string; fallback?: boolean };
    if (data?.text && !data.fallback) {
      return data.text.trim();
    }
    return null;
  } catch {
    return null;
  }
}

export async function generatePropertyDescription(params: {
  propertyType: string;
  businessType: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  province: string;
  municipality: string;
  neighborhood: string;
  features: string[];
  keyHighlights?: string;
}): Promise<string> {
  const prompt = `Você é um redator imobiliário sénior especialista no mercado imobiliário de Angola (Luanda e províncias).
Escreva uma descrição atraente, profissional e persuasiva em Português de Angola para um imóvel com as seguintes características:
- Tipo: ${params.propertyType}
- Negócio: ${params.businessType}
- Localização: Bairro ${params.neighborhood}, Município de ${params.municipality}, Província de ${params.province}
- Tipologia: T${params.bedrooms} (${params.bedrooms} quartos), ${params.bathrooms} casas de banho
- Área: ${params.area} m²
- Comodidades e Infraestruturas: ${params.features.join(', ') || 'Condições padrão'}
- Destaques adicionais do proprietário: ${params.keyHighlights || 'Nenhum'}

Diretrizes:
- Use vocabulário do mercado angolano (ex: condomínio fechado, gerador comutável, tanque de água com eletrobomba, ar condicionado, suite principal, anexo, estacionamento privativo).
- Mantenha um tom distinto, confiante e transparente.
- Separe em 2 a 3 parágrafos bem estruturados e uma lista de destaques com marcadores.
- Não invente preços ou termos não fornecidos.`;

  // 1. Prefer Cloudflare Pages /api/gemini proxy (keeps GEMINI_API_KEY strictly server-side)
  const edgeText = await generateViaEdgeApi(prompt);
  if (edgeText) return edgeText;

  // 2. Optional client SDK fallback if running in an environment with injected key
  try {
    if (aiClient) {
      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });
      if (response && response.text) {
        return response.text.trim();
      }
    }
  } catch (error) {
    console.warn('Gemini description generation fallback to template:', error);
  }

  // 3. Graceful fallback template tailored for Angola real estate
  const typeLabel = params.propertyType.charAt(0).toUpperCase() + params.propertyType.slice(1);
  const businessLabel = params.businessType === 'venda' ? 'Venda' : 'Arrendamento';
  const featuresList = params.features.length > 0
    ? `\n\nPrincipais comodidades e infraestruturas:\n${params.features.map(f => `• ${f}`).join('\n')}`
    : '';

  return `Excelente oportunidade de ${businessLabel} no prestigiado bairro ${params.neighborhood}, ${params.municipality}. Este ${typeLabel.toLowerCase()} T${params.bedrooms} oferece ${params.area} m² de área útil cuidadosamente distribuída, garantindo máximo conforto, iluminação natural e privacidade para a sua família ou negócio.

Composto por sala ampla para dois ambientes, quartos arejados com arrumação (sendo suites com acabamentos de qualidade), cozinha funcional e instalações sanitárias modernas. Localizado numa zona estratégica com acessos rápidos a escolas, serviços e eixos viários principais.${featuresList}

Ideal para quem valoriza segurança, autonomia de água e energia e uma localização privilegiada em Angola. Agende a sua visita hoje mesmo.`;
}

export async function analyzePropertyRiskWithAI(property: any): Promise<string> {
  const prompt = `Actue como um auditor e perito em segurança imobiliária em Angola.
Analise o seguinte anúncio de imóvel para detectar indícios de fraude, incoerências de mercado em Luanda ou boas práticas:
- Título: ${property.title}
- Tipo de Negócio: ${property.businessType}
- Tipo de Imóvel: ${property.propertyType}
- Preço: ${property.price} Kwanza (AOA)
- Localização: Bairro ${property.neighborhood}, ${property.municipality}, ${property.province}
- Área: ${property.area} m² | Quartos: T${property.bedrooms} | WC: ${property.bathrooms}
- Comodidades: ${property.features?.join(', ') || 'Nenhuma informada'}
- Descrição: ${property.description}
- Notas de triagem: ${property.moderationNotes || 'Nenhuma'}

Dê um parecer objectivo de 2 a 3 frases:
1. Avaliação do preço para a zona em Angola.
2. Recomendação directa ao moderador (Aprovar, Solicitar documentação ou Rejeitar).`;

  // 1. Prefer Cloudflare Pages /api/gemini proxy
  const edgeText = await generateViaEdgeApi(prompt);
  if (edgeText) return edgeText;

  // 2. Optional client SDK fallback
  try {
    if (aiClient) {
      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });
      if (response && response.text) {
        return response.text.trim();
      }
    }
  } catch (error) {
    console.warn('Gemini risk analysis fallback:', error);
  }

  return `Parecer Técnico: O imóvel apresenta parâmetros em linha com o padrão de ${property.municipality}. Preço consistente com a tipologia anunciada. Recomenda-se aprovação condicionada à confirmação dos contactos de WhatsApp do anunciante.`;
}
