import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  token: localStorage.getItem('cf_token') || null,
  user: JSON.parse(localStorage.getItem('cf_user')) || null,
  permissions: (() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('cf_permissions'));
      if (Array.isArray(parsed)) return {};
      return parsed || {};
    } catch {
      return {};
    }
  })(),
  clinic: JSON.parse(localStorage.getItem('cf_clinic')) || null,
  featureFlags: JSON.parse(localStorage.getItem('cf_feature_flags')) || {},
  theme: localStorage.getItem('cf_theme') || 'light'
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { token, user, permissions, clinic, featureFlags } = action.payload;
      state.token = token;
      state.user = user;
      state.permissions = permissions || {};
      state.clinic = clinic || null;
      state.featureFlags = featureFlags || {};
      
      localStorage.setItem('cf_token', token);
      localStorage.setItem('cf_user', JSON.stringify(user));
      localStorage.setItem('cf_permissions', JSON.stringify(state.permissions));
      if (clinic) {
        localStorage.setItem('cf_clinic', JSON.stringify(clinic));
      }
      localStorage.setItem('cf_feature_flags', JSON.stringify(state.featureFlags));
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.permissions = {};
      state.clinic = null;
      state.featureFlags = {};
      
      localStorage.removeItem('cf_token');
      localStorage.removeItem('cf_user');
      localStorage.removeItem('cf_permissions');
      localStorage.removeItem('cf_clinic');
      localStorage.removeItem('cf_feature_flags');
    },
    updateTheme(state, action) {
      state.theme = action.payload;
      localStorage.setItem('cf_theme', action.payload);
      document.documentElement.setAttribute('data-theme', action.payload);
    }
  }
});

export const { setCredentials, logout, updateTheme } = authSlice.actions;
export default authSlice.reducer;
