import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { AlertCircle, Building2 } from 'lucide-react';
import { uploadMediaFile } from '../api/client';
import PropertyBasicFields from './property-modal/PropertyBasicFields';
import PropertyLocationFields from './property-modal/PropertyLocationFields';
import PropertySourceFields from './property-modal/PropertySourceFields';
import PropertyMediaUploader from './property-modal/PropertyMediaUploader';
import QuickAddAgentModal from './property-modal/QuickAddAgentModal';

const DEFAULT_FORM = {
  status: 'Available for Rent',
  property_type: 'Flat / Apartment',
  bhk: '2 BHK',
  listing_source: 'Direct Owner',
  locality: '',
  society_name: '',
  unit_number: '',
  location: '',
  owner_name: '',
  owner_contact: '',
  owner_alternate_phone: '',
  preferred_contact_time: '',
  owner_notes: '',
  agent_id: '',
  agent_name: '',
  agent_phone: '',
  agent_agency: '',
  broker_split_terms: '',
  agent_notes: '',
  referring_person: '',
  referring_phone: '',
  reference_details: '',
  company_builder_name: '',
  company_contact_person: '',
  company_phone: '',
  company_notes: '',
  other_source_notes: '',
  monthly_rent: '',
  deposit: '',
  maintenance: '',
  preferred_tenant: 'Family',
  furnishing: 'Semi-Furnished',
  campus_security: 'Gated Society',
  owner_presence: 'Without Owner (Independent)',
  ready_to_move: true,
  source: '',
  features: 'Covered Car Parking, Lift, 24/7 Security, Modular Kitchen',
  internal_notes: '',
  media: []
};

export default function PropertyModal() {
  const { propertyModalData, setPropertyModalData, saveProperty, agents, addAgent } = useApp();
  const { toast } = useFeedback();
  const isEdit = Boolean(propertyModalData && propertyModalData.id);

  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [newMediaFiles, setNewMediaFiles] = useState([]);
  const [showAddAgentModal, setShowAddAgentModal] = useState(false);

  useEffect(() => {
    if (propertyModalData && propertyModalData.id) {
      setFormData({
        ...DEFAULT_FORM,
        ...propertyModalData,
        monthly_rent: propertyModalData.monthly_rent ?? '',
        deposit: propertyModalData.deposit ?? '',
        maintenance: propertyModalData.maintenance ?? '',
        media: propertyModalData.media || []
      });
    } else {
      setFormData(DEFAULT_FORM);
    }
    setNewMediaFiles([]);
    setErrorMessage('');
    setShowAddAgentModal(false);
  }, [propertyModalData]);

  if (!propertyModalData) return null;

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLocalityChange = newLocality => {
    setFormData(prev => {
      const parts = [prev.unit_number, prev.society_name, newLocality].filter(Boolean);
      return {
        ...prev,
        locality: newLocality,
        location: parts.join(', ')
      };
    });
  };

  const applySelectedAgent = selected => {
    if (selected) {
      setFormData(prev => ({
        ...prev,
        agent_id: selected.id,
        agent_name: selected.name,
        agent_phone: selected.phone,
        agent_agency: selected.agency,
        broker_split_terms: selected.commission_terms,
        agent_notes: selected.notes,
        owner_name: prev.owner_name || `Owner (c/o Agent ${selected.name})`
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        agent_id: '',
        agent_name: '',
        agent_phone: '',
        agent_agency: '',
        broker_split_terms: '',
        agent_notes: ''
      }));
    }
  };

  const handleSelectAgent = agentId => {
    applySelectedAgent((agents || []).find(a => a.id === agentId));
  };

  const handleAddNewAgent = async newAgentForm => {
    const created = await addAgent(newAgentForm);
    if (created) {
      applySelectedAgent(created);
      toast.success(`Agent "${created.name}" added and selected.`);
    }
  };

  const handleFileSelect = e => {
    const files = Array.from(e.target.files || []);
    const validFiles = [];
    for (const file of files) {
      if (file.size > 100 * 1024 * 1024) {
        setErrorMessage(`${file.name} exceeds the 100 MB limit.`);
        continue;
      }
      validFiles.push(file);
    }
    setNewMediaFiles(prev => [...prev, ...validFiles]);
  };

  const addPresetFeature = tag => {
    const items = (formData.features || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const exists = items.some(item => item.toLowerCase() === tag.toLowerCase());
    if (exists) {
      handleInputChange(
        'features',
        items.filter(item => item.toLowerCase() !== tag.toLowerCase()).join(', ')
      );
    } else {
      handleInputChange('features', [...items, tag].join(', '));
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      if (!formData.location.trim() && !formData.locality) {
        throw new Error('Please select or enter a property location.');
      }

      let effectiveOwnerName = formData.owner_name.trim();
      if (!effectiveOwnerName) {
        if (formData.listing_source === 'Other Agent / Broker') {
          effectiveOwnerName = formData.agent_name
            ? `Owner (c/o Agent ${formData.agent_name})`
            : 'Intermediary Broker Client';
        } else if (formData.listing_source === 'Builder / Company') {
          effectiveOwnerName = formData.company_builder_name
            ? `${formData.company_builder_name} (Builder)`
            : 'Builder / Company';
        } else if (formData.listing_source === 'Sub-Agent / Reference') {
          effectiveOwnerName = formData.referring_person
            ? `Owner (Ref: ${formData.referring_person})`
            : 'Reference Property';
        } else {
          throw new Error('Owner name is required for Direct Owner properties.');
        }
      }

      const propId = formData.id || `prop-${Date.now()}`;
      const uploadedMedia = [...(formData.media || [])];

      for (const file of newMediaFiles) {
        const res = await uploadMediaFile(file, propId);
        uploadedMedia.push(res);
      }

      await saveProperty({
        ...formData,
        id: formData.id || undefined,
        owner_name: effectiveOwnerName,
        monthly_rent: formData.monthly_rent !== '' ? Number(formData.monthly_rent) : null,
        deposit: formData.deposit !== '' ? Number(formData.deposit) : null,
        maintenance: formData.maintenance !== '' ? Number(formData.maintenance) : null,
        media: uploadedMedia
      });

      toast.success(isEdit ? 'Property listing updated.' : 'Property added to inventory.');
      setPropertyModalData(null);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save property.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={Boolean(propertyModalData)}
        onClose={() => !isSubmitting && setPropertyModalData(null)}
        title={
          isEdit
            ? `Edit Property (${formData.property_code || 'PROP'})`
            : 'Add New Property to Inventory'
        }
        subtitle="Record specifications, confidential source contacts, and property media"
        icon={Building2}
        iconBg="bg-brand-50 text-brand-600"
        size="4xl"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => setPropertyModalData(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="property-modal-form"
              variant="primary"
              size="sm"
              loading={isSubmitting}
            >
              {isSubmitting ? 'Saving Property...' : isEdit ? 'Update Property' : 'Save to Inventory'}
            </Button>
          </div>
        }
      >
        <form id="property-modal-form" onSubmit={handleSubmit} className="space-y-6">
          {errorMessage && (
            <div
              role="alert"
              className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <PropertyBasicFields formData={formData} onChange={handleInputChange} />

          <PropertyLocationFields
            formData={formData}
            onChange={handleInputChange}
            onLocalityChange={handleLocalityChange}
            onAddFeature={addPresetFeature}
          />

          <PropertySourceFields
            formData={formData}
            agents={agents}
            onChange={handleInputChange}
            onSelectAgent={handleSelectAgent}
            onOpenAddAgent={() => setShowAddAgentModal(true)}
          />

          <PropertyMediaUploader
            media={formData.media}
            newMediaFiles={newMediaFiles}
            onFileSelect={handleFileSelect}
            onRemoveExisting={idx =>
              handleInputChange(
                'media',
                formData.media.filter((_, i) => i !== idx)
              )
            }
            onRemovePending={idx =>
              setNewMediaFiles(prev => prev.filter((_, i) => i !== idx))
            }
          />
        </form>
      </Modal>

      <QuickAddAgentModal
        isOpen={showAddAgentModal}
        onClose={() => setShowAddAgentModal(false)}
        onAddAgent={handleAddNewAgent}
      />
    </>
  );
}
