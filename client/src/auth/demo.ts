// Shared demo account with sample data, so visitors can explore without signing up.
// Override at build time with VITE_DEMO_EMAIL / VITE_DEMO_PASSWORD.
export const DEMO_EMAIL: string = import.meta.env.VITE_DEMO_EMAIL || 'diag11230@example.com';
export const DEMO_PASSWORD: string = import.meta.env.VITE_DEMO_PASSWORD || 'Passw0rd!23';
