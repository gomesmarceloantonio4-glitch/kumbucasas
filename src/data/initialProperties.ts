import { Property } from '../types';

/**
 * INITIAL_PROPERTIES: Empty by default for production use.
 * All listings in the application are live properties stored in the database.
 */
export const INITIAL_PROPERTIES: Property[] = [];

/**
 * Historical reference templates (not loaded into the app)
 */
export const DEMO_TEMPLATES_REFERENCE: Property[] = [
  {
    id: 'prop-talatona-v4-001',
    ownerId: 'owner-talatona-imob',
    ownerName: 'Imobiliária Luanda Prime',
    ownerEmail: 'contacto@luandaprime.ao',
    ownerPhone: '+244 923 456 789',
    ownerWhatsapp: '+244923456789',
    title: 'Vivenda V4 de Alto Padrão no Condomínio Palmeiras, Talatona',
    description: 'Excelente moradia unifamiliar T4 situada num dos condomínios mais prestigiados de Talatona. Composta por suite principal com closet espaçoso, 3 quartos suites secundárias, sala ampla em 2 ambientes, cozinha moderna com ilha totalmente equipada, escritório e lavandaria. No exterior, possui piscina privativa com cascata, zona gourmet com churrasqueira, anexo T1 para funcionários e estacionamento para 4 viaturas. O imóvel conta com gerador industrial Cummins de 35 kVA, tanque de água subterrâneo de 15.000 litros e sistema de filtragem de água.',
    businessType: 'venda',
    propertyType: 'moradia',
    price: 380000000, // 380.000.000 Kz
    currency: 'AOA',
    province: 'Luanda',
    municipality: 'Talatona',
    neighborhood: 'Palmeiras',
    addressReference: 'Próximo à Cidade Financeira e Belas Shopping',
    bedrooms: 4,
    bathrooms: 5,
    area: 420,
    parkingSpots: 4,
    features: [
      'Gerador Eléctrico Próprio',
      'Tanque de Água (5.000L - 10.000L)',
      'Eletrobomba / Pressurizador',
      'Segurança Privada 24h',
      'Piscina',
      'Ar Condicionado Completo',
      'Cozinha Equipada',
      'Condomínio Fechado',
      'Cerca Eléctrica e Câmaras CCTV',
      'Internet Fibra Óptica'
    ],
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'
    ],
    status: 'published',
    riskLevel: 'low',
    isFeatured: true,
    viewsCount: 1420,
    createdAt: '2026-03-15T10:00:00Z',
    updatedAt: '2026-03-15T10:00:00Z'
  },
  {
    id: 'prop-kilamba-t3-002',
    ownerId: 'owner-particular-001',
    ownerName: 'Eng. Manuel Domingos',
    ownerEmail: 'mdomingos.ao@gmail.com',
    ownerPhone: '+244 934 112 233',
    ownerWhatsapp: '+244934112233',
    title: 'Apartamento T3 Renovado no Quarteirão B, Centralidade do Kilamba',
    description: 'Apartamento T3 totalmente reabilitado no 4º andar com elevador operacional. Dispõe de sala de estar com varanda envidraçada, 1 suite com roupeiro embutido, 2 quartos, 2 casas de banho completas, cozinha planeada com armários novos e despensa. Equipado com tanque de reserva de água de 2.000 litros e eletrobomba silenciosa, ar condicionado na sala e nos quartos. Zona calma, perto de escolas, farmácias e comércio local. Pagamento semestral ou anual.',
    businessType: 'arrendamento',
    propertyType: 'apartamento',
    price: 320000, // 320.000 Kz/mês
    currency: 'AOA',
    province: 'Luanda',
    municipality: 'Belas',
    neighborhood: 'Kilamba',
    addressReference: 'Quarteirão B, próximo à rotunda principal',
    bedrooms: 3,
    bathrooms: 2,
    area: 125,
    parkingSpots: 1,
    features: [
      'Tanque de Água (5.000L - 10.000L)',
      'Eletrobomba / Pressurizador',
      'Ar Condicionado Completo',
      'Cozinha Equipada',
      'Varanda Panorâmica',
      'Internet Fibra Óptica'
    ],
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80'
    ],
    status: 'published',
    riskLevel: 'low',
    isFeatured: true,
    viewsCount: 890,
    createdAt: '2026-03-20T14:30:00Z',
    updatedAt: '2026-03-20T14:30:00Z'
  },
  {
    id: 'prop-alvalade-t4-003',
    ownerId: 'owner-alvalade-gestao',
    ownerName: 'Alvalade Gestão de Imóveis',
    ownerEmail: 'comercial@alvaladeimoveis.co.ao',
    ownerPhone: '+244 912 889 900',
    ownerWhatsapp: '+244912889900',
    title: 'Moradia Tradicional T4 com Quintal Amplo no Bairro Alvalade',
    description: 'Imóvel nobre no coração de Alvalade, Luanda. Moradia isolada num lote de 700 m², perfeita tanto para residência familiar quanto para escritório corporativo ou embaixada. Composta por sala principal para 3 ambientes, sala de jantar, 4 quartos (2 suites), copa e cozinha espaçosa. No exterior, quintal ajardinado com copa de apoio, anexo com lavandaria e quarto de segurança, gerador trifásico de 40 kVA e reservatório de 20.000L. Estacionamento para 6 carros.',
    businessType: 'venda',
    propertyType: 'moradia',
    price: 520000000, // 520.000.000 Kz
    currency: 'AOA',
    province: 'Luanda',
    municipality: 'Luanda (Ingombota / Maianga)',
    neighborhood: 'Alvalade',
    addressReference: 'Rua calma próxima à Praça de Alvalade',
    bedrooms: 4,
    bathrooms: 4,
    area: 360,
    parkingSpots: 6,
    features: [
      'Gerador Eléctrico Próprio',
      'Tanque de Água (5.000L - 10.000L)',
      'Eletrobomba / Pressurizador',
      'Segurança Privada 24h',
      'Ar Condicionado Completo',
      'Cozinha Equipada',
      'Quintal Espaçoso',
      'Cerca Eléctrica e Câmaras CCTV'
    ],
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80'
    ],
    status: 'published',
    riskLevel: 'low',
    isFeatured: true,
    viewsCount: 2150,
    createdAt: '2026-03-22T09:15:00Z',
    updatedAt: '2026-03-22T09:15:00Z'
  },
  {
    id: 'prop-maianga-t2-004',
    ownerId: 'owner-maianga-001',
    ownerName: 'Dra. Teresa Van-Dúnem',
    ownerEmail: 'teresa.vandunem@yahoo.com',
    ownerPhone: '+244 945 667 788',
    ownerWhatsapp: '+244945667788',
    title: 'Apartamento T2 Moderno e Mobilado na Maianga',
    description: 'Excelente T2 finamente mobilado e decorado na Maianga, pronto a habitar. Sala com iluminação embutida em LED e varanda com vista aberta, cozinha tipo americana com bancada em granito, frigorífico duplex e máquina de lavar roupa. Suite com cama king size e quarto auxiliar com duas camas. Prédio limpo e bem administrado com segurança 24h e gerador geral do edifício para iluminação e ar condicionados.',
    businessType: 'arrendamento',
    propertyType: 'apartamento',
    price: 550000, // 550.000 Kz/mês
    currency: 'AOA',
    province: 'Luanda',
    municipality: 'Luanda (Ingombota / Maianga)',
    neighborhood: 'Maianga',
    addressReference: 'Junto à Igreja da Maianga e Clínica Girassol',
    bedrooms: 2,
    bathrooms: 2,
    area: 95,
    parkingSpots: 1,
    features: [
      'Gerador Eléctrico Próprio',
      'Tanque de Água (5.000L - 10.000L)',
      'Segurança Privada 24h',
      'Ar Condicionado Completo',
      'Cozinha Equipada',
      'Varanda Panorâmica',
      'Internet Fibra Óptica'
    ],
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80'
    ],
    status: 'published',
    riskLevel: 'low',
    isFeatured: false,
    viewsCount: 740,
    createdAt: '2026-03-24T16:00:00Z',
    updatedAt: '2026-03-24T16:00:00Z'
  },
  {
    id: 'prop-novavida-v3-005',
    ownerId: 'owner-novavida-002',
    ownerName: 'Carlos Quitumba',
    ownerEmail: 'carlos.quitumba@gmail.com',
    ownerPhone: '+244 928 334 455',
    ownerWhatsapp: '+244928334455',
    title: 'Moradia T3 Geminada no Projecto Nova Vida, Rua 40',
    description: 'Moradia T3 em excelente estado de conservação no Projecto Nova Vida. Sala ampla com pavimento em porcelanato, 1 suite, 2 quartos com roupeiros, casa de banho de apoio e cozinha renovada. Quintal frontal com alpendre para 2 viaturas e quintal traseiro com anexo lavandaria. O imóvel dispõe de reservatório de água de 8.000 litros e gerador silencioso de 15 kVA.',
    businessType: 'venda',
    propertyType: 'moradia',
    price: 95000000, // 95.000.000 Kz
    currency: 'AOA',
    province: 'Luanda',
    municipality: 'Kilamba Kiaxi',
    neighborhood: 'Nova Vida',
    addressReference: 'Rua 40, próximo ao hipermercado Kero',
    bedrooms: 3,
    bathrooms: 2,
    area: 180,
    parkingSpots: 2,
    features: [
      'Gerador Eléctrico Próprio',
      'Tanque de Água (5.000L - 10.000L)',
      'Eletrobomba / Pressurizador',
      'Ar Condicionado Completo',
      'Quintal Espaçoso',
      'Cerca Eléctrica e Câmaras CCTV'
    ],
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1598228723793-52759bba239c?auto=format&fit=crop&w=1200&q=80'
    ],
    status: 'published',
    riskLevel: 'low',
    isFeatured: true,
    viewsCount: 1680,
    createdAt: '2026-03-25T11:20:00Z',
    updatedAt: '2026-03-25T11:20:00Z'
  },
  {
    id: 'prop-miramar-esc-006',
    ownerId: 'owner-miramar-corp',
    ownerName: 'Luanda Corporate Spaces',
    ownerEmail: 'leasing@luandacorporate.ao',
    ownerPhone: '+244 922 778 899',
    ownerWhatsapp: '+244922778899',
    title: 'Piso de Escritórios de 280 m² com Vista Mar no Miramar',
    description: 'Espaço corporativo de excelência em edifício empresarial de primeira categoria no Miramar. Dispõe de recepção independente, 6 salas de reuniões e gabinetes individuais em divisórias de vidro acústico, copa executiva, 4 WC privativos e sala de servidores dedicada com climatização autónoma. Edifício dotado de recepção corporativa, controlo de acessos por cartão magnético, geradores redundantes com arranque automático, fibra óptica e 5 lugares de estacionamento reservados em garagem subterrânea.',
    businessType: 'arrendamento',
    propertyType: 'escritorio',
    price: 2400000, // 2.400.000 Kz/mês
    currency: 'AOA',
    province: 'Luanda',
    municipality: 'Luanda (Ingombota / Maianga)',
    neighborhood: 'Miramar',
    addressReference: 'Zona nobre diplomática junto à Embaixada dos EUA',
    bedrooms: 0,
    bathrooms: 4,
    area: 280,
    parkingSpots: 5,
    features: [
      'Gerador Eléctrico Próprio',
      'Tanque de Água (5.000L - 10.000L)',
      'Segurança Privada 24h',
      'Ar Condicionado Completo',
      'Estacionamento Coberto',
      'Varanda Panorâmica',
      'Internet Fibra Óptica'
    ],
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80'
    ],
    status: 'published',
    riskLevel: 'low',
    isFeatured: true,
    viewsCount: 620,
    createdAt: '2026-03-26T08:45:00Z',
    updatedAt: '2026-03-26T08:45:00Z'
  },
  {
    id: 'prop-benfica-terr-007',
    ownerId: 'owner-terrenos-angola',
    ownerName: 'Imobiliária Kwanza Sul & Belas',
    ownerEmail: 'terrenos@angolaimob.ao',
    ownerPhone: '+244 931 556 677',
    ownerWhatsapp: '+244931556677',
    title: 'Terreno Murado de 1.200 m² no Benfica com Direito de Superfície',
    description: 'Oportunidade ímpar para investimento ou construção de moradia de sonho no Benfica. Terreno completamente vedado com muros de blocos e portão de correr metálico, situado numa zona em forte expansão e valorização imobiliária. Documentação 100% legalizada: Direito de Superfície e Termo de Quitação emitidos pela Administração Municipal de Belas. Acesso facilitado por via asfaltada, com rede eléctrica da ENDE e abastecimento da EPAL já disponíveis na rua.',
    businessType: 'venda',
    propertyType: 'terreno',
    price: 45000000, // 45.000.000 Kz
    currency: 'AOA',
    province: 'Luanda',
    municipality: 'Belas',
    neighborhood: 'Benfica',
    addressReference: 'Próximo à Estrada Nacional 100 e Colégio Esperança',
    bedrooms: 0,
    bathrooms: 0,
    area: 1200,
    parkingSpots: 0,
    features: [
      'Cerca Eléctrica e Câmaras CCTV',
      'Quintal Espaçoso'
    ],
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80'
    ],
    status: 'published',
    riskLevel: 'low',
    isFeatured: false,
    viewsCount: 1100,
    createdAt: '2026-03-27T15:10:00Z',
    updatedAt: '2026-03-27T15:10:00Z'
  },
  {
    id: 'prop-lobito-v3-008',
    ownerId: 'owner-lobito-restinga',
    ownerName: 'Carlos Figueiredo',
    ownerEmail: 'carlos.figueiredo@restinga.ao',
    ownerPhone: '+244 923 990 011',
    ownerWhatsapp: '+244923990011',
    title: 'Vivenda T3 com Vista Privilegiada para a Baía na Restinga, Lobito',
    description: 'Magnífica moradia costeira na afamada Restinga do Lobito, província de Benguela. Casa com arquitetura elegante, 3 quartos (1 suite virada para o mar), sala com pé-direito alto, varanda exterior com brisa marítima permanente, cozinha e garagem para 2 viaturas. Perfeita para residência ou casa de férias de prestígio.',
    businessType: 'venda',
    propertyType: 'moradia',
    price: 180000000, // 180.000.000 Kz
    currency: 'AOA',
    province: 'Benguela',
    municipality: 'Lobito',
    neighborhood: 'Restinga',
    addressReference: 'Avenida da Restinga, frente à praia',
    bedrooms: 3,
    bathrooms: 3,
    area: 250,
    parkingSpots: 2,
    features: [
      'Gerador Eléctrico Próprio',
      'Tanque de Água (5.000L - 10.000L)',
      'Ar Condicionado Completo',
      'Varanda Panorâmica',
      'Quintal Espaçoso'
    ],
    images: [
      'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'
    ],
    status: 'published',
    riskLevel: 'low',
    isFeatured: true,
    viewsCount: 920,
    createdAt: '2026-03-28T12:00:00Z',
    updatedAt: '2026-03-28T12:00:00Z'
  }
];
