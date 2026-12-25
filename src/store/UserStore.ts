import { makeAutoObservable, runInAction } from 'mobx';
import { userApi } from '../api/services';

export interface Service {
  id: string | number;
  name: string;
  description: string | null;
  type: 'INTERNAL' | 'EXTERNAL_API';
}

export interface ApiKey {
  id: string | number;
  key: string;
  allowed_domains: string[];
}

export interface Subscription {
  id: string | number;
  status: string;
  plan: {
    id: string | number;
    name: string;
    services: Service[];
  };
  seats?: number;
  is_extra_seat?: boolean;
  parent_subscription_id?: string | number | null;
  auto_renew?: boolean;
  revocation_count?: number;
  created_at?: string;
  current_period_end?: string | null;
}

export interface Invoice {
  id: number;
  amount: number;
  currency: string;
  status: string;
  description: string;
  created_at: string;
  razorpay_order_id: string | null;
}

class UserStore {
  services: Service[] = [];
  apiKeys: ApiKey[] = [];
  subscriptions: Subscription[] = [];
  invoices: Invoice[] = [];
  isLoading: boolean = false;
  error: string | null = null;
  
  private dataPromise: Promise<void> | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  fetchMyData = async (force: boolean = false) => {
    if ((this.services.length > 0 || this.apiKeys.length > 0 || this.subscriptions.length > 0) && !force) return;
    if (this.dataPromise && !force) return this.dataPromise;

    this.dataPromise = (async () => {
      try {
        runInAction(() => {
          this.isLoading = true;
          this.error = null;
        });

        const res = await userApi.getMyServices();
        
        const fetchedSubscriptions: Subscription[] = res.data.subscriptions;
        const apiKeys: ApiKey[] = res.data.apiKeys;
        
        // Flatten services from all active subscriptions
        const allServices: Service[] = [];
        const seenServiceIds = new Set();
        
        fetchedSubscriptions.forEach(sub => {
          const isActiveOrTrial = sub.status === 'active' || sub.status === 'trialing';
          if (isActiveOrTrial && sub.plan && sub.plan.services) {
            sub.plan.services.forEach(s => {
              if (!seenServiceIds.has(s.id)) {
                allServices.push(s);
                seenServiceIds.add(s.id);
              }
            });
          }
        });

        const invoicesRes = await userApi.getInvoices();
        const fetchedInvoices: Invoice[] = invoicesRes.data;

        runInAction(() => {
          this.services = allServices;
          this.apiKeys = apiKeys;
          this.subscriptions = fetchedSubscriptions;
          this.invoices = fetchedInvoices;
        });

      } catch (err: unknown) {
        console.error('Failed to fetch user data', err);
        runInAction(() => {
          this.error = 'Failed to fetch services. You might not have an active subscription.';
        });
      } finally {
        runInAction(() => {
          this.isLoading = false;
          this.dataPromise = null;
        });
      }
    })();

    return this.dataPromise;
  };

  clear() {
    this.services = [];
    this.apiKeys = [];
    this.subscriptions = [];
    this.invoices = [];
    this.error = null;
  }
}

export const userStore = new UserStore();
