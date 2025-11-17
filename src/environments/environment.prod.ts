/**
 * Production environment configuration
 */
export const environment = {
  production: true,
  qikApi: {
    baseUrl: 'http://localhost:5213/api/qik',
    token: undefined as string | undefined
  }
};
