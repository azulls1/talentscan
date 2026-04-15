export const environment = {
  production: true,
  get API_URL(): string {
    // In production, the API URL comes from the same domain or a configured proxy
    // Update this with your actual Railway/Render deployment URL
    return (window as any).__API_URL__ || 'https://talentscan-api.iagentek.com.mx/api/linkedin';
  }
};
