import { observer } from 'mobx-react-lite';
import { useState, useEffect } from 'react';
import { adminApi } from '../../../api/services';
import { getErrorMessage } from '../../../utils/errors';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { adminStore } from '../../../store/AdminStore';
import type { Plan } from '../../../store/AdminStore';
import { FeatureID, FEATURE_METADATA } from '../../../constants/features';

import { useNavigate } from 'react-router-dom';

export const AdminPlans = observer(() => {
  const navigate = useNavigate();
  const { plans, isLoading } = adminStore;

  const [showDisabled, setShowDisabled] = useState(true);

  useEffect(() => {
    adminStore.fetchPlans();
    adminStore.fetchServices();
    adminStore.fetchGlobalFeatures();
  }, []);

  const handleAddNew = () => {
    navigate('/dashboard/admin/plans/new');
  };

  const handleEditClick = (p: Plan) => {
    navigate(`/dashboard/admin/plans/${p.id}/edit`);
  };

  const handleDelete = async (id: string | number) => {
    if (!window.confirm("Are you sure you want to delete this plan?")) return;
    try {
      await adminApi.deletePlan(id);
      adminStore.fetchPlans(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefresh = () => {
    adminStore.fetchPlans(true);
    adminStore.fetchServices(true);
    adminStore.fetchGlobalFeatures(true);
  };

  return (
    <div className="dashboard-settings">
      <div className="settings-header">
        <h1 className="glitch" data-text="ACCESS PLANS">PLANS</h1>
        <p>Configure subscription plans and VST Matrix access</p>
      </div>

      <div className="settings-card">
        <div className="admin-toolbar">
          <div className="admin-toolbar-actions" style={{ gap: '1rem' }}>
            <h3 style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>Subscription Plans</h3>
            <div className="admin-toolbar-actions">
              <button
                type="button"
                onClick={handleRefresh}
                className="admin-link-btn"
              >REFRESH</button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await adminApi.syncPlans();
                    if (res.data?.plans) {
                      adminStore.setPlans(res.data.plans);
                    }
                    alert(res.data?.message || 'Razorpay plan synchronization complete.');
                  } catch (err: unknown) {
                    alert('Sync failed: ' + getErrorMessage(err, 'Unknown error', true));
                  }
                }}
                style={{
                  background: 'var(--status-success-bg)',
                  border: '1px solid var(--status-success-border)',
                  color: 'var(--status-success-text)',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '0.35rem 0.7rem',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                SYNC WITH RAZORPAY
              </button>

              <button
                type="button"
                onClick={() => setShowDisabled(!showDisabled)}
                className="admin-filter-btn"
              >
                {showDisabled ? 'HIDE DISABLED' : 'SHOW DISABLED'}
              </button>
            </div>
          </div>
          <button type="button" className="submit-btn" onClick={handleAddNew} style={{ width: 'auto', padding: '0.55rem 1.1rem', marginTop: 0 }}>
            <Plus size={18} /> Add Plan
          </button>
        </div>

        {isLoading && plans.length === 0 ? (
          <p className="glitch" data-text="DECRYPTING ACCESS TIERS...">DECRYPTING ACCESS TIERS...</p>
        ) : (
          <div className="admin-plans-grid">
            {plans.map(p => (
              <div key={p.id} className="admin-item-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-main)' }}>{p.name}</h4>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--accent-1)', fontWeight: 700 }}>${p.monthlyPrice}/mo</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--dash-muted)' }}>•</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--accent-2)', fontWeight: 600 }}>${p.oneTimePrice} Lifetime</span>
                      </div>
                      <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <span style={{ fontSize: '0.7rem', color: p.razorpay_monthly_plan_id ? 'var(--status-success-text)' : 'var(--status-error-text)', fontFamily: 'var(--font-mono)' }}>
                          RP Monthly: {p.razorpay_monthly_plan_id || 'Not Synced'}
                        </span>
                        {p.yearlyPrice && (
                          <span style={{ fontSize: '0.7rem', color: p.razorpay_yearly_plan_id ? 'var(--status-success-text)' : 'var(--status-error-text)', fontFamily: 'var(--font-mono)' }}>
                            RP Yearly: {p.razorpay_yearly_plan_id || 'Not Synced'}
                          </span>
                        )}
                      </div>
                    </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" onClick={() => handleEditClick(p)} className="admin-icon-btn" aria-label={`Edit ${p.name}`}><Edit2 size={14} /></button>
                    <button type="button" onClick={() => handleDelete(p.id)} className="admin-icon-btn admin-icon-btn--danger" aria-label={`Delete ${p.name}`}><Trash2 size={14} /></button>
                  </div>
                </div>

                <div style={{ flex: 1, maxHeight: '340px', overflowY: 'auto' }} className="custom-scrollbar">
                  {p.services.map(s => {
                    const featureIds = s.features || [];
                    if (featureIds.length === 0) return null;

                    // SORT: Active features first, then Disabled
                    const sortedFeatures = [...featureIds].sort((a, b) => {
                      const limitA = s.featureLimits?.[a] === 0 ? 1 : 0;
                      const limitB = s.featureLimits?.[b] === 0 ? 1 : 0;
                      return limitA - limitB;
                    });

                    return (
                      <div key={s.id} style={{ marginBottom: '1.25rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.25rem' }}>
                          {s.name}
                        </div>
                        
                        <div style={{ paddingLeft: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          {sortedFeatures.map(fid => {
                            const limit = s.featureLimits?.[fid];
                            const isUnlimited = limit === -1 || limit === 'unlimited' || limit === undefined;
                            const isDisabled = limit === 0;
                            
                            if (isDisabled && !showDisabled) return null;

                            const meta = FEATURE_METADATA[fid as FeatureID];

                            return (
                              <div key={fid} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', opacity: isDisabled ? 0.55 : 1 }}>
                                <span style={{ color: isDisabled ? 'var(--dash-muted)' : 'var(--text-secondary)', textDecoration: isDisabled ? 'line-through' : 'none' }}>
                                  {meta ? meta.name : fid}
                                </span>
                                {isUnlimited ? (
                                  <span style={{ color: 'var(--status-success-text)', fontWeight: 700, fontSize: '0.65rem' }}>UNLIMITED</span>
                                ) : isDisabled ? (
                                  <span style={{ color: 'var(--status-error-text)', fontWeight: 700, fontSize: '0.65rem' }}>DISABLED</span>
                                ) : (
                                  <span className="admin-pill admin-pill--accent" style={{ fontSize: '0.6rem' }}>{limit} UNITS</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
