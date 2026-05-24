export const environment = {
  production: true,
  apiUrl: 'https://api.soundwave.com/api',
  
  // Token configuration
  token: {
    storageKey: 'sw_token',
    userStorageKey: 'sw_user'
  },
  
  // API endpoints
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      logout: '/auth/logout'
    }
  }
};
