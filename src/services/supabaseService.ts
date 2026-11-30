import { supabase, SUPABASE_URL } from './supabase';
import { Property, Favorite, UserProfile, BusinessType, PropertyType, PropertyStatus, RiskLevel, PropertyLead, Report, AuditLog } from '../types';
import { INITIAL_PROPERTIES } from '../data/initialProperties';

/**
 * Validates or converts any string ID into a valid UUID format for PostgreSQL uuid columns.
 */
export function ensureValidUuid(id: string): string {
  // Regex to check if already a valid UUID v4 / v1-5
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(id)) {
    return id.toLowerCase();
  }

  // Deterministically create a UUID from a string (e.g. prop-talatona-001)
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  return `00000000-0000-4000-8000-${hex.padStart(12, '0')}`;
}

export interface SupabasePropertyRow {
  id: string;
  title: string;
  description: string;
  price: number;
  currency?: string;
  property_type?: string;
  status?: string;
  province?: string;
  municipality?: string;
  address?: string;
  bedrooms?: number;
  bathrooms?: number;
  is_featured?: boolean;
  owner_id?: string;
  created_at?: string;
  updated_at?: string;
  listing_type?: string;
  business_type?: string;
  neighborhood?: string;
  area?: number;
  area_m2?: number;
  parking_spots?: number;
  features?: string[];
  images?: string[];
  views_count?: number;
  risk_level?: string;
  moderation_notes?: string;
  owner_name?: string;
  owner_email?: string;
  owner_phone?: string;
  owner_whatsapp?: string;
}

/**
 * Maps frontend PropertyType to PostgreSQL allowed check constraint values:
 * ('apartamento', 'vivenda', 'casa', 'terreno', 'comercial', 'outro')
 */
export function toSupabasePropertyType(type?: string): string {
  switch (type) {
    case 'moradia':
      return 'vivenda';
    case 'escritorio':
      return 'comercial';
    case 'apartamento':
      return 'apartamento';
    case 'terreno':
      return 'terreno';
    case 'comercial':
      return 'comercial';
    case 'casa':
      return 'casa';
    case 'vivenda':
      return 'vivenda';
    default:
      return 'outro';
  }
}

/**
 * Maps Supabase database property_type back to the frontend PropertyType.
 */
export function fromSupabasePropertyType(type?: string): PropertyType {
  switch (type) {
    case 'vivenda':
    case 'casa':
      return 'moradia';
    case 'comercial':
      return 'comercial';
    case 'apartamento':
      return 'apartamento';
    case 'terreno':
      return 'terreno';
    default:
      return 'moradia';
  }
}

/**
 * Maps frontend PropertyStatus to PostgreSQL allowed check constraint values:
 * ('published', 'draft', 'rejected', 'archived', 'sold', 'rented')
 */
export function toSupabasePropertyStatus(status?: PropertyStatus | string): string {
  switch (status) {
    case 'published':
    case 'draft':
    case 'rejected':
    case 'archived':
    case 'sold':
    case 'rented':
      return status;
    case 'suspended':
      return 'archived';
    case 'in_review':
      return 'draft';
    default:
      return 'draft';
  }
}

/**
 * Maps Supabase database status back to the frontend PropertyStatus.
 */
export function fromSupabasePropertyStatus(
  status?: string,
  moderationNotes?: string,
  riskLevel?: string
): PropertyStatus {
  if (status === 'archived') {
    return 'suspended';
  }
  if (status === 'draft') {
    if (
      moderationNotes?.startsWith('[EM REVISÃO]') ||
      (riskLevel === 'high' && !moderationNotes?.startsWith('[RASCUNHO]'))
    ) {
      return 'in_review';
    }
    return 'draft';
  }
  if (
    status === 'published' ||
    status === 'rejected' ||
    status === 'sold' ||
    status === 'rented'
  ) {
    return status;
  }
  return 'published';
}

function cleanModerationNotes(notes?: string): string {
  if (!notes) return 'Verificado no Supabase';
  return notes.replace(/^\[(EM REVISÃO|RASCUNHO|SUSPENSO)\]\s*/i, '') || 'Verificado no Supabase';
}

/**
 * Transforms a Supabase snake_case row into an application Property object.
 */
export function mapSupabaseRowToProperty(row: SupabasePropertyRow): Property {
  // Check if an initial template matches for rich assets if missing
  const fallback = INITIAL_PROPERTIES.find((p) => ensureValidUuid(p.id) === row.id) || null;

  const propType = fromSupabasePropertyType(row.property_type);

  return {
    id: row.id,
    title: row.title || 'Imóvel em Angola',
    description: row.description || '',
    price: Number(row.price) || 0,
    currency: 'AOA',
    businessType: (row.business_type as BusinessType) || (row.listing_type as BusinessType) || (row.price > 10000000 ? 'venda' : 'arrendamento'),
    propertyType: propType,
    status: fromSupabasePropertyStatus(row.status, row.moderation_notes, row.risk_level),
    province: row.province || 'Luanda',
    municipality: row.municipality || 'Luanda',
    neighborhood: row.neighborhood || (row.address ? row.address.split(',')[0].trim() : 'Central'),
    addressReference: row.address || `${row.municipality || 'Luanda'}, Angola`,
    bedrooms: row.bedrooms ?? 3,
    bathrooms: row.bathrooms ?? 2,
    area: row.area ?? row.area_m2 ?? (fallback ? fallback.area : 180),
    parkingSpots: row.parking_spots ?? 2,
    features: Array.isArray(row.features) && row.features.length > 0 
      ? row.features 
      : (fallback ? fallback.features : ['Gerador Elétrico', 'Tanque de Água']),
    images: Array.isArray(row.images) && row.images.length > 0 
      ? row.images 
      : (fallback ? fallback.images : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80']),
    isFeatured: Boolean(row.is_featured),
    viewsCount: row.views_count ?? 12,
    riskLevel: (row.risk_level as RiskLevel) || 'low',
    moderationNotes: cleanModerationNotes(row.moderation_notes),
    ownerId: row.owner_id || 'supabase-system',
    ownerName: row.owner_name || 'Proprietário KumbuCasa',
    ownerEmail: row.owner_email || 'gomesmarceloantonio4@gmail.com',
    ownerPhone: row.owner_phone || '+244 952 164 306',
    ownerWhatsapp: row.owner_whatsapp || '+244 952 164 306',
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

/**
 * Transforms an application Property into a base Supabase row conforming to the user's table.
 */
export function mapPropertyToSupabaseRow(prop: Property): SupabasePropertyRow {
  const rowId = ensureValidUuid(prop.id);
  const ownerUuid = prop.ownerId ? ensureValidUuid(prop.ownerId) : undefined;

  const dbPropertyType = toSupabasePropertyType(prop.propertyType);
  const dbStatus = toSupabasePropertyStatus(prop.status);
  const baseNotes = cleanModerationNotes(prop.moderationNotes || 'Aprovado');
  const dbModerationNotes =
    prop.status === 'in_review'
      ? `[EM REVISÃO] ${baseNotes}`
      : prop.status === 'draft'
      ? `[RASCUNHO] ${baseNotes}`
      : prop.status === 'suspended'
      ? `[SUSPENSO] ${baseNotes}`
      : baseNotes;

  return {
    id: rowId,
    title: prop.title,
    description: prop.description,
    price: prop.price,
    currency: 'AOA',
    business_type: prop.businessType,
    listing_type: prop.businessType,
    property_type: dbPropertyType,
    status: dbStatus,
    province: prop.province,
    municipality: prop.municipality,
    neighborhood: prop.neighborhood || 'Central',
    address: prop.addressReference || `${prop.neighborhood || 'Luanda'}, ${prop.municipality}`,
    bedrooms: prop.bedrooms,
    bathrooms: prop.bathrooms,
    area: prop.area,
    area_m2: prop.area,
    parking_spots: prop.parkingSpots,
    features: prop.features,
    images: prop.images,
    is_featured: Boolean(prop.isFeatured),
    views_count: prop.viewsCount || 0,
    risk_level: prop.riskLevel || 'low',
    moderation_notes: dbModerationNotes,
    owner_name: prop.ownerName || 'Marcelo Gomes António',
    owner_email: prop.ownerEmail || 'gomesmarceloantonio4@gmail.com',
    owner_phone: prop.ownerPhone || '+244 952 164 306',
    owner_whatsapp: prop.ownerWhatsapp || '+244 952 164 306',
    ...(ownerUuid ? { owner_id: ownerUuid } : {}),
    created_at: prop.createdAt,
    updated_at: prop.updatedAt || new Date().toISOString(),
  };
}

/**
 * Fetches all published properties directly from Supabase.
 */
export async function getSupabasePublishedProperties(): Promise<Property[]> {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase getPublishedProperties warning:', error);
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    return (data as SupabasePropertyRow[]).map(mapSupabaseRowToProperty);
  } catch (err) {
    console.warn('Supabase fetch exception:', err);
    return [];
  }
}

/**
 * Fetches all properties (including in_review, draft, etc.) for admin use.
 */
export async function getAllSupabaseProperties(): Promise<Property[]> {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase getAllProperties warning:', error);
      return [];
    }

    if (!data) return [];
    return (data as SupabasePropertyRow[]).map(mapSupabaseRowToProperty);
  } catch (err) {
    console.warn('Supabase getAllProperties error:', err);
    return [];
  }
}

/**
 * Fetches properties owned by a specific user from Supabase.
 */
export async function getSupabaseUserProperties(userId: string): Promise<Property[]> {
  try {
    const ownerUuid = ensureValidUuid(userId);
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('owner_id', ownerUuid)
      .order('created_at', { ascending: false });

    if (error || !data) {
      return [];
    }

    return (data as SupabasePropertyRow[]).map(mapSupabaseRowToProperty);
  } catch (err) {
    console.warn('Supabase getUserProperties error:', err);
    return [];
  }
}

/**
 * Fetches a single property by ID from Supabase.
 */
export async function getSupabasePropertyById(id: string): Promise<Property | null> {
  try {
    const uuid = ensureValidUuid(id);
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('id', uuid)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return mapSupabaseRowToProperty(data as SupabasePropertyRow);
  } catch (err) {
    console.warn('Supabase getPropertyById error:', err);
    return null;
  }
}

/**
 * Inserts a property into Supabase.
 */
export async function insertSupabaseProperty(prop: Property): Promise<{ success: boolean; error?: string; rlsBlocked?: boolean }> {
  try {
    const row = mapPropertyToSupabaseRow(prop);
    const { error } = await supabase.from('properties').insert(row);

    if (error) {
      console.warn('Supabase insert error:', error);
      const isRls = error.code === '42501' || error.message.includes('row-level security');
      return { 
        success: false, 
        error: error.message,
        rlsBlocked: isRls
      };
    }

    return { success: true };
  } catch (err) {
    return { 
      success: false, 
      error: err instanceof Error ? err.message : String(err) 
    };
  }
}

/**
 * Updates a property in Supabase.
 */
export async function updateSupabaseProperty(id: string, updates: Partial<Property>): Promise<{ success: boolean; error?: string; rlsBlocked?: boolean }> {
  try {
    const uuid = ensureValidUuid(id);
    const patch: Partial<SupabasePropertyRow> = {
      updated_at: new Date().toISOString()
    };

    if (updates.title !== undefined) patch.title = updates.title;
    if (updates.description !== undefined) patch.description = updates.description;
    if (updates.price !== undefined) patch.price = updates.price;
    if (updates.businessType !== undefined) {
      patch.business_type = updates.businessType;
      patch.listing_type = updates.businessType;
    }
    if (updates.propertyType !== undefined) {
      patch.property_type = toSupabasePropertyType(updates.propertyType);
    }
    if (updates.status !== undefined) {
      patch.status = toSupabasePropertyStatus(updates.status);
      const cleanNote = updates.moderationNotes !== undefined ? cleanModerationNotes(updates.moderationNotes) : undefined;
      if (updates.status === 'in_review') {
        patch.moderation_notes = `[EM REVISÃO] ${cleanNote || 'Retido para revisão manual'}`;
      } else if (updates.status === 'draft') {
        patch.moderation_notes = `[RASCUNHO] ${cleanNote || 'Guardado como rascunho'}`;
      } else if (updates.status === 'suspended') {
        patch.moderation_notes = `[SUSPENSO] ${cleanNote || 'Anúncio suspenso'}`;
      } else if (cleanNote !== undefined) {
        patch.moderation_notes = cleanNote;
      } else if (updates.status === 'published') {
        patch.moderation_notes = 'Publicado e aprovado';
      }
    } else if (updates.moderationNotes !== undefined) {
      patch.moderation_notes = cleanModerationNotes(updates.moderationNotes);
    }
    if (updates.province !== undefined) patch.province = updates.province;
    if (updates.municipality !== undefined) patch.municipality = updates.municipality;
    if (updates.neighborhood !== undefined) patch.neighborhood = updates.neighborhood;
    if (updates.addressReference !== undefined) patch.address = updates.addressReference;
    if (updates.bedrooms !== undefined) patch.bedrooms = updates.bedrooms;
    if (updates.bathrooms !== undefined) patch.bathrooms = updates.bathrooms;
    if (updates.area !== undefined) {
      patch.area = updates.area;
      patch.area_m2 = updates.area;
    }
    if (updates.parkingSpots !== undefined) patch.parking_spots = updates.parkingSpots;
    if (updates.features !== undefined) patch.features = updates.features;
    if (updates.images !== undefined) patch.images = updates.images;
    if (updates.isFeatured !== undefined) patch.is_featured = updates.isFeatured;
    if (updates.viewsCount !== undefined) patch.views_count = updates.viewsCount;
    if (updates.riskLevel !== undefined) patch.risk_level = updates.riskLevel;
    if (updates.ownerName !== undefined) patch.owner_name = updates.ownerName;
    if (updates.ownerPhone !== undefined) patch.owner_phone = updates.ownerPhone;
    if (updates.ownerWhatsapp !== undefined) patch.owner_whatsapp = updates.ownerWhatsapp;

    const { error } = await supabase.from('properties').update(patch).eq('id', uuid);

    if (error) {
      const isRls = error.code === '42501' || error.message.includes('row-level security');
      return { success: false, error: error.message, rlsBlocked: isRls };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Deletes a property in Supabase.
 */
export async function deleteSupabaseProperty(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const uuid = ensureValidUuid(id);
    const { error } = await supabase.from('properties').delete().eq('id', uuid);
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Favorites in Supabase
 */
export async function getSupabaseFavorites(userId: string): Promise<string[]> {
  try {
    const userUuid = ensureValidUuid(userId);
    const { data, error } = await supabase
      .from('favorites')
      .select('property_id')
      .eq('user_id', userUuid);

    if (error || !data) {
      return [];
    }

    return data.map((d: { property_id: string }) => d.property_id);
  } catch {
    return [];
  }
}

export async function getSupabaseUserFavorites(userId: string): Promise<Favorite[]> {
  try {
    const favPropIds = await getSupabaseFavorites(userId);
    const localKey = `kumbucasa_favs_${userId}`;
    const localFavs: Favorite[] = typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem(localKey) || '[]')
      : [];

    if (favPropIds.length === 0) {
      return localFavs;
    }

    const { data: propsData } = await supabase
      .from('properties')
      .select('*')
      .in('id', favPropIds);

    if (!propsData || propsData.length === 0) {
      return localFavs;
    }

    return (propsData as SupabasePropertyRow[]).map((row) => ({
      id: `${userId}_${row.id}`,
      userId,
      propertyId: row.id,
      propertyTitle: row.title || 'Imóvel em Angola',
      propertyPrice: Number(row.price) || 0,
      propertyImage: Array.isArray(row.images) && row.images.length > 0 ? row.images[0] : '',
      propertyLocation: `${row.neighborhood || 'Central'}, ${row.municipality || 'Luanda'}`,
      createdAt: row.created_at || new Date().toISOString()
    }));
  } catch {
    return [];
  }
}

export async function toggleSupabaseFavorite(userId: string, propertyOrId: Property | string): Promise<boolean> {
  const propObj: Property | null = typeof propertyOrId === 'string' ? null : propertyOrId;
  const rawPropId = typeof propertyOrId === 'string' ? propertyOrId : propertyOrId.id;
  const localKey = `kumbucasa_favs_${userId}`;
  const getLocal = (): Favorite[] => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(localKey) || '[]');
    } catch {
      return [];
    }
  };
  const saveLocal = (list: Favorite[]) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(localKey, JSON.stringify(list));
    }
  };

  try {
    const userUuid = ensureValidUuid(userId);
    const propUuid = ensureValidUuid(rawPropId);

    // Check if exists in Supabase
    const { data } = await supabase
      .from('favorites')
      .select('property_id')
      .eq('user_id', userUuid)
      .eq('property_id', propUuid)
      .maybeSingle();

    if (data) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', userUuid)
        .eq('property_id', propUuid);
      saveLocal(getLocal().filter((f) => f.propertyId !== rawPropId && f.propertyId !== propUuid));
      return false; // removed
    } else {
      const { error: insertErr } = await supabase.from('favorites').insert({
        user_id: userUuid,
        property_id: propUuid,
        created_at: new Date().toISOString()
      });

      const currentLocal = getLocal();
      const existsLocally = currentLocal.some((f) => f.propertyId === rawPropId || f.propertyId === propUuid);

      const buildLocalFav = (): Favorite => ({
        id: `${userId}_${rawPropId}`,
        userId,
        propertyId: rawPropId,
        propertyTitle: propObj?.title || 'Imóvel Favorito',
        propertyPrice: propObj?.price || 0,
        propertyImage: propObj?.images?.[0] || '',
        propertyLocation: propObj ? `${propObj.neighborhood}, ${propObj.municipality}` : 'Luanda, Angola',
        createdAt: new Date().toISOString()
      });

      if (insertErr) {
        if (existsLocally) {
          saveLocal(currentLocal.filter((f) => f.propertyId !== rawPropId && f.propertyId !== propUuid));
          return false;
        } else {
          saveLocal([...currentLocal, buildLocalFav()]);
          return true;
        }
      }

      if (!existsLocally) {
        saveLocal([...currentLocal, buildLocalFav()]);
      }
      return true; // added
    }
  } catch (err) {
    console.warn('Supabase toggle favorite error:', err);
    return false;
  }
}

/**
 * Seed initial properties to Supabase if table is empty
 */
export async function seedSupabaseWithInitialProperties(): Promise<{ count: number; error?: string; rlsBlocked?: boolean }> {
  try {
    const rows = INITIAL_PROPERTIES.map(mapPropertyToSupabaseRow);
    const { data, error } = await supabase.from('properties').upsert(rows, { onConflict: 'id' }).select('id');

    if (error) {
      const isRls = error.code === '42501' || error.message.includes('row-level security');
      return { count: 0, error: error.message, rlsBlocked: isRls };
    }

    return { count: data?.length || rows.length };
  } catch (err) {
    return { count: 0, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Full Health Check for Supabase
 */
export interface SupabaseHealth {
  connected: boolean;
  url: string;
  latencyMs: number;
  propertiesCount: number;
  tables: {
    properties: boolean;
    profiles: boolean;
    favorites: boolean;
    reports: boolean;
    leads: boolean;
    audit_logs: boolean;
  };
  rlsWritable: boolean;
  message: string;
}

export async function checkSupabaseHealth(): Promise<SupabaseHealth> {
  const start = performance.now();
  const tables = {
    properties: false,
    profiles: false,
    favorites: false,
    reports: false,
    leads: false,
    audit_logs: false
  };

  let propertiesCount = 0;
  let rlsWritable = false;
  let isConnected = false;

  try {
    // Check properties
    const { data: propData, error: propErr, count } = await supabase
      .from('properties')
      .select('id', { count: 'exact' });

    if (!propErr) {
      tables.properties = true;
      isConnected = true;
      propertiesCount = count || propData?.length || 0;
    }

    // Check profiles
    const { error: profErr } = await supabase.from('profiles').select('id').limit(1);
    if (!profErr) tables.profiles = true;

    // Check favorites
    const { error: favErr } = await supabase.from('favorites').select('property_id').limit(1);
    if (!favErr) tables.favorites = true;

    // Check reports
    const { error: repErr } = await supabase.from('reports').select('id').limit(1);
    if (!repErr) tables.reports = true;

    // Check leads
    const { error: leadErr } = await supabase.from('leads').select('id').limit(1);
    if (!leadErr) tables.leads = true;

    // Check audit_logs
    const { error: auditErr } = await supabase.from('audit_logs').select('id').limit(1);
    if (!auditErr) tables.audit_logs = true;

    // Check RLS write capability by probing with dry-run / rollback or check error
    const testProbeId = '00000000-0000-0000-0000-000000000000';
    const { error: probeErr } = await supabase
      .from('properties')
      .delete()
      .eq('id', testProbeId);

    // If no 42501 error on delete/write attempt, RLS allows operations
    if (!probeErr || probeErr.code !== '42501') {
      rlsWritable = true;
    }

    const latencyMs = Math.round(performance.now() - start);

    return {
      connected: isConnected,
      url: SUPABASE_URL,
      latencyMs,
      propertiesCount,
      tables,
      rlsWritable,
      message: isConnected 
        ? `Conectado com sucesso ao Supabase (${latencyMs}ms).`
        : 'Não foi possível estabelecer ligação ao Supabase.'
    };
  } catch (err) {
    return {
      connected: false,
      url: SUPABASE_URL,
      latencyMs: Math.round(performance.now() - start),
      propertiesCount: 0,
      tables,
      rlsWritable: false,
      message: err instanceof Error ? err.message : String(err)
    };
  }
}

/**
 * Fetches all published properties from Supabase directly
 */
export async function fetchSupabasePropertiesWithFallback(): Promise<Property[]> {
  try {
    const list = await getSupabasePublishedProperties();
    return list || [];
  } catch (err) {
    console.warn('fetchSupabaseProperties error:', err);
    return [];
  }
}

// Alias for convenience
export const fetchSupabaseProperties = fetchSupabasePropertiesWithFallback;

/**
 * Inserts a lead / visit request into Supabase
 */
export async function insertSupabaseLead(lead: PropertyLead): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('leads').insert({
      property_id: lead.propertyId,
      property_title: lead.propertyTitle,
      owner_id: lead.ownerId,
      sender_name: lead.senderName,
      sender_phone: lead.senderPhone,
      sender_email: lead.senderEmail,
      preferred_date: lead.preferredDate || null,
      preferred_time: lead.preferredTime || null,
      message: lead.message,
      status: lead.status || 'pending',
      created_at: lead.createdAt || new Date().toISOString()
    });

    if (error) {
      console.warn('Supabase lead insert warning:', error);
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Fetches leads for an owner or all leads
 */
export async function getSupabaseLeads(ownerId?: string): Promise<PropertyLead[]> {
  try {
    let query = supabase.from('leads').select('*').order('created_at', { ascending: false });
    if (ownerId) {
      query = query.eq('owner_id', ownerId);
    }
    const { data, error } = await query;
    if (error || !data) return [];
    return data.map((d: any) => ({
      id: d.id,
      propertyId: d.property_id,
      propertyTitle: d.property_title || '',
      ownerId: d.owner_id || '',
      senderName: d.sender_name || '',
      senderPhone: d.sender_phone || '',
      senderEmail: d.sender_email || '',
      preferredDate: d.preferred_date || undefined,
      preferredTime: d.preferred_time || undefined,
      message: d.message || '',
      status: d.status || 'pending',
      createdAt: d.created_at || new Date().toISOString()
    }));
  } catch {
    return [];
  }
}

/**
 * Inserts a scam/anti-fraud report into Supabase
 */
export async function insertSupabaseReport(report: Report): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('reports').insert({
      reporter_id: report.reporterId,
      reporter_email: report.reporterEmail,
      property_id: report.propertyId,
      property_title: report.propertyTitle,
      reason: report.reason,
      description: report.description,
      status: report.status || 'pending',
      admin_notes: report.adminNotes || null,
      created_at: report.createdAt || new Date().toISOString()
    });

    if (error) {
      console.warn('Supabase report insert warning:', error);
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Fetches all reports from Supabase
 */
export async function getSupabaseReports(): Promise<Report[]> {
  try {
    const { data, error } = await supabase.from('reports').select('*').order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map((d: any) => ({
      id: d.id,
      reporterId: d.reporter_id || '',
      reporterEmail: d.reporter_email || '',
      propertyId: d.property_id || '',
      propertyTitle: d.property_title || '',
      reason: d.reason || 'outro',
      description: d.description || '',
      status: d.status || 'pending',
      adminNotes: d.admin_notes || undefined,
      createdAt: d.created_at || new Date().toISOString()
    }));
  } catch {
    return [];
  }
}

export async function updateSupabaseLeadStatus(leadId: string, status: PropertyLead['status']): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('leads').update({ status }).eq('id', leadId);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function updateSupabaseReportStatus(reportId: string, status: Report['status'], adminNotes: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('reports').update({ status, admin_notes: adminNotes }).eq('id', reportId);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Inserts an audit log into Supabase
 */
export async function insertSupabaseAuditLog(log: AuditLog): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('audit_logs').insert({
      action: log.action,
      performed_by: log.performedBy,
      performed_by_email: log.performedByEmail,
      target_id: log.targetId,
      details: log.details,
      created_at: log.createdAt || new Date().toISOString()
    });

    if (error) {
      console.warn('Supabase audit log insert warning:', error);
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Fetches audit logs from Supabase
 */
export async function getSupabaseAuditLogs(): Promise<AuditLog[]> {
  try {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error || !data) return [];
    return data.map((d: any) => ({
      id: d.id,
      action: d.action || '',
      performedBy: d.performed_by || '',
      performedByEmail: d.performed_by_email || '',
      targetId: d.target_id || '',
      details: d.details || '',
      createdAt: d.created_at || new Date().toISOString()
    }));
  } catch {
    return [];
  }
}

