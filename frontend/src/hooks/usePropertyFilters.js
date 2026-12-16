import { useState, useMemo } from 'react';

export const INITIAL_FILTERS = {
  search: '',
  status: '',
  propertyType: '',
  bhk: '',
  furnishing: '',
  tenant: '',
  independentType: '',
  vegPolicy: '',
  listingSource: '',
  locality: '',
  agentName: '',
  ownerName: '',
  minRent: '',
  maxRent: '',
  onlyReadyToMove: false
};

export function usePropertyFilters(properties) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      const statusLower = (p.status || '').toLowerCase();
      if (filters.status) {
        if (statusLower !== filters.status.toLowerCase()) return false;
      } else if (statusLower === 'rented') {
        return false;
      }
      if (filters.propertyType && p.property_type !== filters.propertyType) return false;
      if (filters.bhk && p.bhk !== filters.bhk) return false;
      if (
        filters.furnishing &&
        p.furnishing?.toLowerCase() !== filters.furnishing.toLowerCase()
      ) {
        return false;
      }
      if (filters.tenant && p.preferred_tenant !== filters.tenant && p.preferred_tenant !== 'Any') {
        return false;
      }
      if (filters.independentType && p.independent_type !== filters.independentType) return false;
      if (filters.vegPolicy && p.veg_policy !== filters.vegPolicy) return false;
      if (filters.listingSource && p.listing_source !== filters.listingSource) return false;
      if (
        filters.locality &&
        p.locality !== filters.locality &&
        !(p.location || '').toLowerCase().includes(filters.locality.toLowerCase())
      ) {
        return false;
      }
      if (filters.agentName) {
        const aTerm = filters.agentName.toLowerCase().trim();
        const aInfo =
          `${p.agent_name || ''} ${p.broker_name || ''} ${p.agent_agency || ''} ${p.broker_agency || ''}`.toLowerCase();
        if (!aInfo.includes(aTerm)) return false;
      }
      if (filters.ownerName) {
        const oTerm = filters.ownerName.toLowerCase().trim();
        if (!(p.owner_name || '').toLowerCase().includes(oTerm)) return false;
      }
      if (filters.onlyReadyToMove && !p.ready_to_move) return false;
      if (filters.minRent && p.monthly_rent && Number(p.monthly_rent) < Number(filters.minRent)) {
        return false;
      }
      if (filters.maxRent && p.monthly_rent && Number(p.monthly_rent) > Number(filters.maxRent)) {
        return false;
      }

      if (filters.search) {
        const q = filters.search.toLowerCase().trim();
        const haystack = [
          p.property_code,
          p.locality,
          p.location,
          p.society_name,
          p.owner_name,
          p.owner_contact,
          p.agent_name,
          p.agent_phone,
          p.agent_agency,
          p.broker_name,
          p.broker_phone,
          p.property_type,
          p.bhk,
          p.furnishing,
          p.preferred_tenant,
          p.veg_policy,
          p.independent_type,
          p.features,
          p.internal_notes,
          p.status
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [properties, filters]);

  return { filters, setFilters, resetFilters, filteredProperties };
}
