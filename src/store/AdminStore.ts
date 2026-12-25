import { makeAutoObservable, runInAction } from 'mobx';
import { adminApi } from '../api/services';

export interface Service {
  id: string | number;
  name: string;
  description: string | null;
  type: 'INTERNAL' | 'EXTERNAL_API';
  features: string[]; // technical IDs
  isActive: boolean;
  createdAt: string;
  featureLimits?: Record<string, number>;
}

export interface Feature {
  id: string;
  name: string;
  category: string | null;
}

export interface Plan {
  id: string | number;
  name: string;
  monthlyPrice: number | null;
  yearlyPrice: number | null;
  oneTimePrice: number | null;
  trialDays: number;
  highlights: string[] | null;
  services: Service[];
  razorpay_monthly_plan_id?: string | null;
  razorpay_yearly_plan_id?: string | null;
}

export interface User {
  id: string | number;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'CUSTOMER';
}

class AdminStore {
  services: Service[] = [];
  plans: Plan[] = [];
  users: User[] = [];
  globalFeatures: Feature[] = [];
  
  isLoading: boolean = false;
  
  private servicesPromise: Promise<void> | null = null;
  private plansPromise: Promise<void> | null = null;
  private usersPromise: Promise<void> | null = null;
  private featuresPromise: Promise<void> | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  fetchGlobalFeatures = async (force: boolean = false) => {
    if (this.globalFeatures.length > 0 && !force) return;
    if (this.featuresPromise) return this.featuresPromise;

    this.featuresPromise = (async () => {
      try {
        runInAction(() => { this.isLoading = true; });
        const res = await adminApi.getFeatures();
        runInAction(() => {
          this.globalFeatures = res.data.features;
        });
      } catch (err) {
        console.error('Failed to fetch admin features', err);
      } finally {
        runInAction(() => { this.isLoading = false; });
        this.featuresPromise = null;
      }
    })();

    return this.featuresPromise;
  };

  fetchServices = async (force: boolean = false) => {
    if (this.services.length > 0 && !force) return;
    if (this.servicesPromise) return this.servicesPromise;

    this.servicesPromise = (async () => {
      try {
        runInAction(() => { this.isLoading = true; });
        const res = await adminApi.getServices();
        runInAction(() => {
          this.services = res.data.services;
        });
      } catch (err) {
        console.error('Failed to fetch admin services', err);
      } finally {
        runInAction(() => { this.isLoading = false; });
        this.servicesPromise = null;
      }
    })();

    return this.servicesPromise;
  };

  fetchPlans = async (force: boolean = false) => {
    if (this.plans.length > 0 && !force) return;
    if (this.plansPromise) return this.plansPromise;

    this.plansPromise = (async () => {
      try {
        runInAction(() => { this.isLoading = true; });
        const res = await adminApi.getPlans();
        runInAction(() => {
          this.plans = res.data.plans;
        });
      } catch (err) {
        console.error('Failed to fetch admin plans', err);
      } finally {
        runInAction(() => { this.isLoading = false; });
        this.plansPromise = null;
      }
    })();

    return this.plansPromise;
  };

  fetchUsers = async (force: boolean = false) => {
    if (this.users.length > 0 && !force) return;
    if (this.usersPromise) return this.usersPromise;

    this.usersPromise = (async () => {
      try {
        runInAction(() => { this.isLoading = true; });
        const res = await adminApi.getUsers();
        runInAction(() => {
          this.users = res.data.users;
        });
      } catch (err) {
        console.error('Failed to fetch admin users', err);
      } finally {
        runInAction(() => { this.isLoading = false; });
        this.usersPromise = null;
      }
    })();

    return this.usersPromise;
  };

  setPlans(plans: Plan[]) {
    runInAction(() => {
      this.plans = plans;
    });
  }

  // Clear data (e.g. on logout)
  clear() {
    this.services = [];
    this.plans = [];
    this.users = [];
    this.globalFeatures = [];
  }
}

export const adminStore = new AdminStore();
