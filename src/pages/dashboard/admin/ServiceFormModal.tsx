import { observer } from 'mobx-react-lite';
import { useState, useEffect } from 'react';
import { adminApi } from '../../../api/services';
import { X, Check } from 'lucide-react';
import { adminStore } from '../../../store/AdminStore';
import type { Service } from '../../../store/AdminStore';

interface ServiceFormModalProps {
  editingService: Service | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ServiceFormModal = observer(({ editingService, onClose, onSuccess }: ServiceFormModalProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'INTERNAL' | 'EXTERNAL_API'>('INTERNAL');
  const [selectedFeatureIds, setSelectedFeatureIds] = useState<string[]>([]);
  
  const { globalFeatures, isLoading } = adminStore;

  useEffect(() => {
    adminStore.fetchGlobalFeatures();
    if (editingService) {
      setName(editingService.name);
      setDescription(editingService.description || '');
      setType(editingService.type);
      setSelectedFeatureIds(editingService.features || []);
    }
  }, [editingService]);

  const toggleFeature = (id: string) => {
    setSelectedFeatureIds(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = { 
      name, 
      description, 
      type, 
      feature_ids: selectedFeatureIds,
      isActive: true 
    };

    try {
      if (editingService) {
        await adminApi.updateService(editingService.id, payload);
      } else {
        await adminApi.createService(payload);
      }
      onSuccess();
    } catch (err) {
      console.error('Failed to save service', err);
    }
  };

  // Group features by category
  const groupedFeatures = globalFeatures.reduce((acc, f) => {
    const cat = f.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(f);
    return acc;
  }, {} as Record<string, typeof globalFeatures>);

  return (
    <div className="vs-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="vs-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div className="vs-modal__header">
          <h4 className="vs-modal__title" style={{ color: 'var(--accent-1)' }}>
            {editingService ? 'Edit Service' : 'Create New Service'}
          </h4>
          <button type="button" onClick={onClose} className="vs-modal__close" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form className="settings-form settings-form--full" onSubmit={handleCreateOrUpdate}>
          <div className="form-group">
            <label>Service Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. Diamond Configurator" />
          </div>
          
          <div className="form-group">
            <label>Description</label>
            <textarea 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              placeholder="Short description of the service"
            />
          </div>

          <div className="form-group">
            <label>Service Type</label>
            <select value={type} onChange={e => setType(e.target.value as 'INTERNAL' | 'EXTERNAL_API')}>
              <option value="INTERNAL">Internal Dashboard Tool</option>
              <option value="EXTERNAL_API">External Embeddable API</option>
            </select>
          </div>

          <div className="form-group">
            <label style={{ marginBottom: '1rem', display: 'block' }}>Technical Features (VST Matrix)</label>
            {isLoading && globalFeatures.length === 0 ? <p>Loading features...</p> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {Object.entries(groupedFeatures).map(([category, features]) => (
                  <div key={category}>
                    <h5 style={{ fontSize: '0.7rem', color: 'var(--dash-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.25rem' }}>
                      {category}
                    </h5>
                    <div className="admin-feature-grid">
                      {features.map(f => {
                        const isSelected = selectedFeatureIds.includes(f.id);
                        return (
                          <div 
                            key={f.id} 
                            onClick={() => toggleFeature(f.id)}
                            style={{ 
                              padding: '0.5rem 0.75rem', 
                              background: isSelected ? 'var(--accent-bg-subtle)' : 'var(--bg-subtle)', 
                              border: `1px solid ${isSelected ? 'var(--accent-1)' : 'var(--border-subtle)'}`,
                              borderRadius: 'var(--radius-sm)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <span style={{ fontSize: '0.75rem', fontWeight: isSelected ? 600 : 400, color: isSelected ? 'var(--accent-1)' : 'var(--text-main)' }}>{f.name}</span>
                            {isSelected && <Check size={14} color="var(--accent-1)" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '2rem' }}>
            <button type="button" className="danger-btn" onClick={onClose} style={{ flex: '1 1 140px' }}>
              Cancel
            </button>
            <button type="submit" className="submit-btn" style={{ flex: '1 1 140px', marginTop: 0 }}>
              {editingService ? 'Save Changes' : 'Create Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});
