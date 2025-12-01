// Tipos de usuario según el backend AndinoBus
export type UserRole = 'CLIENTE' | 'OFICINISTA' | 'COOPERATIVA' | 'ADMIN';

// Tipos de respuesta de la API
export interface ApiResponse<T = any> {
  status: 'success' | 'error';
  mensaje: string;
  data: T;
}

// Tipo de respuesta de login
export interface LoginResponse {
  token: string;
}

// Datos del usuario decodificados del JWT
export interface UserData {
  sub: string;  // ID del usuario (estándar JWT)
  email: string;
  role: UserRole;
  nombres?: string;
  apellidos?: string;
  telefono?: string;
  exp: number;
  iat?: number; // Issued at (opcional)
}

// Datos para login
export interface LoginRequest {
  email: string;
  password: string;
}

// Datos para registro de cliente
export interface ClientRegisterRequest {
  email: string;
  password: string;
  nombres: string;
  apellidos: string;
  telefono?: string;
}

// ==================== TIPOS PARA TRANSPORTE ANDINOBUS ====================

// Cooperativa de transporte
export interface Cooperativa {
  id: number;
  nombre: string;
  ruc?: string;
  logoUrl?: string;
  activo: boolean;
}

// Frecuencia/Ruta de viaje
export interface Frecuencia {
  id: number;
  cooperativaId: number;
  origen: string;
  destino: string;
  horaSalida: string; // HH:mm
  duracionEstimadaMin: number;
  diasOperacion?: string;
  activa: boolean;
  cooperativaNombre?: string;
  precio?: number;
}

// Parada intermedia
export interface Parada {
  id: number;
  frecuenciaId: number;
  ciudad: string;
  orden: number;
  horaEstimada?: string; // HH:mm
}

// Bus
export interface Bus {
  id: number;
  cooperativaId: number;
  numeroInterno?: string;
  placa: string;
  chasisMarca?: string;
  carroceriaMarca?: string;
  fotoUrl?: string;
  activo: boolean;
}

// Viaje (información dinámica basada en frecuencia)
export interface Viaje {
  id: number;
  frecuenciaId: number;
  fecha: string; // YYYY-MM-DD
  horaSalida: string; // HH:mm
  origen: string;
  destino: string;
  cooperativaNombre: string;
  duracionEstimadaMin: number;
  precio: number;
  asientosDisponibles: number;
  asientosTotal: number;
  tipoViaje?: string; // Nuevo campo del backend
  asientosPorTipo?: {
    Normal: number;
    VIP: number;
  }; // Nuevo campo del backend
  bus?: Bus;
}

// Búsqueda de rutas
export interface BuscarRutasRequest {
  origen: string;
  destino: string;
}

// Disponibilidad de asientos
export interface DisponibilidadAsientos {
  asientosDisponibles: string[]; // ["1A", "1B", "2A", etc.]
  asientosOcupados: string[];
  precioNormal: number;
  precioVip?: number;
  tiposAsiento: TipoAsiento[];
}

// Tipo de asiento
export interface TipoAsiento {
  tipo: string; // "Normal", "VIP", "Cama"
  precio: number;
  disponibles: number;
}

// ==================== RESERVAS Y BOLETOS ====================

// Crear reserva
export interface CrearReservaRequest {
  viajeId: number;
  tramoDestino: string;
  asientos: string[]; // ["1A", "2B"]
  tipoAsiento: string; // "Normal", "VIP"
  // Campos opcionales para fallback mock (cuando backend no disponible)
  origen?: string;
  destino?: string;
  fecha?: string;
  horaSalida?: string;
  cooperativaNombre?: string;
  precio?: number;
}

// Reserva
export interface Reserva {
  id: number;
  viajeId: number;
  usuarioId: string;
  tramoDestino: string;
  asientos: string[];
  tipoAsiento: string;
  precio: number;
  estado: 'pendiente' | 'pagado' | 'cancelado' | 'caducado';
  fechaCreacion: string;
  fechaExpiracion: string;
  // Datos del viaje
  origen?: string;
  destino?: string;
  fecha?: string;
  horaSalida?: string;
  cooperativaNombre?: string;
}

// Pago por transferencia
export interface PagoTransferenciaRequest {
  reservaId: number;
  monto?: number;
  referencia?: string;
  comprobante?: File | string; // Para React Native será la URI
}

// Boleto
export interface Boleto {
  codigo: string; // Código único de 8 chars
  reservaId: number;
  estado: 'emitido' | 'usado' | 'anulado';
  qr: string; // Código QR
  // Información del viaje
  origen?: string;
  destino?: string;
  fecha?: string;
  horaSalida?: string;
  asientos?: string[];
  precio?: number;
  cooperativaNombre?: string;
}

// Emitir boleto
export interface EmitirBoletoRequest {
  reservaId: number;
}

// Context de autenticación para app de transporte
export interface AuthContextType {
  user: UserData | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

// ==================== TIPOS GENERALES ====================

// Usuario del sistema de transporte
export interface User {
  id: string;
  nombres: string;
  apellidos: string;
  email: string;
  role: UserRole;
  telefono?: string;
  activo: boolean;
  fechaRegistro: string;
}

// Respuesta paginada
export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

// Parámetros de paginación
export interface PaginationParams {
  page?: number;
  size?: number;
  sort?: string;
}

// Datos para actualizar perfil de usuario
export interface UpdateUserRequest {
  nombres?: string;
  apellidos?: string;
  email?: string;
  telefono?: string;
}

// Datos para cambiar contraseña
export interface UpdatePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ==================== VERIFICACIÓN DE EMAIL ====================
export interface EmailVerificationRequest {
  email: string;
  verificationCode: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

// ==================== CONFIGURACIÓN DEL SISTEMA ====================
export interface ConfiguracionResponse {
  logoUrl?: string;
  colorPrimario: string;
  colorSecundario: string;
  facebook?: string;
  instagram?: string;
  soporteEmail: string;
  soporteTelefono: string;
}

// ==================== RESPUESTAS ESPECÍFICAS DE LA API ====================

// Item de ruta devuelto por el backend
export interface RutaItem {
  frecuenciaId: number;
  cooperativaId: number;
  cooperativa: string;
  origen: string;
  destino: string;
  horaSalida: string;
  duracionEstimada: string;
  tipoViaje: string;
  asientosPorTipo: {
    Normal: number;
    VIP: number;
  };
  fecha: string;
}

// Respuesta de búsqueda de rutas (según el backend real)
export interface BuscarRutasResponse {
  items: RutaItem[];
  total: number;
  page: number;
  size: number;
}

// Respuesta de información del bus
export interface BusFichaResponse {
  bus: Bus;
  cooperativa: Cooperativa;
}

// Respuesta de detalles de reserva
export interface ReservaDetalleResponse extends Reserva {
  viaje: Viaje;
  paradas: Parada[];
}

// Navegación para App de Transporte
export type RootStackParamList = {
  // Autenticación
  Login: undefined;
  ClientRegister: undefined;
  EmailVerification: { email: string };
  ForgotPassword: undefined;
  
  // Cliente - Pantallas principales
  Home: undefined;
  Profile: undefined;
  
  // Búsqueda y reserva
  SearchRoutes: undefined;
  RouteResults: { 
    origen: string; 
    destino: string; 
    fecha: string; 
  };
  TripDetails: { 
    viaje: Viaje; 
  };
  SeatSelection: { 
    viaje: Viaje; 
    disponibilidad: DisponibilidadAsientos; 
  };
  ReservationSummary: { 
    reserva: Reserva; 
  };
  Payment: { 
    reservaId: number;
    reserva?: Reserva; // Datos completos de la reserva (opcional)
  };
  
  // Boletos y viajes
  MyTickets: undefined;
  TicketDetail: { 
    boleto: Boleto; 
  };
  MyReservations: undefined;
  ReservationDetail: { 
    reservaId: number; 
  };
  
  // Configuración
  Settings: undefined;
  Help: undefined;
  About: undefined;
};
