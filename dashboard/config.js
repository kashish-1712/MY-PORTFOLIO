/**
 * Dashboard Configuration & API Credentials
 */
const CONFIG = {
    // Supabase Credentials
    SUPABASE_URL: 'https://ytjacamtdemczpvzygqf.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0amFjYW10ZGVtY3pwdnp5Z3FmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzOTc5ODIsImV4cCI6MjEwMDk3Mzk4Mn0.e3lTLqnuo62fs_ccDAcnenotQx7rUbE5KSn64jVpO4E',
    
    // REST API Base Endpoint
    get REST_BASE_URL() {
        return `${this.SUPABASE_URL}/rest/v1`;
    },

    // UI Configuration Defaults
    PAGINATION: {
        DEFAULT_PAGE_SIZE: 10,
        PAGE_SIZE_OPTIONS: [10, 25, 50, 100]
    },

    // Sales Target Defaults per salesperson (Monthly)
    SALES_TARGET_DEFAULT: 5000, // $5,000 per salesperson monthly target

    // Theme Colors
    COLORS: {
        PRIMARY_ORANGE: '#FF5500',
        PRIMARY_ORANGE_HOVER: '#E04B00',
        ORANGE_LIGHT: 'rgba(255, 85, 0, 0.12)',
        DARK_CARD: '#111218',
        DARK_CARD_SURFACE: '#181A22',
        DARK_TEXT: '#FFFFFF',
        MUTED_TEXT: '#8F95B2',
        BORDER_DARK: 'rgba(255, 255, 255, 0.08)',
        WHITE: '#FFFFFF',
        BG_LIGHT: '#F4F5F9',
        SUCCESS: '#00C853',
        DANGER: '#FF3D00',
        INFO: '#29B6F6',
        CHART_GRADIENT_START: 'rgba(255, 85, 0, 0.4)',
        CHART_GRADIENT_STOP: 'rgba(255, 85, 0, 0.0)'
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}