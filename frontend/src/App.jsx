import React, { useState, useEffect } from 'react';
import { useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import StatsOverview from './components/StatsOverview';
import FilterBar from './components/FilterBar';
import PropertyCard from './components/PropertyCard';
import PropertyTable from './components/PropertyTable';
import ClientLeadsView from './components/ClientLeadsView';
import SiteVisitsView from './components/SiteVisitsView';
import DealPipelineView from './components/DealPipelineView';
import StaffWorkflowView from './components/StaffWorkflowView';
import ClientGalleryView from './components/ClientGalleryView';
import PropertyModal from './components/PropertyModal';
import PropertyDetailModal from './components/PropertyDetailModal';
import WhatsAppShareModal from './components/WhatsAppShareModal';
import ClientModal from './components/ClientModal';
import VisitModal from './components/VisitModal';
import SettingsModal from './components/SettingsModal';
import AuthModal from './components/AuthModal';
import LoginPage from './components/LoginPage';
import RequestStaffAccountPage from './components/RequestStaffAccountPage';
import StaffAccountRequestsPanel from './components/StaffAccountRequestsPanel';
import PageHeader from './components/ui/PageHeader';
import EmptyState from './components/ui/EmptyState';
import Button from './components/ui/Button';
import Pagination from './components/ui/Pagination';
import { getCanonicalPath } from './navigation';
import { Building2, Plus, RotateCcw, Shield } from 'lucide-react';

const PROPERTIES_PER_PAGE = 12;

function resolveAuthViewFromLocation() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'request-account' || params.has('request-account')) {
    return 'request_account';
  }
  if (params.get('view') === 'login' || params.has('login') || window.location.pathname === '/login') {
    return 'login';
  }
  return null;
}

export default function App() {
  const {
    properties,
    activeTab,
    filteredProperties,
    filters,
    viewMode,
    setPropertyModalData,
    resetFilters,
    isAuthModalOpen,
    setIsAuthModalOpen,
    user,
    isAuthChecking,
    setActiveTab
  } = useApp();

  const [galleryPropertyCode, setGalleryPropertyCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('gallery');
  });
  const [authView, setAuthView] = useState(resolveAuthViewFromLocation);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const syncViewFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setGalleryPropertyCode(params.get('gallery'));
      setAuthView(resolveAuthViewFromLocation());
    };

    window.addEventListener('popstate', syncViewFromUrl);
    return () => window.removeEventListener('popstate', syncViewFromUrl);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, viewMode, properties.length]);

  useEffect(() => {
    if (!user || authView) return undefined;
    const confirmExit = event => {
      event.preventDefault();
      event.returnValue = 'Are you sure you want to exit the website?';
      return event.returnValue;
    };
    window.addEventListener('beforeunload', confirmExit);
    return () => window.removeEventListener('beforeunload', confirmExit);
  }, [user, authView]);

  useEffect(() => {
    if (!user || authView) return;
    const canonicalPath = getCanonicalPath(window.location.pathname);
    if (canonicalPath) {
      window.history.replaceState({}, '', canonicalPath);
    } else if (activeTab === 'staff_requests' && user.role !== 'admin') {
      window.history.replaceState({}, '', '/properties');
      setActiveTab('inventory');
    }
  }, [activeTab, authView, setActiveTab, user]);

  if (galleryPropertyCode) {
    const matchedProperty = properties.find(
      p =>
        (p.property_code && p.property_code.toLowerCase() === galleryPropertyCode.toLowerCase()) ||
        p.id === galleryPropertyCode
    );

    return (
      <ClientGalleryView
        property={matchedProperty}
        propertyCode={galleryPropertyCode}
        onBack={() => {
          window.history.pushState({}, '', '/properties');
          setGalleryPropertyCode(null);
        }}
      />
    );
  }

  if (authView === 'request_account') {
    return (
      <RequestStaffAccountPage
        onBackToLogin={() => {
          window.history.pushState({}, '', window.location.pathname + '?view=login');
          setAuthView('login');
        }}
      />
    );
  }

  if (isAuthChecking && authView !== 'login') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="p-3 bg-white rounded-2xl shadow-lg">
            <img src="/happy_home_logo.png" alt="Happy Home Rental" className="w-12 h-12 object-contain" />
          </div>
          <div className="flex items-center gap-2 text-white font-semibold text-xs tracking-wide mt-2">
            <div className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
            <span>Loading Happy Home Rental...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user || authView === 'login') {
    return (
      <LoginPage
        onBackToDashboard={() => {
          window.history.pushState({}, '', '/properties');
          setAuthView(null);
        }}
        onNavigateToRequestAccount={() => {
          window.history.pushState({}, '', window.location.pathname + '?view=request-account');
          setAuthView('request_account');
        }}
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / PROPERTIES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProperties = filteredProperties.slice(
    (safePage - 1) * PROPERTIES_PER_PAGE,
    safePage * PROPERTIES_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-60 xl:pl-64">
        <Navbar />

        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6">
          {activeTab === 'inventory' && (
            <div className="space-y-5 animate-ui-fade-in">
              <PageHeader
                title="Property Inventory"
                badge={`${properties.length} Listings`}
                description="Search, filter, and share verified rental inventory while keeping owner details confidential."
                actions={
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Plus}
                    onClick={() => setPropertyModalData({})}
                  >
                    Add Property
                  </Button>
                }
              />

              <StatsOverview />
              <FilterBar />

              {filteredProperties.length > 0 ? (
                <div className="space-y-5">
                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                      {paginatedProperties.map(property => (
                        <PropertyCard key={property.id} property={property} />
                      ))}
                    </div>
                  ) : (
                    <PropertyTable properties={paginatedProperties} />
                  )}

                  <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    totalItems={filteredProperties.length}
                    pageSize={PROPERTIES_PER_PAGE}
                    onPageChange={page => {
                      setCurrentPage(page);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    itemLabel="properties"
                  />
                </div>
              ) : (
                <EmptyState
                  icon={Building2}
                  title="No matching properties found"
                  description={
                    properties.length === 0
                      ? 'Your inventory is empty. Add your first rental listing to start matching with client leads.'
                      : 'Try adjusting your search query, status filters, or rent range to discover more listings.'
                  }
                  actions={
                    <>
                      {properties.length > 0 && (
                        <Button variant="secondary" size="sm" icon={RotateCcw} onClick={resetFilters}>
                          Clear All Filters
                        </Button>
                      )}
                      <Button
                        variant="primary"
                        size="sm"
                        icon={Plus}
                        onClick={() => setPropertyModalData({})}
                      >
                        Add New Property
                      </Button>
                    </>
                  }
                />
              )}
            </div>
          )}

          {activeTab === 'clients' && <ClientLeadsView />}
          {activeTab === 'visits' && <SiteVisitsView />}
          {activeTab === 'pipeline' && <DealPipelineView />}
          {activeTab === 'workflow' && <StaffWorkflowView />}
          {activeTab === 'staff_requests' && <StaffAccountRequestsPanel />}
        </main>

        <footer className="mt-auto border-t border-slate-200 bg-white py-5 text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <img src="/happy_home_logo.png" alt="Happy Home Rental" className="w-5 h-5 object-contain" />
              <span className="font-bold text-slate-800">Happy Home Rental</span>
              <span className="hidden xs:inline">— Real Estate Rental Management System</span>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
              <Shield className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Owner Contact Data Protected</span>
            </div>
          </div>
        </footer>
      </div>

      <PropertyModal />
      <PropertyDetailModal />
      <WhatsAppShareModal />
      <ClientModal />
      <VisitModal />
      <SettingsModal />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}
