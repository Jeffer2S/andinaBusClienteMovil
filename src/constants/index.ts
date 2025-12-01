import Constants from 'expo-constants';

// Configuración de la API para AndinoBus
export const API_CONFIG = {
  BASE_URL: Constants.expoConfig?.extra?.BASE_URL || 'http://localhost:8080/api', // Cambiar según el backend
  // BASE_URL: 'http://10.0.2.2:8080/api', // Para emulador Android usa 10.0.2.2
  
  ENDPOINTS: {
    // ==================== AUTENTICACIÓN ====================
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    // ==================== USUARIO ====================
    USER_ME: '/users/me',
    
    // ==================== BÚSQUEDA Y VIAJES ====================
    SEARCH_ROUTES: '/rutas/buscar',
    VIAJES: '/viajes',
    VIAJES_BY_DATE: '/viajes', // GET /viajes?fecha=YYYY-MM-DD
    VIAJE_DISPONIBILIDAD: '/viajes/:id/disponibilidad',
    VIAJE_BUS: '/viajes/:id/bus',
    
    // ==================== RESERVAS ====================
    RESERVAS: '/reservas',
    RESERVA_BY_ID: '/reservas/:id',
    
    // ==================== PAGOS ====================
    PAGO_TRANSFERENCIA: '/pagos/transferencia',
    PAGO_PAYPAL: '/pagos/paypal',
    
    // ==================== BOLETOS ====================
    BOLETOS_EMITIR: '/boletos/emitir',
    BOLETO_BY_CODIGO: '/boletos/:codigo',
    
    // ==================== CONFIGURACIÓN ====================
    CONFIGURACION: '/configuracion',
  },
  TIMEOUT: 10000,
};

// Colores del tema - AndinoBus (manteniendo esquema similar)
export const COLORS = {
  primary: '#0052CC',      // Azul principal del sistema de transporte
  secondary: '#36B37E',    // Verde secundario para acciones
  accent: '#4ECDC4',       // Verde agua para acentos
  success: '#00875A',      // Verde para éxito
  warning: '#FFAB00',      // Naranja para advertencias
  error: '#DE350B',        // Rojo para errores
  
  // Grises y neutros
  white: '#FFFFFF',        // Blanco
  background: '#F8F9FA',   // Fondo principal claro
  surface: '#FFFFFF',      // Superficie de cards/modales
  cardBackground: '#FAFBFC', // Fondo de cards
  lightGray: '#E1E8ED',    // Gris claro
  text: '#2C3E50',         // Texto principal oscuro
  textSecondary: '#7F8C8D', // Texto secundario gris
  textLight: '#BDC3C7',    // Texto claro
  border: '#E1E8ED',       // Bordes suaves
  inputBorder: '#D1D9E6',  // Bordes de inputs
  
  // Gradientes
  gradientStart: '#4A90E2',
  gradientEnd: '#357ABD',
  
  // Estados
  disabled: '#95A5A6',
  placeholder: '#A0AEC0',
  
  // Sombras
  shadow: 'rgba(0, 0, 0, 0.1)',
  shadowDark: 'rgba(0, 0, 0, 0.2)',
};

// Tamaños de fuente
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Espaciado
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Mensajes de error y éxito para AndinoBus
export const ERROR_MESSAGES = {
  // Errores generales
  NETWORK_ERROR: 'Error de conexión. Verifique su internet.',
  INVALID_CREDENTIALS: 'Email o contraseña incorrectos.',
  GENERIC_ERROR: 'Ha ocurrido un error inesperado.',
  
  // Validaciones de campos
  EMAIL_REQUIRED: 'El email es requerido.',
  PASSWORD_REQUIRED: 'La contraseña es requerida.',
  NOMBRES_REQUIRED: 'Los nombres son requeridos.',
  APELLIDOS_REQUIRED: 'Los apellidos son requeridos.',
  TELEFONO_REQUIRED: 'El teléfono es requerido.',
  INVALID_EMAIL: 'El email no es válido.',
  PASSWORD_MIN_LENGTH: 'La contraseña debe tener al menos 6 caracteres.',
  
  // Búsqueda y reservas
  ORIGEN_REQUIRED: 'Debe seleccionar un origen.',
  DESTINO_REQUIRED: 'Debe seleccionar un destino.',
  FECHA_REQUIRED: 'Debe seleccionar una fecha.',
  ASIENTOS_REQUIRED: 'Debe seleccionar al menos un asiento.',
  RESERVATION_EXPIRED: 'Su reserva ha expirado. Debe crear una nueva.',
  NO_ROUTES_FOUND: 'No se encontraron rutas para la búsqueda.',
  NO_SEATS_AVAILABLE: 'No hay asientos disponibles para este viaje.',
  
  // Pagos
  PAYMENT_FAILED: 'Error al procesar el pago.',
  INVALID_PAYMENT_METHOD: 'Método de pago no válido.',
  COMPROBANTE_REQUIRED: 'Debe adjuntar el comprobante de pago.',
  
  // Boletos
  TICKET_NOT_FOUND: 'Boleto no encontrado.',
  TICKET_ALREADY_USED: 'Este boleto ya ha sido utilizado.',
  INVALID_TICKET_CODE: 'Código de boleto inválido.',
  
  // Usuario y perfil
  USER_UPDATE_SUCCESS: 'Perfil actualizado correctamente.',
  PASSWORD_UPDATE_SUCCESS: 'Contraseña actualizada correctamente.',
  RESERVATION_SUCCESS: 'Reserva creada exitosamente.',
  PAYMENT_SUCCESS: 'Pago procesado correctamente.',
  TICKET_EMITTED: 'Boleto emitido correctamente.',
};

// Claves para AsyncStorage
export const STORAGE_KEYS = {
  TOKEN: '@andinobus_token',
  USER_DATA: '@andinobus_user_data',
  SEARCH_HISTORY: '@andinobus_search_history',
  FAVORITE_ROUTES: '@andinobus_favorite_routes',
};

// Constantes para la aplicación
export const APP_CONFIG = {
  RESERVATION_TIMEOUT: 15, // minutos
  MIN_TICKET_CODE_LENGTH: 6,
  DEFAULT_PAGE_SIZE: 20,
  MAX_SEARCH_RESULTS: 100,
};
