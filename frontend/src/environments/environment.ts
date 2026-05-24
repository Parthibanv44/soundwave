export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  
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
