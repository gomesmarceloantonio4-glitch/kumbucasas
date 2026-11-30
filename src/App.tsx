import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Property, PropertyFilterState, Favorite, Report, ModerationResult } from './types';
import { 
  getPublishedProperties, 
  getUserFavorites, 
  toggleFavorite, 
  getUserProperties,
  seedPropertiesIfEmpty
} from './services/propertiesService';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { HeroSection } from './components/home/HeroSection';
import { CategorySlider } from './components/home/CategorySlider';
import { PopularLocations } from './components/home/PopularLocations';
import { HowItWorks } from './components/home/HowItWorks';
import { OwnerBanner } from './components/home/OwnerBanner';
import { FAQSection } from './components/home/FAQSection';
import { PropertyCard } from './components/properties/PropertyCard';
import { PropertyFilters } from './components/properties/PropertyFilters';
import { PropertyList } from './components/properties/PropertyList';
import { PropertyDetailsModal } from './components/properties/PropertyDetailsModal';
import { PublishPropertyModal } from './components/properties/PublishPropertyModal';
import { ReportModal } from './components/properties/ReportModal';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AuthModal } from './components/auth/AuthModal';
import { LoginPage } from './components/auth/LoginPage';
import { CheckCircle2, AlertCircle, Sparkles, Building2, PlusCircle } from 'lucide-react';

function MainApp() {
  const { user, profile, isAdmin } = useAuth();

  // Navigation & View state
  const [currentView, setCurrentView] = useState<'home' | 'search' | 'dashboard' | 'admin' | 'login'>('home');
  const [dashboardTab, setDashboardTab] = useState<string>('properties');

  // Properties & Filters state
  const [properties, setProperties] = useState<Property[]>([]);
  const [userProperties, setUserProperties] = useState<Property[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<PropertyFilterState>({
    businessType: 'all',
    province: 'Luanda',
    sortBy: 'recent'
  });

  // Modals state
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportingProperty, setReportingProperty] = useState<Property | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Notification Toast state
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Initial Data Load
  const loadData = async () => {
    setLoading(true);
    try {
      const all = await getPublishedProperties();
      setProperties(all);

      if (user) {
        const [myProps, myFavs] = await Promise.all([
          getUserProperties(user.uid),
          getUserFavorites(user.uid)
        ]);
        setUserProperties(myProps);
        setFavorites(myFavs);
      }
    } catch (e) {
      console.warn('Data load notice:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    if (currentView === 'admin' && !isAdmin) {
      setCurrentView('home');
    }
  }, [currentView, isAdmin]);

  // Handle Favorites Toggle
  const handleToggleFavorite = async (property: Property) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    try {
      const added = await toggleFavorite(user.uid, property);
      if (added) {
        setFavorites((prev) => [
          ...prev,
          {
            id: `${user.uid}_${property.id}`,
            userId: user.uid,
            propertyId: property.id,
            propertyTitle: property.title,
            propertyPrice: property.price,
            propertyImage: property.images[0] || '',
            propertyLocation: `${property.neighborhood}, ${property.municipality}`,
            createdAt: new Date().toISOString()
          }
        ]);
        showToast('Imóvel adicionado aos seus favoritos!', 'success');
      } else {
        setFavorites((prev) => prev.filter((f) => f.propertyId !== property.id));
        showToast('Imóvel removido dos favoritos.', 'info');
      }
    } catch (e) {
      console.warn('Error toggling favorite:', e);
    }
  };

  // Filter application
  const filteredProperties = properties.filter((p) => {
    // Only published in public lists
    if (p.status !== 'published') return false;

    // Business type
    if (filters.businessType && filters.businessType !== 'all') {
      if (p.businessType !== filters.businessType) return false;
    }

    // Property type
    if (filters.propertyType && filters.propertyType !== 'all') {
      if (p.propertyType !== filters.propertyType) return false;
    }

    // Province
    if (filters.province && p.province.toLowerCase() !== filters.province.toLowerCase()) {
      return false;
    }

    // Municipality
    if (filters.municipality && p.municipality.toLowerCase() !== filters.municipality.toLowerCase()) {
      return false;
    }

    // Neighborhood
    if (filters.neighborhood && !p.neighborhood.toLowerCase().includes(filters.neighborhood.toLowerCase())) {
      return false;
    }

    // Min price
    if (filters.minPrice && p.price < filters.minPrice) {
      return false;
    }

    // Max price
    if (filters.maxPrice && p.price > filters.maxPrice) {
      return false;
    }

    // Bedrooms
    if (filters.bedrooms && filters.bedrooms !== 'all') {
      if (p.bedrooms < Number(filters.bedrooms)) return false;
    }

    // Features
    if (filters.features && filters.features.length > 0) {
      const hasAll = filters.features.every((f) => p.features?.includes(f));
      if (!hasAll) return false;
    }

    // Search text query
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      const match =
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.municipality.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  // Sorting
  filteredProperties.sort((a, b) => {
    if (filters.sortBy === 'price_asc') return a.price - b.price;
    if (filters.sortBy === 'price_desc') return b.price - a.price;
    if (filters.sortBy === 'area_desc') return b.area - a.area;
    // Default: recent
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const featuredProperties = properties.filter((p) => p.isFeatured && p.status === 'published');
  const favoriteIds = favorites.map((f) => f.propertyId);

  // Smooth scroll
  const handleScrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col selection:bg-emerald-800 selection:text-white">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className={`px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-bold text-white border ${
            toastMessage.type === 'success'
              ? 'bg-emerald-900 border-emerald-700/60'
              : toastMessage.type === 'error'
              ? 'bg-rose-900 border-rose-700/60'
              : 'bg-zinc-900 border-zinc-700/60'
          }`}>
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Main Header */}
      <Header
        onOpenPublish={() => {
          setEditingProperty(null);
          if (!user) {
            setIsAuthModalOpen(true);
          } else {
            setIsPublishModalOpen(true);
          }
        }}
        onOpenAuth={() => {
          setCurrentView('login');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenDashboard={(tab) => {
          setDashboardTab(tab || 'properties');
          setCurrentView('dashboard');
        }}
        onOpenAdmin={() => {
          if (isAdmin) {
            setCurrentView('admin');
          } else {
            setCurrentView('login');
          }
        }}
        onSelectBusinessType={(type) => {
          setFilters((prev) => ({ ...prev, businessType: type }));
          setCurrentView('search');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectProvince={(prov) => {
          setFilters((prev) => ({ ...prev, province: prov, municipality: undefined }));
          setCurrentView('search');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onScrollToSection={handleScrollToSection}
        favoritesCount={favorites.length}
        onOpenFavorites={() => {
          if (!user) {
            setIsAuthModalOpen(true);
          } else {
            setDashboardTab('favorites');
            setCurrentView('dashboard');
          }
        }}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      {/* Main Body Switcher */}
      <main className="flex-1">
        
        {/* VIEW: HOME */}
        {currentView === 'home' && (
          <div>
            {/* Hero Section */}
            <HeroSection
              totalProperties={properties.length}
              onSearch={(newFilters) => {
                setFilters((prev) => ({ ...prev, ...newFilters }));
                setCurrentView('search');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Category Highlights */}
            <CategorySlider
              selectedCategory={filters.propertyType}
              onSelectCategory={(type) => {
                setFilters((prev) => ({ ...prev, propertyType: type }));
                setCurrentView('search');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Featured Properties Section */}
            {featuredProperties.length > 0 && (
              <section className="py-16 bg-zinc-50 border-y border-zinc-200/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-widest mb-1">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>Seleção Especial</span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black font-serif text-zinc-900">
                        Imóveis em Destaque em Angola
                      </h2>
                    </div>
                    <button
                      onClick={() => {
                        setFilters({ businessType: 'all', province: 'Luanda' });
                        setCurrentView('search');
                      }}
                      className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline mt-2 sm:mt-0"
                    >
                      Ver todos os {properties.length} imóveis →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {featuredProperties.slice(0, 6).map((property) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        isFavorite={favoriteIds.includes(property.id)}
                        onToggleFavorite={handleToggleFavorite}
                        onSelectProperty={(p) => setSelectedProperty(p)}
                      />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Popular Locations in Angola */}
            <PopularLocations
              onSelectLocation={(province, municipality, neighborhood) => {
                setFilters({
                  businessType: 'all',
                  province,
                  municipality,
                  neighborhood
                });
                setCurrentView('search');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Recent Properties Section */}
            <section className="py-16 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest">
                      Actualizações Recentes
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black font-serif text-zinc-900 mt-1">
                      Últimos Anúncios Publicados
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentView('search');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-xs font-bold text-emerald-800 hover:underline"
                  >
                    Abrir catálogo completo →
                  </button>
                </div>

                {properties.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {properties.slice(0, 6).map((property) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        isFavorite={favoriteIds.includes(property.id)}
                        onToggleFavorite={handleToggleFavorite}
                        onSelectProperty={(p) => setSelectedProperty(p)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="bg-zinc-50 rounded-3xl p-10 text-center border border-dashed border-zinc-200">
                    <Building2 className="w-12 h-12 text-emerald-800/60 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-zinc-800">
                      Pronto para receber novos imóveis em Angola
                    </h3>
                    <p className="text-xs text-zinc-500 max-w-md mx-auto mt-1 mb-5">
                      Os anúncios de teste foram removidos. Publique a sua vivenda, apartamento ou terreno e alcance compradores reais.
                    </p>
                    <button
                      onClick={() => {
                        if (!user) {
                          setIsAuthModalOpen(true);
                        } else {
                          setIsPublishModalOpen(true);
                        }
                      }}
                      className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs inline-flex items-center gap-2"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Publicar o Primeiro Imóvel</span>
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* How It Works Guide */}
            <HowItWorks />

            {/* Owner CTA Banner */}
            <OwnerBanner
              onOpenPublish={() => {
                if (!user) {
                  setIsAuthModalOpen(true);
                } else {
                  setIsPublishModalOpen(true);
                }
              }}
            />

            {/* Frequently Asked Questions */}
            <FAQSection />
          </div>
        )}

        {/* VIEW: SEARCH / CATALOG */}
        {currentView === 'search' && (
          <div className="bg-zinc-50/60 min-h-screen py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Filter Sidebar */}
                <PropertyFilters
                  filters={filters}
                  onChange={(f) => setFilters(f)}
                  onReset={() => setFilters({ businessType: 'all', province: 'Luanda', sortBy: 'recent' })}
                  isOpenMobile={isMobileFiltersOpen}
                  onCloseMobile={() => setIsMobileFiltersOpen(false)}
                />

                {/* Property List and Results */}
                <PropertyList
                  properties={filteredProperties}
                  favorites={favoriteIds}
                  onToggleFavorite={handleToggleFavorite}
                  onSelectProperty={(p) => setSelectedProperty(p)}
                  onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
                  onOpenPublish={() => {
                    if (!user) setIsAuthModalOpen(true);
                    else setIsPublishModalOpen(true);
                  }}
                  filters={filters}
                  onUpdateFilters={(f) => setFilters(f)}
                  onResetFilters={() => setFilters({ businessType: 'all', province: 'Luanda', sortBy: 'recent' })}
                  totalFiltered={filteredProperties.length}
                />
              </div>

            </div>
          </div>
        )}

        {/* VIEW: USER DASHBOARD */}
        {currentView === 'dashboard' && user && (
          <UserDashboard
            initialTab={dashboardTab}
            userProperties={userProperties}
            favorites={favorites}
            onOpenPublish={() => {
              setEditingProperty(null);
              setIsPublishModalOpen(true);
            }}
            onEditProperty={(prop) => {
              setEditingProperty(prop);
              setIsPublishModalOpen(true);
            }}
            onSelectProperty={(p) => setSelectedProperty(p)}
            onRefresh={loadData}
            onClose={() => setCurrentView('home')}
          />
        )}

        {/* VIEW: ADMIN PANEL */}
        {currentView === 'admin' && isAdmin && (
          <AdminDashboard
            properties={properties}
            onSelectProperty={(p) => setSelectedProperty(p)}
            onRefresh={loadData}
            onClose={() => setCurrentView('home')}
          />
        )}

        {/* VIEW: DEDICATED LOGIN PAGE */}
        {currentView === 'login' && (
          <LoginPage
            onNavigateHome={() => {
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLoginSuccess={(targetView) => {
              const dest = targetView || (isAdmin ? 'admin' : 'dashboard');
              setCurrentView(dest);
              showToast('Sessão iniciada com sucesso!', 'success');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

      </main>

      {/* Property Details Modal */}
      {selectedProperty && (
        <PropertyDetailsModal
          property={selectedProperty}
          allProperties={properties}
          isFavorite={favoriteIds.includes(selectedProperty.id)}
          onToggleFavorite={handleToggleFavorite}
          onClose={() => setSelectedProperty(null)}
          onOpenReport={(prop) => {
            setReportingProperty(prop);
            setIsReportModalOpen(true);
          }}
          onSelectSimilarProperty={(p) => setSelectedProperty(p)}
        />
      )}

      {/* Publish / Edit Property Modal */}
      {isPublishModalOpen && (
        <PublishPropertyModal
          initialProperty={editingProperty}
          onClose={() => {
            setIsPublishModalOpen(false);
            setEditingProperty(null);
          }}
          onRequireAuth={() => {
            setIsPublishModalOpen(false);
            setIsAuthModalOpen(true);
          }}
          onSuccess={(savedProp, moderation) => {
            if (editingProperty) {
              setProperties((prev) => prev.map((p) => (p.id === savedProp.id ? savedProp : p)));
              setUserProperties((prev) => prev.map((p) => (p.id === savedProp.id ? savedProp : p)));
              showToast('Anúncio actualizado com sucesso!', 'success');
            } else {
              setProperties((prev) => [savedProp, ...prev]);
              setUserProperties((prev) => [savedProp, ...prev]);
              if (moderation.status === 'published') {
                showToast('Imóvel publicado com sucesso no KumbuCasa!', 'success');
              } else if (moderation.status === 'draft') {
                showToast('Rascunho guardado com sucesso.', 'info');
              } else {
                showToast('Imóvel submetido e retido para revisão preventiva de segurança.', 'info');
              }
            }
            setEditingProperty(null);
            loadData();
          }}
        />
      )}

      {/* Report Modal */}
      {isReportModalOpen && reportingProperty && (
        <ReportModal
          property={reportingProperty}
          onClose={() => {
            setIsReportModalOpen(false);
            setReportingProperty(null);
          }}
          onSuccess={(rep) => {
            showToast('Denúncia registada. A equipa de moderação irá avaliar o imóvel.', 'info');
          }}
        />
      )}

      {/* Auth Modal */}
      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onOpenFullPage={() => {
            setCurrentView('login');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Footer (hidden on dedicated login page) */}
      {currentView !== 'login' && (
        <Footer
          onSelectProvince={(prov) => {
            setFilters((prev) => ({ ...prev, province: prov, municipality: undefined }));
            setCurrentView('search');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectBusinessType={(type) => {
            setFilters((prev) => ({ ...prev, businessType: type }));
            setCurrentView('search');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenPublish={() => {
            if (!user) setIsAuthModalOpen(true);
            else setIsPublishModalOpen(true);
          }}
          onScrollToSection={handleScrollToSection}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
