export type BusinessType = 'venda' | 'arrendamento';

export type PropertyType = 
  | 'moradia'
  | 'apartamento'
  | 'terreno'
  | 'escritorio'
  | 'comercial'
  | 'quinta'
  | 'armazem';

export type PropertyStatus = 
  | 'draft'
  | 'published'
  | 'in_review'
  | 'rejected'
  | 'suspended'
  | 'rented'
  | 'sold'
  | 'archived';

export type RiskLevel = 'low' | 'moderate' | 'high';

export type UserRole = 'buyer' | 'seller' | 'agent' | 'agency' | 'admin';

export interface AppUser {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  role: UserRole;
  agencyName?: string;
  bio?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Property {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  ownerWhatsapp: string;
  title: string;
  description: string;
  businessType: BusinessType;
  propertyType: PropertyType;
  price: number; // in AOA (Kz)
  currency: 'AOA';
  province: string; // e.g. Luanda
  municipality: string; // e.g. Talatona, Belas, Luanda
  neighborhood: string; // e.g. Kilamba, Alvalade, Maianga
  addressReference?: string;
  bedrooms: number;
  bathrooms: number;
  area: number; // in m²
  parkingSpots: number;
  features: string[]; // e.g. Gerador, Tanque de Água, Segurança 24h, etc.
  images: string[];
  status: PropertyStatus;
  riskLevel: RiskLevel;
  moderationNotes?: string;
  isFeatured?: boolean;
  viewsCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Favorite {
  id: string; // userId_propertyId
  userId: string;
  propertyId: string;
  propertyTitle: string;
  propertyPrice: number;
  propertyImage: string;
  propertyLocation: string;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reporterEmail: string;
  propertyId: string;
  propertyTitle: string;
  reason: 
    | 'fraude'
    | 'inexistente'
    | 'preco_enganoso'
    | 'fotos_falsas'
    | 'duplicado'
    | 'conteudo_inadequado'
    | 'info_incorreta'
    | 'outro';
  description: string;
  status: 'pending' | 'reviewed' | 'dismissed' | 'action_taken';
  adminNotes?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  performedBy: string;
  performedByEmail: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface PropertyFilterState {
  businessType?: BusinessType | 'all';
  propertyType?: PropertyType | 'all';
  province?: string;
  municipality?: string;
  neighborhood?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number | 'all';
  bathrooms?: number | 'all';
  minArea?: number;
  features?: string[];
  searchQuery?: string;
  sortBy?: 'recent' | 'price_asc' | 'price_desc' | 'area_desc';
}

export interface ModerationResult {
  riskLevel: RiskLevel;
  status: PropertyStatus;
  flags: string[];
  score: number;
  recommendation: string;
}

export interface PropertyLead {
  id: string;
  propertyId: string;
  propertyTitle: string;
  ownerId: string;
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  preferredDate?: string;
  preferredTime?: string;
  message: string;
  status: 'pending' | 'contacted' | 'completed';
  createdAt: string;
}

