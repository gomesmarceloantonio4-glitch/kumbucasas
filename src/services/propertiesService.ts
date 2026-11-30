import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Property, Favorite, Report, AuditLog, ModerationResult, RiskLevel, PropertyStatus, UserProfile, UserRole, PropertyLead } from '../types';
import { sanitizePropertyImagesForFirestore } from '../utils/imageCompression';
import {
  getSupabasePublishedProperties,
  getAllSupabaseProperties,
  getSupabasePropertyById,
  getSupabaseUserProperties,
  insertSupabaseProperty,
  updateSupabaseProperty,
  deleteSupabaseProperty,
  getSupabaseUserFavorites,
  toggleSupabaseFavorite,
  insertSupabaseLead,
  getSupabaseLeads,
  updateSupabaseLeadStatus,
  insertSupabaseReport,
  getSupabaseReports,
  updateSupabaseReportStatus,
  insertSupabaseAuditLog,
  getSupabaseAuditLogs,
  ensureValidUuid,
} from './supabaseService';
import { supabase } from './supabase';

const PROPERTIES_COLL = 'properties';
const FAVORITES_COLL = 'favorites';
const REPORTS_COLL = 'reports';
const AUDIT_LOGS_COLL = 'auditLogs';
const LEADS_COLL = 'leads';

// Seed initial properties (disabled in production - database is kept clean)
export async function seedPropertiesIfEmpty(): Promise<Property[]> {
  return [];
}

// Get all published properties for public browsing (Supabase first, fallback to Firestore)
export async function getPublishedProperties(): Promise<Property[]> {
  try {
    const supabaseProps = await getSupabasePublishedProperties();
    if (supabaseProps !== null && Array.isArray(supabaseProps)) {
      return supabaseProps;
    }

    const q = query(
      collection(db, PROPERTIES_COLL),
      where('status', '==', 'published')
    );
    const snapshot = await getDocs(q);
    const properties: Property[] = [];
    snapshot.forEach((d) => {
      properties.push(d.data() as Property);
    });

    return properties;
  } catch (error) {
    console.warn('Error fetching published properties:', error);
    return [];
  }
}

// Get all properties regardless of status (for admin moderation panel)
export async function getAllProperties(): Promise<Property[]> {
  try {
    return await getAllSupabaseProperties();
  } catch (error) {
    console.warn('Error fetching all properties:', error);
    return [];
  }
}

// Get property by ID (Supabase first, then Firestore)
export async function getPropertyById(id: string): Promise<Property | null> {
  try {
    const supabaseProp = await getSupabasePropertyById(id);
    if (supabaseProp) return supabaseProp;

    const docRef = doc(db, PROPERTIES_COLL, id);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as Property;
    }
    return null;
  } catch (error) {
    console.warn('getPropertyById notice:', error);
    return null;
  }
}

// Get properties owned by a specific user (Supabase first, optional Firestore fallback)
export async function getUserProperties(userId: string): Promise<Property[]> {
  try {
    const sbProps = await getSupabaseUserProperties(userId);
    if (sbProps.length > 0) {
      return sbProps;
    }

    // Optional Firestore check if Firebase user matches
    if (auth?.currentUser && auth.currentUser.uid === userId) {
      const q = query(
        collection(db, PROPERTIES_COLL),
        where('ownerId', '==', userId)
      );
      const snapshot = await getDocs(q);
      const properties: Property[] = [];
      snapshot.forEach((d) => {
        properties.push(d.data() as Property);
      });
      return properties;
    }

    return sbProps;
  } catch (error) {
    console.warn('getUserProperties notice:', error);
    return [];
  }
}

// Automated Moderation and Risk Assessment
export function evaluateModerationRules(data: Partial<Property>): ModerationResult {
  const flags: string[] = [];
  let score = 0; // 0 (safest) to 100 (high risk)

  // 1. Mandatory title and description length
  if (!data.title || data.title.trim().length < 10) {
    flags.push('Título demasiado curto ou genérico');
    score += 35;
  }
  if (!data.description || data.description.trim().length < 40) {
    flags.push('Descrição insuficiente para compradores');
    score += 30;
  }

  // 2. Realistic price bounds in Angola Kwanzas
  const price = data.price || 0;
  if (price <= 0) {
    flags.push('Preço nulo ou inválido');
    score += 50;
  } else if (data.businessType === 'venda' && price < 1500000) {
    flags.push('Preço de venda anormalmente reduzido para o mercado nacional');
    score += 45;
  } else if (data.businessType === 'arrendamento' && price < 25000) {
    flags.push('Preço de arrendamento mensal invulgarmente baixo');
    score += 40;
  }

  // 3. Contact leak / suspicious external redirect links in description
  const text = (data.description || '') + ' ' + (data.title || '');
  if (/t\.me|telegram|bit\.ly|tinyurl|wa\.me/i.test(text)) {
    flags.push('Links encurtados ou redirecionamentos externos na descrição');
    score += 30;
  }

  // 4. Repeated spam patterns
  if (/(dinheiro fácil|lucro garantido|urgente dinheiro adiantado|caução antes de ver|deposite)/i.test(text)) {
    flags.push('Padrão associado a burlas de adiantamento ou pagamentos prévios');
    score += 60;
  }

  // 5. Images presence
  if (!data.images || data.images.length === 0) {
    flags.push('Anúncio sem fotografias');
    score += 30;
  }

  let riskLevel: RiskLevel = 'low';
  let status: PropertyStatus = 'published';
  let recommendation = 'Aprovado para publicação automática.';

  if (score >= 60) {
    riskLevel = 'high';
    status = 'in_review';
    recommendation = 'Risco elevado detectado. Requer revisão manual por um moderador antes da visibilidade pública.';
  } else if (score >= 30) {
    riskLevel = 'moderate';
    status = 'published';
    recommendation = 'Risco moderado. Publicado com alertas de monitorização.';
  }

  return {
    riskLevel,
    status,
    flags,
    score,
    recommendation
  };
}

// Publish property (Supabase primary + safe optional Firestore mirror)
export async function publishProperty(
  propertyData: Omit<Property, 'id' | 'createdAt' | 'updatedAt' | 'riskLevel' | 'status' | 'viewsCount'> & { id?: string; status?: PropertyStatus }
): Promise<{ property: Property; moderation: ModerationResult }> {
  const rawId = propertyData.id || `prop-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const propertyId = ensureValidUuid(rawId);
  const now = new Date().toISOString();

  // Defensive: sanitize and optimize images
  const safeImages = await sanitizePropertyImagesForFirestore(propertyData.images || []);

  const moderation = evaluateModerationRules({
    ...propertyData,
    images: safeImages
  });

  const fullProperty: Property = {
    ...propertyData,
    id: propertyId,
    images: safeImages,
    riskLevel: moderation.riskLevel,
    status: propertyData.status === 'draft' ? 'draft' : moderation.status,
    viewsCount: 0,
    currency: 'AOA',
    moderationNotes: moderation.flags.length > 0 ? moderation.flags.join('; ') : 'Auto-aprovado pelo sistema',
    createdAt: now,
    updatedAt: now
  };

  // 1. Primary Persistence: Supabase
  const sbResult = await insertSupabaseProperty(fullProperty);
  if (!sbResult.success) {
    throw new Error(sbResult.error || 'Não foi possível guardar o imóvel no Supabase.');
  }

  // 2. Best-effort secondary mirror to Firestore (never blocks Supabase success)
  if (auth?.currentUser && auth.currentUser.uid === fullProperty.ownerId) {
    try {
      await setDoc(doc(db, PROPERTIES_COLL, propertyId), fullProperty);
    } catch (fsErr) {
      console.warn('Firestore mirror sync skipped:', fsErr);
    }
  }

  // 3. Record audit log
  await recordAuditLog({
    action: fullProperty.status === 'published' ? 'PROPERTY_AUTO_PUBLISHED' : 'PROPERTY_FLAGGED_REVIEW',
    performedBy: fullProperty.ownerId,
    performedByEmail: fullProperty.ownerEmail,
    targetId: propertyId,
    details: `Imóvel "${fullProperty.title}" processado. Risco: ${moderation.riskLevel}. Score: ${moderation.score}. Flags: ${moderation.flags.join(', ') || 'Nenhuma'}`
  });

  return { property: fullProperty, moderation };
}

// Update property status (admin or owner)
export async function updatePropertyStatus(
  propertyId: string,
  newStatus: PropertyStatus,
  performedByUserId: string,
  performedByUserEmail: string,
  reason?: string
): Promise<void> {
  const sbResult = await updateSupabaseProperty(propertyId, {
    status: newStatus,
    ...(reason ? { moderationNotes: reason } : {})
  });
  if (!sbResult.success) {
    throw new Error(sbResult.error || 'Erro ao actualizar estado do imóvel no Supabase.');
  }

  if (auth?.currentUser) {
    try {
      const docRef = doc(db, PROPERTIES_COLL, propertyId);
      await updateDoc(docRef, {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
    } catch (fsErr) {
      console.warn('Firestore status sync skipped:', fsErr);
    }
  }

  await recordAuditLog({
    action: `PROPERTY_STATUS_${newStatus.toUpperCase()}`,
    performedBy: performedByUserId,
    performedByEmail: performedByUserEmail,
    targetId: propertyId,
    details: `Estado alterado para ${newStatus}. Motivo: ${reason || 'Ação directa do utilizador/administrador'}`
  });
}

// Toggle Featured property (admin only)
export async function togglePropertyFeatured(
  propertyId: string,
  isFeatured: boolean,
  adminId: string,
  adminEmail: string
): Promise<void> {
  const sbResult = await updateSupabaseProperty(propertyId, { isFeatured });
  if (!sbResult.success) {
    throw new Error(sbResult.error || 'Erro ao actualizar destaque no Supabase.');
  }

  if (auth?.currentUser) {
    try {
      const docRef = doc(db, PROPERTIES_COLL, propertyId);
      await updateDoc(docRef, {
        isFeatured,
        updatedAt: new Date().toISOString()
      });
    } catch (fsErr) {
      console.warn('Firestore featured sync skipped:', fsErr);
    }
  }

  await recordAuditLog({
    action: isFeatured ? 'PROPERTY_FEATURED' : 'PROPERTY_UNFEATURED',
    performedBy: adminId,
    performedByEmail: adminEmail,
    targetId: propertyId,
    details: `Destaque do imóvel ${propertyId} alterado para ${isFeatured}`
  });
}

// Delete or archive property
export async function deleteProperty(propertyId: string, userId: string): Promise<void> {
  const sbResult = await deleteSupabaseProperty(propertyId);
  if (!sbResult.success) {
    throw new Error(sbResult.error || 'Erro ao eliminar imóvel no Supabase.');
  }

  if (auth?.currentUser) {
    try {
      const docRef = doc(db, PROPERTIES_COLL, propertyId);
      await deleteDoc(docRef);
    } catch (fsErr) {
      console.warn('Firestore delete sync skipped:', fsErr);
    }
  }

  await recordAuditLog({
    action: 'PROPERTY_DELETED',
    performedBy: userId,
    performedByEmail: '',
    targetId: propertyId,
    details: `Imóvel removido definitivamente da base de dados`
  });
}

// Favorites Operations (Supabase primary with localStorage fallback)
export async function getUserFavorites(userId: string): Promise<Favorite[]> {
  try {
    return await getSupabaseUserFavorites(userId);
  } catch (error) {
    console.warn('Error reading favorites:', error);
    return [];
  }
}

export async function toggleFavorite(
  userId: string,
  property: Property
): Promise<boolean> {
  const added = await toggleSupabaseFavorite(userId, property);

  if (auth?.currentUser && auth.currentUser.uid === userId) {
    const favoriteId = `${userId}_${property.id}`;
    const favDoc = doc(db, FAVORITES_COLL, favoriteId);
    try {
      if (!added) {
        await deleteDoc(favDoc);
      } else {
        await setDoc(favDoc, {
          id: favoriteId,
          userId,
          propertyId: property.id,
          propertyTitle: property.title,
          propertyPrice: property.price,
          propertyImage: property.images[0] || '',
          propertyLocation: `${property.neighborhood}, ${property.municipality}`,
          createdAt: new Date().toISOString()
        });
      }
    } catch (fsErr) {
      console.warn('Firestore favorite sync skipped:', fsErr);
    }
  }

  return added;
}

// Reports
export async function submitReport(reportData: Omit<Report, 'id' | 'createdAt' | 'status'>): Promise<Report> {
  const reportId = `rep-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const now = new Date().toISOString();

  const report: Report = {
    ...reportData,
    id: reportId,
    status: 'pending',
    createdAt: now
  };

  const sbRes = await insertSupabaseReport(report);
  if (!sbRes.success) {
    throw new Error(sbRes.error || 'Erro ao submeter denúncia.');
  }

  if (auth?.currentUser && auth.currentUser.uid === report.reporterId) {
    try {
      await setDoc(doc(db, REPORTS_COLL, reportId), report);
    } catch (fsErr) {
      console.warn('Firestore report sync skipped:', fsErr);
    }
  }

  await recordAuditLog({
    action: 'REPORT_SUBMITTED',
    performedBy: report.reporterId,
    performedByEmail: report.reporterEmail,
    targetId: report.propertyId,
    details: `Denúncia submetida para "${report.propertyTitle}". Motivo: ${report.reason}.`
  });

  return report;
}

export async function getAllReports(): Promise<Report[]> {
  try {
    return await getSupabaseReports();
  } catch (error) {
    console.warn('Reports read notice:', error);
    return [];
  }
}

export async function updateReportStatus(
  reportId: string,
  status: Report['status'],
  adminNotes: string,
  adminId: string,
  adminEmail: string
): Promise<void> {
  const sbRes = await updateSupabaseReportStatus(reportId, status, adminNotes);
  if (!sbRes.success) {
    throw new Error(sbRes.error || 'Erro ao actualizar estado da denúncia.');
  }

  if (auth?.currentUser) {
    try {
      await updateDoc(doc(db, REPORTS_COLL, reportId), { status, adminNotes });
    } catch (fsErr) {
      console.warn('Firestore report update sync skipped:', fsErr);
    }
  }

  await recordAuditLog({
    action: `REPORT_STATUS_${status.toUpperCase()}`,
    performedBy: adminId,
    performedByEmail: adminEmail,
    targetId: reportId,
    details: `Estado da denúncia alterado para ${status}. Notas: ${adminNotes}`
  });
}

// User Profiles (Supabase with LocalStorage cache fallback)
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const uuid = ensureValidUuid(userId);
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, phone, whatsapp, agency_name, bio, avatar_url, created_at, updated_at')
      .eq('id', uuid)
      .maybeSingle();

    const localCacheStr = typeof window !== 'undefined' ? localStorage.getItem(`kumbucasa_profile_${userId}`) : null;
    const localCache = localCacheStr ? JSON.parse(localCacheStr) : {};

    if (data) {
      return {
        uid: userId,
        email: data.email || localCache.email || (userId.startsWith('admin') ? 'gomesmarceloantonio4@gmail.com' : ''),
        displayName: data.full_name || localCache.displayName || 'Utilizador KumbuCasa',
        role: (data.role as UserRole) || localCache.role || 'buyer',
        phoneNumber: data.phone || localCache.phoneNumber || '+244 952 164 306',
        whatsappNumber: data.whatsapp || localCache.whatsappNumber || data.phone || '+244 952 164 306',
        agencyName: data.agency_name || localCache.agencyName,
        bio: data.bio || localCache.bio,
        photoURL: data.avatar_url || localCache.photoURL,
        createdAt: data.created_at || new Date().toISOString(),
        updatedAt: data.updated_at
      };
    }

    if (localCache && localCache.uid) {
      return localCache as UserProfile;
    }
    return null;
  } catch (error) {
    console.warn('Profile read note:', error);
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem(`kumbucasa_profile_${userId}`);
      if (cached) return JSON.parse(cached);
    }
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`kumbucasa_profile_${profile.uid}`, JSON.stringify(profile));
    }
    const uuid = ensureValidUuid(profile.uid);
    await supabase.from('profiles').upsert({
      id: uuid,
      full_name: profile.displayName,
      email: profile.email || null,
      role: profile.role,
      phone: profile.phoneNumber || profile.whatsappNumber || null,
      whatsapp: profile.whatsappNumber || profile.phoneNumber || null,
      agency_name: profile.agencyName || null,
      bio: profile.bio || null,
      avatar_url: profile.photoURL || null,
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' });
  } catch (error) {
    console.warn('Profile save note:', error);
  }
}

// Audit Logs
export async function recordAuditLog(log: Omit<AuditLog, 'id' | 'createdAt'>): Promise<void> {
  try {
    const id = `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const fullLog: AuditLog = {
      ...log,
      id,
      createdAt: new Date().toISOString()
    };

    await insertSupabaseAuditLog(fullLog);

    if (auth?.currentUser) {
      try {
        await setDoc(doc(db, AUDIT_LOGS_COLL, id), fullLog);
      } catch (fsErr) {
        console.warn('Firestore audit log sync skipped:', fsErr);
      }
    }
  } catch (error) {
    console.warn('Audit log write note:', error);
  }
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  try {
    return await getSupabaseAuditLogs();
  } catch (error) {
    console.warn('Audit logs read notice:', error);
    return [];
  }
}

// Update existing property (Owner or Admin)
export async function updateProperty(
  propertyId: string,
  updatedData: Partial<Property>,
  performedByUserId: string,
  performedByUserEmail: string
): Promise<{ property: Property; moderation: ModerationResult }> {
  const existing = await getPropertyById(propertyId);
  if (!existing) {
    throw new Error('Imóvel não encontrado para actualização');
  }

  const safeUpdatedData = { ...updatedData };
  if (safeUpdatedData.images && safeUpdatedData.images.length > 0) {
    safeUpdatedData.images = await sanitizePropertyImagesForFirestore(safeUpdatedData.images);
  }

  const merged = { ...existing, ...safeUpdatedData };
  const moderation = evaluateModerationRules(merged);

  const finalProperty: Property = {
    ...merged,
    riskLevel: moderation.riskLevel,
    status: updatedData.status === 'draft' ? 'draft' : moderation.status,
    moderationNotes: moderation.flags.length > 0 ? moderation.flags.join('; ') : 'Actualizado e verificado pelo sistema',
    updatedAt: new Date().toISOString()
  };

  const sbResult = await updateSupabaseProperty(propertyId, {
    ...safeUpdatedData,
    riskLevel: finalProperty.riskLevel,
    status: finalProperty.status,
    moderationNotes: finalProperty.moderationNotes
  });

  if (!sbResult.success) {
    throw new Error(sbResult.error || 'Erro ao actualizar imóvel no Supabase.');
  }

  if (auth?.currentUser && auth.currentUser.uid === finalProperty.ownerId) {
    try {
      await updateDoc(doc(db, PROPERTIES_COLL, propertyId), finalProperty as any);
    } catch (fsErr) {
      console.warn('Firestore updateProperty sync skipped:', fsErr);
    }
  }

  await recordAuditLog({
    action: 'PROPERTY_EDITED',
    performedBy: performedByUserId,
    performedByEmail: performedByUserEmail,
    targetId: propertyId,
    details: `Imóvel "${finalProperty.title}" actualizado. Novo estado: ${finalProperty.status}. Risco: ${moderation.riskLevel}`
  });

  return { property: finalProperty, moderation };
}

// Leads & Inquiries
export async function submitPropertyLead(leadData: Omit<PropertyLead, 'id' | 'createdAt' | 'status'>): Promise<PropertyLead> {
  const leadId = `lead-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const now = new Date().toISOString();

  const fullLead: PropertyLead = {
    ...leadData,
    id: leadId,
    status: 'pending',
    createdAt: now
  };

  const sbRes = await insertSupabaseLead(fullLead);
  if (!sbRes.success) {
    throw new Error(sbRes.error || 'Erro ao enviar pedido de visita.');
  }

  if (auth?.currentUser) {
    try {
      await setDoc(doc(db, LEADS_COLL, leadId), fullLead);
    } catch (fsErr) {
      console.warn('Firestore lead sync skipped:', fsErr);
    }
  }

  await recordAuditLog({
    action: 'LEAD_SUBMITTED',
    performedBy: fullLead.senderEmail,
    performedByEmail: fullLead.senderEmail,
    targetId: fullLead.propertyId,
    details: `Pedido de visita / contacto de ${fullLead.senderName} (${fullLead.senderPhone}) para o imóvel "${fullLead.propertyTitle}"`
  });

  return fullLead;
}

export async function getUserLeads(ownerId: string): Promise<PropertyLead[]> {
  try {
    const ownerUuid = ensureValidUuid(ownerId);
    const [byRaw, byUuid] = await Promise.all([
      getSupabaseLeads(ownerId),
      ownerUuid !== ownerId ? getSupabaseLeads(ownerUuid) : Promise.resolve([])
    ]);
    const combined = [...byRaw, ...byUuid];
    const unique = Array.from(new Map(combined.map((item) => [item.id, item])).values());
    return unique.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.warn('Leads fetch notice:', error);
    return [];
  }
}

export async function updateLeadStatus(leadId: string, status: PropertyLead['status']): Promise<void> {
  const sbRes = await updateSupabaseLeadStatus(leadId, status);
  if (!sbRes.success) {
    throw new Error(sbRes.error || 'Erro ao actualizar estado do pedido.');
  }

  if (auth?.currentUser) {
    try {
      await updateDoc(doc(db, LEADS_COLL, leadId), { status });
    } catch (fsErr) {
      console.warn('Firestore lead update sync skipped:', fsErr);
    }
  }
}
