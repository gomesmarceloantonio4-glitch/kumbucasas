export interface MunicipalityInfo {
  name: string;
  neighborhoods: string[];
}

export interface ProvinceInfo {
  name: string;
  municipalities: MunicipalityInfo[];
}

export const ANGOLA_LOCATIONS: ProvinceInfo[] = [
  {
    name: 'Luanda',
    municipalities: [
      {
        name: 'Talatona',
        neighborhoods: ['Talatona Centro', 'Condomínio Bela Vista', 'Lar do Patriota', 'Camama', 'Futungo', 'Palmeiras', 'Cidade Financeira']
      },
      {
        name: 'Belas',
        neighborhoods: ['Kilamba', 'Benfica', 'Morro Bento', 'Ramiros', 'Barra do Kwanza', 'Cabolombo']
      },
      {
        name: 'Luanda (Ingombota / Maianga)',
        neighborhoods: ['Alvalade', 'Maianga', 'Miramar', 'Maculusso', 'Mutamba', 'Kinaxixi', 'Cruzeiro', 'Coqueiros', 'Ilha de Luanda']
      },
      {
        name: 'Kilamba Kiaxi',
        neighborhoods: ['Nova Vida', 'Golf 2', 'Palanca', 'Sapú', 'Havemos de Voltar']
      },
      {
        name: 'Viana',
        neighborhoods: ['Viana Vila', 'Zango 0', 'Zango 1 a 4', 'Zango 5', 'Estalagem', 'Polo Industrial', 'Capalanca']
      },
      {
        name: 'Cazenga',
        neighborhoods: ['Hoji-ya-Henda', 'Tala Hady', 'Cazenga Popular', 'Kalawenda']
      },
      {
        name: 'Cacuaco',
        neighborhoods: ['Cacuaco Vila', 'Kikolo', 'Vidrul', 'Funda', 'Mulenvos']
      }
    ]
  },
  {
    name: 'Benguela',
    municipalities: [
      {
        name: 'Benguela',
        neighborhoods: ['Centro da Cidade', 'Praia Morena', 'Graça', 'Benfica Benguela']
      },
      {
        name: 'Lobito',
        neighborhoods: ['Restinga', 'Bela Vista', 'Caponte', 'Compão']
      }
    ]
  },
  {
    name: 'Huíla',
    municipalities: [
      {
        name: 'Lubango',
        neighborhoods: ['Centro', 'Senhora do Monte', 'Mapunda', 'Largo da Sé', 'Santo António']
      }
    ]
  },
  {
    name: 'Kwanza Sul',
    municipalities: [
      {
        name: 'Sumbe',
        neighborhoods: ['Centro', 'Chingo', 'Bairro dos Pescadores']
      },
      {
        name: 'Porto Amboim',
        neighborhoods: ['Zona Portuária', 'Centro']
      }
    ]
  },
  {
    name: 'Huambo',
    municipalities: [
      {
        name: 'Huambo',
        neighborhoods: ['Cidade Alta', 'São João', 'São Pedro', 'Kapango']
      }
    ]
  }
];

export const POPULAR_FEATURES = [
  'Gerador Eléctrico Próprio',
  'Tanque de Água (5.000L - 10.000L)',
  'Eletrobomba / Pressurizador',
  'Segurança Privada 24h',
  'Piscina',
  'Ar Condicionado Completo',
  'Cozinha Equipada',
  'Quintal Espaçoso',
  'Varanda Panorâmica',
  'Estacionamento Coberto',
  'Cerca Eléctrica e Câmaras CCTV',
  'Internet Fibra Óptica',
  'Condomínio Fechado',
  'Área de Lazer / Churrasqueira'
];

export const PROPERTY_TYPES_LABELS: Record<string, string> = {
  moradia: 'Moradia / Vivenda',
  apartamento: 'Apartamento',
  terreno: 'Terreno',
  escritorio: 'Escritório',
  comercial: 'Espaço Comercial',
  quinta: 'Quinta / Espaço Rural',
  armazem: 'Armazém / Galpão'
};

export const BUSINESS_TYPES_LABELS: Record<string, string> = {
  venda: 'Comprar / Venda',
  arrendamento: 'Arrendamento'
};
