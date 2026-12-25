import React, { useEffect, useState } from 'react';
import { adminApi } from '../../../api/services';
import { getErrorMessage } from '../../../utils/errors';

interface AdminUserSubscription {
  id: number;
  status: string;
  plan?: {
    id?: string | number;
    name?: string;
  } | null;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
  subscriptions?: AdminUserSubscription[];
}

export const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const response = await adminApi.getUsers();
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Define the async loader inside the effect to satisfy react-hooks/set-state-in-effect.
    // fetchUsers() is kept as a named function for the manual refresh button and post-action reloads.
    const load = async () => {
      try {
        const response = await adminApi.getUsers();
        setUsers(response.data.users || []);
      } catch (error) {
        console.error('Failed to fetch users', error);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const handleCancelSubscription = async (userId: number, subId: number) => {
    if (!window.confirm('Are you sure you want to cancel this subscription immediately?')) return;
    try {
      await adminApi.cancelSubscription(subId);
      fetchUsers();
    } catch (err: unknown) {
      alert('Failed to cancel subscription: ' + getErrorMessage(err, 'Unknown error', true));
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', color: 'var(--text-main)' }}>Loading users...</div>;
  }

  return (
    <div className="dashboard-settings">
      <div className="settings-header">
        <h1 className="glitch" data-text="USER MANAGEMENT">USER MANAGEMENT</h1>
        <p>Manage users, roles, and subscriptions</p>
      </div>

      <div className="settings-card">
        <div className="admin-toolbar">
          <h3 style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>Registered Users</h3>
          <button
            type="button"
            onClick={fetchUsers}
            className="admin-link-btn"
            title="Refresh Data"
          >
            Refresh List
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Active Plan</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => {
                return (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`admin-pill ${user.role === 'SUPER_ADMIN' ? 'admin-pill--warning' : ''}`}>
                      {user.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Customer'}
                    </span>
                  </td>
                  <td>
                    {user.subscriptions && user.subscriptions.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {user.subscriptions.map((sub: AdminUserSubscription) => (
                          <div key={sub.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ 
                              color: sub.status === 'active' ? 'var(--status-success-text)' : sub.status === 'refund_requested' ? 'var(--status-warning-text)' : 'var(--text-muted)',
                              fontWeight: 600
                            }}>
                              {sub.plan?.name || 'Unknown Plan'}
                            </span>
                            <span
                              className={`admin-pill ${sub.status === 'active' ? 'admin-pill--success' : sub.status === 'refund_requested' ? 'admin-pill--warning' : ''}`}
                              style={{ fontSize: '0.65rem', textTransform: 'uppercase' }}
                            >
                              {sub.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span style={{ color: 'var(--dash-muted)' }}>None</span>
                    )}
                  </td>
                  <td>
                    {user.subscriptions && user.subscriptions.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {user.subscriptions.map((sub: AdminUserSubscription) => (
                          <div key={sub.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                            {sub.status === 'refund_requested' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!window.confirm(`Approve and issue Razorpay refund for ${sub.plan?.name || 'this plan'}?`)) return;
                                  try {
                                    await adminApi.processRefund(sub.id);
                                    alert('Refund issued & license revoked successfully!');
                                    fetchUsers();
                                  } catch (err: unknown) {
                                    alert('Failed to process refund: ' + getErrorMessage(err, 'Unknown error', true));
                                  }
                                }}
                                style={{
                                  background: 'var(--status-warning-bg)',
                                  color: 'var(--status-warning-text)',
                                  border: '1px solid var(--status-warning-border)',
                                  padding: '0.3rem 0.65rem',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '0.75rem',
                                  fontWeight: 600
                                }}
                              >
                                Approve Refund
                              </button>
                            )}
                            {['active', 'trialing'].includes(sub.status) && (
                              <button
                                type="button"
                                onClick={() => handleCancelSubscription(user.id, sub.id)}
                                style={{
                                  background: 'var(--status-error-bg)',
                                  color: 'var(--status-error-text)',
                                  border: '1px solid var(--status-error-border)',
                                  padding: '0.3rem 0.65rem',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '0.75rem',
                                  fontWeight: 600
                                }}
                              >
                                Revoke
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </td>
                </tr>
              )})}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--dash-muted)' }}>
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
