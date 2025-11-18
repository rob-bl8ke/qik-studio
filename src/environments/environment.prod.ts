/**
 * Production environment configuration
 */
export const environment = {
  production: true,
  qikApi: {
    baseUrl: 'https://localhost:7212/api/qik',
    token: undefined as string | undefined
  }
};
