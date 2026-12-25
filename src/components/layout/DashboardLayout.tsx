import React, { useState, useEffect, useMemo } from 'react';
import { Outlet, Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { authStore } from '../../store/auth/AuthStore';
import { appStore, type ThemeMode } from '../../store/AppStore';
import { ThemeProvider, createTheme, CssBaseline, Box, Drawer, AppBar, Toolbar, List, Typography, Divider, IconButton, ListItem, ListItemButton, ListItemIcon, ListItemText, Avatar, Tooltip, useMediaQuery } from '@mui/material';
import { Dashboard, VpnKey, CreditCard, Settings as SettingsIcon, Menu as MenuIcon, Logout, Layers, Analytics, People, LightMode, DarkMode } from '@mui/icons-material';

const drawerWidth = 240;

const createDashboardTheme = (mode: ThemeMode) => {
  const isDark = mode === 'dark';
  const borderSubtle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.10)';
  const borderStrong = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.18)';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#ec4899' : '#db2777',
        light: '#f472b6',
        dark: '#be185d',
        contrastText: '#ffffff',
      },
      secondary: {
        main: isDark ? '#8b5cf6' : '#7c3aed',
        light: '#a78bfa',
        dark: '#6d28d9',
        contrastText: '#ffffff',
      },
      success: {
        main: isDark ? '#10b981' : '#059669',
      },
      warning: {
        main: isDark ? '#f59e0b' : '#d97706',
      },
      error: {
        main: isDark ? '#ef4444' : '#dc2626',
      },
      info: {
        main: isDark ? '#3b82f6' : '#2563eb',
      },
      background: {
        default: isDark ? '#050507' : '#F8FAFC',
        paper: isDark ? '#0C0E14' : '#FFFFFF',
      },
      text: {
        primary: isDark ? '#F8FAFC' : '#0F172A',
        secondary: isDark ? '#94A3B8' : '#475569',
      },
      divider: borderSubtle,
    },
    typography: {
      fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
      fontSize: 13,
      h1: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 800, fontSize: '2rem' },
      h2: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: '1.75rem' },
      h3: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: '1.5rem' },
      h4: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: '1.25rem' },
      h5: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600, fontSize: '1.1rem' },
      h6: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600, fontSize: '1rem' },
      button: { fontFamily: '"Space Mono", monospace', fontWeight: 600, textTransform: 'none' },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? '#050507' : '#F8FAFC',
            color: isDark ? '#F8FAFC' : '#0F172A',
            transition: 'background-color 250ms cubic-bezier(0.16, 1, 0.3, 1), color 250ms cubic-bezier(0.16, 1, 0.3, 1)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            padding: '6px 14px',
            minWidth: 0,
            borderRadius: 10,
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          size: 'small',
        },
      },
      MuiSelect: {
        defaultProps: {
          size: 'small',
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: borderStrong,
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(15, 23, 42, 0.32)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: {
            padding: '16px !important',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: isDark ? 'rgba(12, 14, 20, 0.72)' : 'rgba(255, 255, 255, 0.88)',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(15, 23, 42, 0.10)'}`,
            borderRadius: 16,
            boxShadow: isDark
              ? 'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 12px 32px rgba(0, 0, 0, 0.38)'
              : '0 8px 24px -4px rgba(15, 23, 42, 0.07), 0 1px 3px rgba(15, 23, 42, 0.04)',
            backdropFilter: 'blur(16px)',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor: isDark ? '#0C0E14' : '#FFFFFF',
            border: `1px solid ${borderStrong}`,
            borderRadius: 16,
            boxShadow: isDark
              ? '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
              : '0 20px 44px -10px rgba(15, 23, 42, 0.18)',
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.03)',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${borderSubtle}`,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
            backgroundColor: isDark ? 'rgba(12, 14, 20, 0.92)' : 'rgba(255, 255, 255, 0.94)',
            backdropFilter: 'blur(24px)',
            borderRight: `1px solid ${borderSubtle}`,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: isDark ? 'rgba(12, 14, 20, 0.74)' : 'rgba(255, 255, 255, 0.84)',
            color: isDark ? '#F8FAFC' : '#0F172A',
            backdropFilter: 'blur(20px)',
            borderBottom: `1px solid ${borderSubtle}`,
            boxShadow: 'none',
            minHeight: '56px',
          },
        },
      },
      MuiToolbar: {
        styleOverrides: {
          root: {
            minHeight: '56px !important',
          },
        },
      },
    },
  });
};

export const DashboardLayout = observer(() => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme } = appStore;
  const isDark = theme === 'dark';
  const muiTheme = useMemo(() => createDashboardTheme(theme), [theme]);
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));

  useEffect(() => {
    document.body.classList.add('dashboard-body');
    return () => {
      document.body.classList.remove('dashboard-body');
    };
  }, []);

  const handleLogout = () => {
    authStore.logout();
    navigate('/login');
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const isSuperAdmin = authStore.user?.role === 'SUPER_ADMIN';

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <Dashboard /> },
    { name: 'API Keys', path: '/dashboard/api-keys', icon: <VpnKey /> },
    { name: 'Billing & Subscriptions', path: '/dashboard/subscriptions', icon: <CreditCard /> },
    { name: 'Settings', path: '/dashboard/settings', icon: <SettingsIcon /> },
    { name: 'Plans', path: '/dashboard/plans', icon: <Layers /> },
  ];

  const adminItems = isSuperAdmin ? [
    { name: 'License Manager', path: '/dashboard/admin/license-manager', icon: <VpnKey /> },
    { name: 'Admin Analytics', path: '/dashboard/admin/analytics', icon: <Analytics /> },
    { name: 'Admin Services', path: '/dashboard/admin/services', icon: <Layers /> },
    { name: 'Admin Plans', path: '/dashboard/admin/plans', icon: <CreditCard /> },
    { name: 'Admin Users', path: '/dashboard/admin/users', icon: <People /> },
    { name: 'Neural Auditor', path: '/dashboard/admin/auditor', icon: <Analytics /> },
    { name: 'Billing Sandbox', path: '/dashboard/sandbox', icon: <CreditCard /> },
  ] : [];

  const renderNavItem = (item: { name: string; path: string; icon: React.ReactNode }) => {
    const active = location.pathname === item.path;
    return (
      <ListItem key={item.path} disablePadding sx={{ mb: 0.75 }}>
        <ListItemButton
          component={RouterLink}
          to={item.path}
          onClick={isMobile ? handleDrawerToggle : undefined}
          sx={{
            borderRadius: 2,
            backgroundColor: active ? 'var(--accent-bg-subtle)' : 'transparent',
            borderLeft: active ? '3px solid var(--accent-1)' : '3px solid transparent',
            transition: 'background-color 150ms ease, border-color 150ms ease',
            '&:hover': {
              backgroundColor: active ? 'var(--accent-bg-subtle)' : 'var(--surface-hover)',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 38, color: active ? 'var(--accent-1)' : 'text.secondary' }}>
            {item.icon}
          </ListItemIcon>
          <ListItemText
            primary={item.name}
            primaryTypographyProps={{
              fontWeight: active ? 600 : 500,
              fontSize: '0.875rem',
              color: active ? 'text.primary' : 'text.secondary',
            }}
          />
        </ListItemButton>
      </ListItem>
    );
  };

  const drawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{ display: 'flex', alignItems: 'center', px: 2.5, py: 1 }}>
        <Typography
          component={RouterLink}
          to="/"
          variant="h6"
          sx={{
            fontWeight: 800,
            letterSpacing: 2,
            textDecoration: 'none',
            background: 'linear-gradient(90deg, var(--accent-pink), var(--accent-purple))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          VICTORSHELL
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1.5, py: 2 }}>
        {navItems.map(renderNavItem)}
      </List>

      {adminItems.length > 0 && (
        <>
          <Divider sx={{ my: 1, mx: 2 }} />
          <Typography variant="overline" sx={{ px: 3, color: 'text.secondary', fontWeight: 700, letterSpacing: 1 }}>
            Super Admin
          </Typography>
          <List sx={{ px: 1.5, pt: 0.5 }}>
            {adminItems.map(renderNavItem)}
          </List>
        </>
      )}

      <Box sx={{ flexGrow: 1 }} />
      <Divider />
      <Box sx={{ p: 1.5 }}>
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              borderRadius: 2,
              color: 'text.secondary',
              '&:hover': {
                backgroundColor: 'var(--status-error-bg)',
                color: 'var(--status-error-text)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38, color: 'inherit' }}>
              <Logout />
            </ListItemIcon>
            <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 500, fontSize: '0.875rem' }} />
          </ListItemButton>
        </ListItem>
      </Box>
    </Box>
  );

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <Box
        sx={{
          display: 'flex',
          minHeight: '100vh',
          position: 'relative',
          overflowX: 'hidden',
          bgcolor: 'background.default',
          color: 'text.primary',
        }}
      >
        <Box
          className="bg-glow"
          sx={{
            position: 'absolute',
            width: 600,
            height: 600,
            borderRadius: '50%',
            filter: 'blur(120px)',
            zIndex: 0,
            opacity: isDark ? 0.35 : 0.12,
            top: -200,
            left: -200,
            background: 'radial-gradient(circle, var(--accent-1), transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <Box
          className="bg-glow-2"
          sx={{
            position: 'absolute',
            width: 600,
            height: 600,
            borderRadius: '50%',
            filter: 'blur(120px)',
            zIndex: 0,
            opacity: isDark ? 0.35 : 0.12,
            bottom: '20%',
            right: -200,
            background: 'radial-gradient(circle, var(--accent-2), transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <AppBar
          position="fixed"
          sx={{
            width: { sm: `calc(100% - ${drawerWidth}px)` },
            ml: { sm: `${drawerWidth}px` },
            zIndex: 10,
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { sm: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            <Box sx={{ flexGrow: 1 }} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Tooltip title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                <IconButton
                  onClick={appStore.toggleTheme}
                  aria-label="Toggle Dark/Light Mode"
                  size="small"
                  sx={{
                    width: 34,
                    height: 34,
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)'}`,
                    bgcolor: 'var(--bg-subtle)',
                    color: 'text.primary',
                    '&:hover': {
                      bgcolor: 'var(--surface-hover)',
                      borderColor: 'var(--accent-1)',
                    },
                  }}
                >
                  {isDark ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
                </IconButton>
              </Tooltip>
              <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, fontSize: '0.875rem', fontWeight: 700 }}>
                {authStore.user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </Avatar>
              <Typography variant="body2" sx={{ fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
                {authStore.user?.name || 'User'}
              </Typography>
            </Box>
          </Toolbar>
        </AppBar>

        <Box
          component="nav"
          sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 }, zIndex: 20 }}
          aria-label="dashboard navigation"
        >
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{
              keepMounted: true,
            }}
            sx={{
              display: { xs: 'block', sm: 'none' },
              '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
            }}
          >
            {drawer}
          </Drawer>
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', sm: 'block' },
              '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
            }}
            open
          >
            {drawer}
          </Drawer>
        </Box>

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            p: { xs: 2, sm: 3, md: 4 },
            width: { sm: `calc(100% - ${drawerWidth}px)` },
            zIndex: 1,
            position: 'relative',
          }}
        >
          <Toolbar />
          <Outlet />
        </Box>
      </Box>
    </ThemeProvider>
  );
});
