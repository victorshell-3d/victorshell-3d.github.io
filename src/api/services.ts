import { apiClient } from './client';

export const adminApi = {
  getUsers: () => apiClient.get('/admin/users'),
  updateUserRole: (id: string | number, role: string) => apiClient.patch(`/admin/users/${id}/role`, { role }),
  getFeatures: () => apiClient.get('/admin/features'),
  getServices: () => apiClient.get('/admin/services'),
  createService: (data: { name: string; description?: string; type: 'INTERNAL' | 'EXTERNAL_API'; isActive?: boolean; feature_ids?: string[] }) => 
    apiClient.post('/admin/services', data),
  updateService: (id: string | number, data: { name?: string; description?: string; type?: 'INTERNAL' | 'EXTERNAL_API'; isActive?: boolean; feature_ids?: string[] }) =>
    apiClient.put(`/admin/services/${id}`, data),
  deleteService: (id: string | number) => apiClient.delete(`/admin/services/${id}`),
  getPlans: () => apiClient.get('/admin/plans'),
  createPlan: (data: { name: string; monthlyPrice?: number; yearlyPrice?: number; oneTimePrice?: number; trialDays?: number; services: { id: string; featureLimits?: Record<string, number> }[]; isActive?: boolean }) =>
    apiClient.post('/admin/plans', data),
  updatePlan: (id: string | number, data: { name?: string; monthlyPrice?: number; yearlyPrice?: number; oneTimePrice?: number; trialDays?: number; services?: { id: string; featureLimits?: Record<string, number> }[]; isActive?: boolean }) =>
    apiClient.put(`/admin/plans/${id}`, data),
  deletePlan: (id: string | number) => apiClient.delete(`/admin/plans/${id}`),
  syncPlans: () => apiClient.post('/admin/plans/sync'),
  approveRefund: (subscriptionId: string | number) => apiClient.post(`/admin/subscriptions/${subscriptionId}/approve-refund`),
  processRefund: (subscriptionId: string | number) => apiClient.post(`/admin/subscriptions/${subscriptionId}/approve-refund`),
  cancelSubscription: (subscriptionId: string | number) => apiClient.post(`/admin/subscriptions/${subscriptionId}/cancel`),
  getAnalytics: () => apiClient.get('/admin/analytics'),
};

export const publicApi = {
  getPlans: () => apiClient.get('/public/plans'),
  getServices: () => apiClient.get('/public/services'),
};

export interface VerifySubscriptionPaymentPayload {
  plan_id: string | number;
  cycle: string;
  parent_subscription_id?: string | number;
  razorpay_order_id?: string;
  razorpay_subscription_id?: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export const userApi = {
  getMyServices: () => apiClient.get('/user/my-services'),
  getInvoices: () => apiClient.get('/user/invoices'),
  downloadInvoice: (id: string | number) => apiClient.get(`/user/invoices/${id}/download`, { responseType: 'blob' }),
  updateProfile: (data: { name: string; email: string }) => apiClient.put('/user/profile', data),
  changePassword: (data: { current_password: string; new_password: string; new_password_confirmation: string }) => apiClient.put('/user/password', data),
  deleteAccount: (data: { password: string }) => apiClient.delete('/user/account', { data }),
  generateApiKey: (domains: string[], subscription_id: number) => apiClient.post('/user/api-keys/generate', { domains, subscription_id }),
  deleteApiKey: (keyId: string | number) => apiClient.delete(`/user/api-keys/${keyId}`),
  createSubscriptionOrder: (planId: number, cycle: string) => apiClient.post('/user/subscriptions/order', { plan_id: planId, cycle }),
  verifySubscriptionPayment: (paymentData: VerifySubscriptionPaymentPayload) => apiClient.post('/user/subscriptions/verify', paymentData),
  activateTrial: (planId: number) => apiClient.post('/user/subscriptions/trial', { plan_id: planId }),
  createExtraSeatOrder: (subscriptionId: string | number) => 
    apiClient.post(`/user/subscriptions/${subscriptionId}/extra-seat/order`),
  removeExtraSeat: (subscriptionId: string | number) => 
    apiClient.post(`/user/subscriptions/${subscriptionId}/extra-seat/remove`),
  cancelSubscription: (subscriptionId: string | number) => apiClient.post(`/user/subscriptions/${subscriptionId}/cancel`),
  requestRefund: (subscriptionId: string | number) => apiClient.post(`/user/subscriptions/${subscriptionId}/refund`),
};
