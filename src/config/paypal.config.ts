/**
 * Configuración de PayPal
 * 
 * ⚠️⚠️⚠️ IMPORTANTE ⚠️⚠️⚠️
 * Las credenciales actuales son DE EJEMPLO y NO FUNCIONAN.
 * Debes obtener tus propias credenciales de PayPal.
 * 
 * 📖 Ver guía completa en: COMO_OBTENER_CREDENCIALES_PAYPAL.md
 * 
 * PASOS RÁPIDOS:
 * 1. Ve a: https://developer.paypal.com/
 * 2. Inicia sesión o crea cuenta
 * 3. Dashboard → My Apps & Credentials
 * 4. Pestaña "Sandbox"
 * 5. Clic en "Create App"
 * 6. Copia tu CLIENT_ID y CLIENT_SECRET
 * 7. Reemplaza las credenciales abajo
 */

export const PAYPAL_CONFIG = {
  // ✅ Credenciales de Sandbox Configuradas - App: AndinoBus
  // Credenciales de Sandbox (DESARROLLO)
  // Obtenidas de: https://developer.paypal.com/
  CLIENT_ID: 'AZhOqpbEFNP4I-8cOcyUM2Xj0yhCTI0m-aFrzrNIpvuY7bIequ1hppB-ogcm2SCtEuKZIyM8-a7DXF4z',
  CLIENT_SECRET: 'ELEwd-fud7xaV76xCmYZ1r5DIWiAOWR4q7Ql46rKBLgxWv05BYk3aBWiL-Ftqf92w8ZaWwoTeXDLeA8g',
  
  // Entorno
  ENVIRONMENT: 'sandbox' as 'sandbox' | 'production',
  
  // Moneda
  CURRENCY: 'USD',
  
  // URLs según entorno
  BASE_URL: {
    sandbox: 'https://api-m.sandbox.paypal.com',
    production: 'https://api-m.paypal.com',
  },
};

// Obtener URL base según entorno
export const getPayPalBaseURL = () => {
  return PAYPAL_CONFIG.BASE_URL[PAYPAL_CONFIG.ENVIRONMENT];
};
