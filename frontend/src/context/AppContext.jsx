import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_PROPERTY_TYPES,
  DEFAULT_BHK_OPTIONS,
  DEFAULT_TENANT_CATEGORIES,
  DEFAULT_MOVE_IN_TIMELINES,
  DEFAULT_PROFESSIONS,
  DEFAULT_FURNISHING_OPTIONS,
  DEFAULT_VEG_POLICIES,
  DEFAULT_INDEPENDENT_OPTIONS,
  DEFAULT_LISTING_SOURCES,
  DEFAULT_PROPERTY_STATUSES,
  DEFAULT_CLIENT_STATUSES,
  DEFAULT_AMENITIES
} from '../constants/dropdownData';
import { apiRequest, testBackendConnection } from '../api/client';
import { usePropertyFilters } from '../hooks/usePropertyFilters';
import { getTabFromPath, isSettingsPath, TAB_ROUTES } from '../navigation';

const DEFAULT_DROPDOWNS = {
  propertyTypes: DEFAULT_PROPERTY_TYPES,
  bhkOptions: DEFAULT_BHK_OPTIONS,
  tenantCategories: DEFAULT_TENANT_CATEGORIES,
  moveInTimelines: DEFAULT_MOVE_IN_TIMELINES,
  professions: DEFAULT_PROFESSIONS,
  furnishingOptions: DEFAULT_FURNISHING_OPTIONS,
  vegPolicies: DEFAULT_VEG_POLICIES,
  independentOptions: DEFAULT_INDEPENDENT_OPTIONS,
  listingSources: DEFAULT_LISTING_SOURCES,
  propertyStatuses: DEFAULT_PROPERTY_STATUSES,
  clientStatuses: DEFAULT_CLIENT_STATUSES,
  amenities: DEFAULT_AMENITIES
};

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  const [properties, setProperties] = useState([]);
  const [clients, setClients] = useState([]);
  const [visits, setVisits] = useState([]);
  const [deals, setDeals] = useState([]);
  const [shareHistory, setShareHistory] = useState([]);
  const [localities, setLocalities] = useState([]);
  const [locationRequests, setLocationRequests] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [agents, setAgents] = useState([]);
  const [staffAccountRequests, setStaffAccountRequests] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [workflowTasks, setWorkflowTasks] = useState([]);
  const [customDropdowns, setCustomDropdowns] = useState(DEFAULT_DROPDOWNS);
  const [shareList, setShareList] = useState([]);

  const [activeTab, setActiveTabState] = useState(() => getTabFromPath(window.location.pathname));
  const [isSettingsOpen, setIsSettingsOpenState] = useState(() =>
    isSettingsPath(window.location.pathname)
  );
  const [viewMode, setViewMode] = useState('grid');

  const setActiveTab = useCallback(tab => {
    const route = TAB_ROUTES[tab];
    if (!route) return;
    if (window.location.pathname !== route || window.location.search) {
      window.history.pushState({}, '', route);
    }
    setActiveTabState(tab);
  }, []);

  const setIsSettingsOpen = useCallback(
    isOpen => {
      if (isOpen) {
        if (!isSettingsPath(window.location.pathname)) {
          window.history.pushState({}, '', '/settings');
        }
      } else if (isSettingsPath(window.location.pathname)) {
        window.history.replaceState({}, '', TAB_ROUTES[activeTab] || TAB_ROUTES.inventory);
      }
      setIsSettingsOpenState(isOpen);
    },
    [activeTab]
  );

  useEffect(() => {
    const syncTabFromHistory = () => {
      const { pathname } = window.location;
      setActiveTabState(getTabFromPath(pathname));
      setIsSettingsOpenState(isSettingsPath(pathname));
    };
    window.addEventListener('popstate', syncTabFromHistory);
    return () => window.removeEventListener('popstate', syncTabFromHistory);
  }, []);

  const { filters, setFilters, resetFilters, filteredProperties } = usePropertyFilters(properties);

  // Modals state
  const [selectedPropertyForDetail, setSelectedPropertyForDetail] = useState(null);
  const [propertyModalData, setPropertyModalData] = useState(null);
  const [whatsAppModalData, setWhatsAppModalData] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [clientModalData, setClientModalData] = useState(null);
  const [visitModalData, setVisitModalData] = useState(null);

  const clearOperationalState = useCallback(() => {
    setUser(null);
    setProperties([]);
    setClients([]);
    setVisits([]);
    setDeals([]);
    setShareHistory([]);
    setLocalities([]);
    setLocationRequests([]);
    setStaffList([]);
    setAgents([]);
    setStaffAccountRequests([]);
    setUsersList([]);
    setWorkflowTasks([]);
    setShareList([]);
    setCustomDropdowns(DEFAULT_DROPDOWNS);
    setSelectedPropertyForDetail(null);
    setPropertyModalData(null);
    setWhatsAppModalData(null);
    setClientModalData(null);
    setVisitModalData(null);
  }, []);

  const loadFromBackend = useCallback(async () => {
    try {
      const res = await apiRequest('/bootstrap');
      if (res?.success && res.data) {
        const d = res.data;
        setIsBackendConnected(true);
        setUser(d.user || null);
        setProperties(Array.isArray(d.properties) ? d.properties : []);
        setClients(Array.isArray(d.clients) ? d.clients : []);
        setVisits(Array.isArray(d.visits) ? d.visits : []);
        setDeals(Array.isArray(d.deals) ? d.deals : []);
        setShareHistory(Array.isArray(d.shareHistory) ? d.shareHistory : []);
        setLocalities(Array.isArray(d.localities) ? d.localities : []);
        setLocationRequests(Array.isArray(d.locationRequests) ? d.locationRequests : []);
        setStaffList(Array.isArray(d.staffList) ? d.staffList : []);
        setAgents(Array.isArray(d.agents) ? d.agents : []);
        setStaffAccountRequests(Array.isArray(d.staffAccountRequests) ? d.staffAccountRequests : []);
        setWorkflowTasks(Array.isArray(d.workflowTasks) ? d.workflowTasks : []);
        if (d.customDropdowns && Object.keys(d.customDropdowns).length > 0) {
          setCustomDropdowns(prev => ({ ...prev, ...d.customDropdowns }));
        }
        return true;
      }
      return false;
    } catch (err) {
      if (err.status === 401) {
        clearOperationalState();
        const health = await testBackendConnection();
        setIsBackendConnected(health.success);
      } else {
        setIsBackendConnected(false);
      }
      return false;
    } finally {
      setIsAuthChecking(false);
    }
  }, [clearOperationalState]);

  useEffect(() => {
    loadFromBackend();
  }, [loadFromBackend]);

  useEffect(() => {
    if (!user) return undefined;
    let isCurrent = true;
    const validateSession = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        await apiRequest('/auth/me');
      } catch (err) {
        if (!isCurrent) return;
        if (err.status === 401) {
          clearOperationalState();
          window.history.replaceState({}, '', '/login');
          window.dispatchEvent(new PopStateEvent('popstate'));
        } else {
          console.warn('[Session Validation]:', err.message);
        }
      }
    };
    const intervalId = window.setInterval(validateSession, 30000);
    window.addEventListener('focus', validateSession);
    return () => {
      isCurrent = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', validateSession);
    };
  }, [clearOperationalState, user?.id]);

  // --- AUTHENTICATION ---
  const login = async (email, password) => {
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password }
      });

      if (res?.success && res.user) {
        setUser(res.user);
        setIsBackendConnected(true);
        await loadFromBackend();
        return { success: true, user: res.user };
      }

      return { success: false, message: res?.message || 'Invalid login credentials.' };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Could not sign in. Please verify your credentials.'
      };
    }
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error on logout
    } finally {
      clearOperationalState();
      window.history.pushState({}, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const changeOwnPassword = async (currentPassword, newPassword) => {
    try {
      return await apiRequest('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword }
      });
    } catch (err) {
      return { success: false, message: err.message || 'Failed to update password.' };
    }
  };

  // --- ADMIN: STAFF REQUESTS & USER MANAGEMENT ---
  const fetchStaffAccountRequests = async () => {
    const res = await apiRequest('/staff-requests');
    if (res?.success && Array.isArray(res.data)) {
      setStaffAccountRequests(res.data);
    }
  };

  const submitStaffAccountRequest = async ({ fullName, email, phone, reason }) => {
    try {
      return await apiRequest('/staff-requests', {
        method: 'POST',
        body: { fullName, email, phone, reason }
      });
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Failed to submit staff account request.'
      };
    }
  };

  const approveStaffAccountRequest = async (requestId, adminNotes = '', tempPassword = '') => {
    try {
      const res = await apiRequest(`/staff-requests/${requestId}/approve`, {
        method: 'POST',
        body: { adminNotes, tempPassword }
      });
      if (res?.success) {
        setStaffAccountRequests(prev => prev.map(r => (r.id === requestId ? res.request : r)));
        await loadFromBackend();
      }
      return res;
    } catch (err) {
      return { success: false, message: err.message || 'Failed to approve staff request.' };
    }
  };

  const rejectStaffAccountRequest = async (requestId, adminNotes = '') => {
    try {
      const res = await apiRequest(`/staff-requests/${requestId}/reject`, {
        method: 'POST',
        body: { adminNotes }
      });
      if (res?.success) {
        setStaffAccountRequests(prev => prev.map(r => (r.id === requestId ? res.request : r)));
      }
      return res;
    } catch (err) {
      return { success: false, message: err.message || 'Failed to reject staff request.' };
    }
  };

  const fetchUsers = useCallback(async () => {
    const res = await apiRequest('/users');
    if (res?.success && Array.isArray(res.data)) {
      setUsersList(res.data);
    }
  }, []);

  const adminResetUserPassword = async (userId, newPassword) => {
    try {
      return await apiRequest(`/users/${userId}/reset-password`, {
        method: 'POST',
        body: { newPassword }
      });
    } catch (err) {
      return { success: false, message: err.message || 'Failed to reset user password.' };
    }
  };

  const updateUserStatus = async (userId, status) => {
    try {
      const res = await apiRequest(`/users/${userId}/status`, {
        method: 'PATCH',
        body: { status }
      });
      if (res?.success && res.data) {
        setUsersList(prev => prev.map(u => (u.id === userId ? res.data : u)));
      }
      return res;
    } catch (err) {
      return { success: false, message: err.message || 'Failed to update user status.' };
    }
  };

  const deleteUserAccount = async userId => {
    try {
      const res = await apiRequest(`/users/${userId}`, { method: 'DELETE' });
      if (res?.success) {
        setUsersList(prev => prev.filter(u => u.id !== userId));
      }
      return res;
    } catch (err) {
      return { success: false, message: err.message || 'Failed to delete staff account.' };
    }
  };

  // --- SHARE LIST & HISTORY ---
  const addToShareList = property => {
    setShareList(prev => (prev.some(item => item.id === property.id) ? prev : [...prev, property]));
  };

  const removeFromShareList = propertyId => {
    setShareList(prev => prev.filter(item => item.id !== propertyId));
  };

  const clearShareList = () => setShareList([]);
  const isPropertyInShareList = propertyId => shareList.some(item => item.id === propertyId);

  const togglePropertyInShareList = property => {
    if (isPropertyInShareList(property.id)) {
      removeFromShareList(property.id);
    } else {
      addToShareList(property);
    }
  };

  const recordShareHistory = async ({
    clientName,
    clientPhone,
    propertyIds,
    channel = 'WhatsApp',
    status = 'Prepared'
  }) => {
    const res = await apiRequest('/share-history', {
      method: 'POST',
      body: {
        client_name: clientName || 'Prospective Client',
        client_phone: clientPhone || '',
        property_ids: propertyIds,
        channel,
        status
      }
    });
    if (res?.success && res.data) {
      setShareHistory(prev => [res.data, ...prev]);
    }
  };

  // --- LOCALITIES ---
  const addLocality = async name => {
    const trimmed = (name || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) return false;
    const res = await apiRequest('/locations', {
      method: 'POST',
      body: { name: trimmed }
    });
    if (res?.success && res.data) {
      setLocalities(prev => [...prev, res.data]);
      return true;
    }
    return false;
  };

  const editLocality = async (id, newName) => {
    const trimmed = (newName || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) return false;
    const res = await apiRequest(`/locations/${id}`, {
      method: 'PUT',
      body: { name: trimmed }
    });
    if (res?.success && res.data) {
      setLocalities(prev => prev.map(l => (l.id === id ? res.data : l)));
      return true;
    }
    return false;
  };

  const toggleLocality = async id => {
    const target = localities.find(l => l.id === id);
    const nextState = target ? !target.active : true;
    const res = await apiRequest(`/locations/${id}`, {
      method: 'PUT',
      body: { active: nextState }
    });
    if (res?.success && res.data) {
      setLocalities(prev => prev.map(l => (l.id === id ? res.data : l)));
    }
  };

  const deleteLocality = async id => {
    await apiRequest(`/locations/${id}`, { method: 'DELETE' });
    setLocalities(prev => prev.filter(l => l.id !== id));
  };

  const requestLocality = async name => {
    const trimmed = (name || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) throw new Error('Please enter a valid location name.');
    const res = await apiRequest('/locations/requests', {
      method: 'POST',
      body: { name: trimmed }
    });
    if (res?.success && res.data) {
      setLocationRequests(prev => [res.data, ...prev]);
      return res.data;
    }
    throw new Error(res?.message || 'Could not submit location request.');
  };

  const approveLocationRequest = async requestId => {
    const res = await apiRequest(`/locations/requests/${requestId}/approve`, { method: 'POST' });
    if (res?.success) {
      setLocationRequests(prev =>
        prev.map(r => (r.id === requestId ? { ...r, status: 'approved' } : r))
      );
      await loadFromBackend();
      return true;
    }
    return false;
  };

  const rejectLocationRequest = async requestId => {
    await apiRequest(`/locations/requests/${requestId}/reject`, { method: 'POST' });
    setLocationRequests(prev =>
      prev.map(r => (r.id === requestId ? { ...r, status: 'rejected' } : r))
    );
  };

  // --- AGENTS & STAFF ---
  const addAgent = async agentData => {
    const res = await apiRequest('/agents', { method: 'POST', body: agentData });
    if (res?.success && res.data) {
      setAgents(prev => [res.data, ...prev]);
      return res.data;
    }
    return null;
  };

  const editAgent = async (id, updated) => {
    const res = await apiRequest(`/agents/${id}`, { method: 'PUT', body: updated });
    if (res?.success && res.data) {
      setAgents(prev => prev.map(a => (a.id === id ? res.data : a)));
    }
  };

  const deleteAgent = async id => {
    await apiRequest(`/agents/${id}`, { method: 'DELETE' });
    setAgents(prev => prev.filter(a => a.id !== id));
  };

  const addStaff = async staffData => {
    const res = await apiRequest('/staff', { method: 'POST', body: staffData });
    if (res?.success && res.data) {
      setStaffList(prev => [...prev, res.data]);
      return res.data;
    }
    return null;
  };

  const editStaff = async (id, updated) => {
    const res = await apiRequest(`/staff/${id}`, { method: 'PUT', body: updated });
    if (res?.success && res.data) {
      setStaffList(prev => prev.map(s => (s.id === id ? res.data : s)));
      return res.data;
    }
    return null;
  };

  const updateCustomDropdown = async (categoryKey, items) => {
    const res = await apiRequest(`/dropdowns/${categoryKey}`, {
      method: 'PUT',
      body: { items }
    });
    if (res?.success && res.data) {
      setCustomDropdowns(prev => ({ ...prev, ...res.data }));
    }
  };

  // --- WORKFLOW TASKS ---
  const toggleWorkflowTask = async taskId => {
    const res = await apiRequest(`/workflow/tasks/${taskId}/toggle`, { method: 'PATCH' });
    if (res?.success && res.data) {
      setWorkflowTasks(prev => prev.map(t => (t.id === taskId ? res.data : t)));
    }
  };

  // --- CORE DOMAIN CRUD ---
  const saveProperty = async property => {
    const isEdit = Boolean(property.id && properties.some(p => p.id === property.id));
    const res = await apiRequest(isEdit ? `/properties/${property.id}` : '/properties', {
      method: isEdit ? 'PUT' : 'POST',
      body: property
    });
    if (res?.success && res.data) {
      if (isEdit) {
        setProperties(prev => prev.map(p => (p.id === res.data.id ? res.data : p)));
      } else {
        setProperties(prev => [res.data, ...prev]);
      }
      return res.data;
    }
    throw new Error(res?.message || 'Failed to save property.');
  };

  const deleteProperty = async id => {
    await apiRequest(`/properties/${id}`, { method: 'DELETE' });
    setProperties(prev => prev.filter(p => p.id !== id));
    removeFromShareList(id);
  };

  const saveClient = async client => {
    const isEdit = Boolean(client.id && clients.some(c => c.id === client.id));
    const res = await apiRequest(isEdit ? `/clients/${client.id}` : '/clients', {
      method: isEdit ? 'PUT' : 'POST',
      body: client
    });
    if (res?.success && res.data) {
      if (isEdit) {
        setClients(prev => prev.map(c => (c.id === res.data.id ? res.data : c)));
      } else {
        setClients(prev => [res.data, ...prev]);
      }
      return res.data;
    }
    throw new Error(res?.message || 'Failed to save client.');
  };

  const deleteClient = async id => {
    await apiRequest(`/clients/${id}`, { method: 'DELETE' });
    setClients(prev => prev.filter(c => c.id !== id));
  };

  const saveVisit = async visit => {
    const isEdit = Boolean(visit.id && visits.some(v => v.id === visit.id));
    const res = await apiRequest(isEdit ? `/visits/${visit.id}` : '/visits', {
      method: isEdit ? 'PUT' : 'POST',
      body: visit
    });
    if (res?.success && res.data) {
      if (isEdit) {
        setVisits(prev => prev.map(v => (v.id === res.data.id ? res.data : v)));
      } else {
        setVisits(prev => [res.data, ...prev]);
      }
      return res.data;
    }
    throw new Error(res?.message || 'Failed to save site visit.');
  };

  const deleteVisit = async id => {
    await apiRequest(`/visits/${id}`, { method: 'DELETE' });
    setVisits(prev => prev.filter(v => v.id !== id));
  };

  const saveDeal = async deal => {
    const isEdit = Boolean(deal.id && deals.some(d => d.id === deal.id));
    const res = await apiRequest(isEdit ? `/deals/${deal.id}` : '/deals', {
      method: isEdit ? 'PUT' : 'POST',
      body: deal
    });
    if (res?.success && res.data) {
      if (isEdit) {
        setDeals(prev => prev.map(d => (d.id === res.data.id ? res.data : d)));
      } else {
        setDeals(prev => [res.data, ...prev]);
      }
      return res.data;
    }
    throw new Error(res?.message || 'Failed to save deal.');
  };

  const deleteDeal = async id => {
    await apiRequest(`/deals/${id}`, { method: 'DELETE' });
    setDeals(prev => prev.filter(deal => deal.id !== id));
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthChecking,
        isBackendConnected,
        properties,
        filteredProperties,
        clients,
        visits,
        deals,
        shareHistory,
        shareList,
        localities,
        locationRequests,
        staffList,
        agents,
        staffAccountRequests,
        usersList,
        workflowTasks,
        customDropdowns,
        activeTab,
        setActiveTab,
        viewMode,
        setViewMode,
        filters,
        setFilters,
        resetFilters,
        selectedPropertyForDetail,
        setSelectedPropertyForDetail,
        propertyModalData,
        setPropertyModalData,
        whatsAppModalData,
        setWhatsAppModalData,
        isSettingsOpen,
        setIsSettingsOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        clientModalData,
        setClientModalData,
        visitModalData,
        setVisitModalData,
        loadFromBackend,
        login,
        logout,
        changeOwnPassword,
        fetchStaffAccountRequests,
        submitStaffAccountRequest,
        approveStaffAccountRequest,
        rejectStaffAccountRequest,
        fetchUsers,
        adminResetUserPassword,
        updateUserStatus,
        deleteUserAccount,
        addToShareList,
        removeFromShareList,
        clearShareList,
        isPropertyInShareList,
        togglePropertyInShareList,
        recordShareHistory,
        addLocality,
        editLocality,
        toggleLocality,
        deleteLocality,
        requestLocality,
        approveLocationRequest,
        rejectLocationRequest,
        addAgent,
        editAgent,
        deleteAgent,
        addStaff,
        editStaff,
        updateCustomDropdown,
        toggleWorkflowTask,
        saveProperty,
        deleteProperty,
        saveClient,
        deleteClient,
        saveVisit,
        deleteVisit,
        saveDeal,
        deleteDeal
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
