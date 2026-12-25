import { makeAutoObservable, runInAction } from 'mobx';
import { publicApi } from '../api/services';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'theme';
let themeListenersAttached = false;

const getInitialTheme = (): ThemeMode => {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    const domTheme = document.documentElement.getAttribute('data-theme');
    if (domTheme === 'light' || domTheme === 'dark') {
      return domTheme;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'dark';
};

const applyThemeToDocument = (mode: ThemeMode) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (root.getAttribute('data-theme') !== mode) {
    root.setAttribute('data-theme', mode);
  }
  if (root.style.colorScheme !== mode) {
    root.style.colorScheme = mode;
  }
};

export interface PlanServiceItem {
  id: string | number;
  name: string;
  description?: string | null;
  features?: string[];
  featureLimits?: Record<string, number>;
}

export interface Service {
  id: string | number;
  name: string;
  description: string;
  features: string[];
  highlights: string[];
}

export interface Plan {
  id: string | number;
  name: string;
  monthlyPrice: number | null;
  yearlyPrice: number | null;
  oneTimePrice: number | null;
  trialDays: number;
  trial_days?: number;
  isActive?: boolean;
  features?: string[] | null;
  highlights: string[] | null;
  services: PlanServiceItem[];
}

class AppStore {
  theme: ThemeMode = getInitialTheme();
  audioMuted: boolean = true;
  mobileMenuOpen: boolean = false;
  
  // Public Data
  services: Service[] = [];
  plans: Plan[] = [];
  isPublicDataLoading: boolean = false;
  publicDataFetched: boolean = false;

  // Configurator state
  primaryAccent: string = '#00f2fe';
  shieldColor: string = '#002eff';
  rotationSpeed: number = 1.0;
  complexity: number = 3;
  hologramEnabled: boolean = true;
  levitationEnabled: boolean = true;

  constructor() {
    makeAutoObservable(this);
    this.initTheme();
  }

  initTheme = () => {
    if (typeof window === 'undefined') return;

    const initial = getInitialTheme();
    this.theme = initial;
    applyThemeToDocument(initial);

    if (themeListenersAttached) return;
    themeListenersAttached = true;

    window.addEventListener('storage', (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY && (event.newValue === 'light' || event.newValue === 'dark')) {
        const nextTheme = event.newValue as ThemeMode;
        runInAction(() => {
          this.theme = nextTheme;
        });
        applyThemeToDocument(nextTheme);
      }
    });

    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(() => {
        const attr = document.documentElement.getAttribute('data-theme');
        if ((attr === 'light' || attr === 'dark') && attr !== this.theme) {
          runInAction(() => {
            this.theme = attr;
          });
          document.documentElement.style.colorScheme = attr;
        }
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    }
  };

  setTheme = (mode: ThemeMode) => {
    this.theme = mode;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage write errors
    }
    applyThemeToDocument(mode);
  };

  toggleTheme = () => {
    this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
  };

  toggleAudio = () => {
    this.audioMuted = !this.audioMuted;
  };

  toggleMobileMenu = () => {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  };

  setPrimaryAccent = (color: string) => {
    this.primaryAccent = color;
  };

  setShieldColor = (color: string) => {
    this.shieldColor = color;
  };

  setRotationSpeed = (speed: number) => {
    this.rotationSpeed = speed;
  };

  setComplexity = (complexity: number) => {
    this.complexity = complexity;
  };

  toggleHologram = () => {
    this.hologramEnabled = !this.hologramEnabled;
  };

  toggleLevitation = () => {
    this.levitationEnabled = !this.levitationEnabled;
  };

  private publicDataPromise: Promise<void> | null = null;

  fetchPublicData = async () => {
    if (this.publicDataFetched) return;
    if (this.publicDataPromise) return this.publicDataPromise;

    this.publicDataPromise = (async () => {
      try {
        runInAction(() => {
          this.isPublicDataLoading = true;
        });

        const [servicesRes, plansRes] = await Promise.all([
          publicApi.getServices(),
          publicApi.getPlans()
        ]);

        runInAction(() => {
          this.services = servicesRes.data.services;
          this.plans = plansRes.data.plans;
          this.publicDataFetched = true;
        });
      } catch (err) {
        console.error('Failed to fetch public data', err);
      } finally {
        runInAction(() => {
          this.isPublicDataLoading = false;
        });
        this.publicDataPromise = null;
      }
    })();

    return this.publicDataPromise;
  };
}

export const appStore = new AppStore();
