/**
 * Servicio para integración con PayPal
 * Maneja autenticación, creación de órdenes y captura de pagos
 */

import axios from 'axios';
import { PAYPAL_CONFIG, getPayPalBaseURL } from '../config/paypal.config';

/**
 * Convierte string a base64 (compatible con React Native)
 */
const btoa = (str: string): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  
  for (let i = 0; i < str.length; i += 3) {
    const a = str.charCodeAt(i);
    const b = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
    const c = i + 2 < str.length ? str.charCodeAt(i + 2) : 0;
    
    const bitmap = (a << 16) | (b << 8) | c;
    
    output += chars.charAt((bitmap >> 18) & 63);
    output += chars.charAt((bitmap >> 12) & 63);
    output += chars.charAt(i + 1 < str.length ? (bitmap >> 6) & 63 : 64);
    output += chars.charAt(i + 2 < str.length ? bitmap & 63 : 64);
  }
  
  return output;
};

/**
 * Obtiene token de acceso OAuth de PayPal
 */
export const getPayPalAccessToken = async (): Promise<string> => {
  try {
    const auth = btoa(
      `${PAYPAL_CONFIG.CLIENT_ID}:${PAYPAL_CONFIG.CLIENT_SECRET}`
    );

    const response = await axios({
      method: 'post',
      url: `${getPayPalBaseURL()}/v1/oauth2/token`,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${auth}`,
      },
      data: 'grant_type=client_credentials',
    });

    return response.data.access_token;
  } catch (error: any) {
    console.error('Error obteniendo token de PayPal:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw new Error('No se pudo autenticar con PayPal');
  }
};

/**
 * Crea una orden de pago en PayPal
 */
export const createPayPalOrder = async (amount: number): Promise<string> => {
  try {
    const accessToken = await getPayPalAccessToken();

    const response = await axios({
      method: 'post',
      url: `${getPayPalBaseURL()}/v2/checkout/orders`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      data: {
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: PAYPAL_CONFIG.CURRENCY,
              value: amount.toFixed(2),
            },
            description: 'Pago de boleto de bus - AndinoBus',
          },
        ],
        application_context: {
          return_url: 'andinobus://payment/success',
          cancel_url: 'andinobus://payment/cancel',
        },
      },
    });

    // Buscar el link de aprobación
    const approvalUrl = response.data.links.find(
      (link: any) => link.rel === 'approve'
    );

    if (!approvalUrl) {
      throw new Error('No se encontró URL de aprobación');
    }

    return approvalUrl.href;
  } catch (error: any) {
    console.error('Error creando orden de PayPal:', error.response?.data || error);
    throw new Error('No se pudo crear la orden de pago');
  }
};

/**
 * Captura el pago después de que el usuario apruebe
 */
export const capturePayPalOrder = async (orderId: string): Promise<any> => {
  try {
    const accessToken = await getPayPalAccessToken();

    const response = await axios({
      method: 'post',
      url: `${getPayPalBaseURL()}/v2/checkout/orders/${orderId}/capture`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Accept': 'application/json',
      },
      data: {}, // PayPal requiere un body vacío, no undefined
    });

    console.log('✅ Respuesta de captura de PayPal:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error capturando pago de PayPal:', error.response?.data || error);
    console.error('❌ Status:', error.response?.status);
    console.error('❌ Headers enviados:', error.config?.headers);
    throw new Error('No se pudo procesar el pago');
  }
};

/**
 * Extrae el orderId de una URL de PayPal
 */
export const extractOrderId = (url: string): string | null => {
  // Intentar extraer de parámetro 'token'
  let match = url.match(/token=([A-Z0-9]+)/i);
  if (match) {
    console.log('📋 OrderId extraído de token:', match[1]);
    return match[1];
  }
  
  // Intentar extraer de parámetro 'paymentId' 
  match = url.match(/paymentId=([A-Z0-9]+)/i);
  if (match) {
    console.log('📋 OrderId extraído de paymentId:', match[1]);
    return match[1];
  }
  
  // Intentar extraer de la ruta /checkoutnow?token=
  match = url.match(/checkoutnow\?token=([A-Z0-9]+)/i);
  if (match) {
    console.log('📋 OrderId extraído de checkoutnow:', match[1]);
    return match[1];
  }
  
  console.log('⚠️ No se pudo extraer OrderId de URL:', url);
  return null;
};
