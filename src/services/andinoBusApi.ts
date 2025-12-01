import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { API_CONFIG, STORAGE_KEYS } from '../constants';
import { 
  ApiResponse, 
  LoginRequest, 
  LoginResponse, 
  ClientRegisterRequest,
  User,
  UpdateUserRequest,
  UpdatePasswordRequest,
  BuscarRutasRequest,
  BuscarRutasResponse,
  Viaje,
  DisponibilidadAsientos,
  Bus,
  Cooperativa,
  BusFichaResponse,
  CrearReservaRequest,
  Reserva,
  ReservaDetalleResponse,
  PagoTransferenciaRequest,
  EmitirBoletoRequest,
  Boleto,
  ConfiguracionResponse,
  Frecuencia
} from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

class AndinoBusApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para agregar el token automáticamente
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        
        // Si los datos son FormData, configurar el Content-Type correcto
        if (config.data instanceof FormData) {
          config.headers['Content-Type'] = 'multipart/form-data';
          console.log('📤 FormData detected - setting Content-Type to multipart/form-data');
        }
        
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Interceptor para manejar respuestas y errores
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expirado o inválido
          await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER_DATA]);
        }
        return Promise.reject(error);
      }
    );
  }

  // Método genérico para hacer peticiones
  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    endpoint: string,
    data?: any
  ): Promise<ApiResponse<T>> {
    try {
      console.log(`📡 Making ${method} request to:`, endpoint);
      console.log('📡 Request data type:', data instanceof FormData ? 'FormData' : typeof data);
      
      const response = await this.api.request<any>({
        method,
        url: endpoint,
        data,
      });
      
      console.log('✅ Request successful, status:', response.status);
      console.log('✅ Response data type:', typeof response.data);
      console.log('✅ Response data keys:', Object.keys(response.data || {}));
      console.log('✅ Full response.data:', JSON.stringify(response.data, null, 2));
      
      // Si la respuesta ya tiene el formato ApiResponse, devolverla como está
      if (response.data && response.data.status) {
        return response.data;
      }
      
      // Si la respuesta es directa (como el login), crear el wrapper ApiResponse
      return {
        status: 'success',
        mensaje: 'Operación exitosa',
        data: response.data
      } as ApiResponse<T>;
    } catch (error: any) {
      console.error('❌ Request failed with error:', error?.message);
      
      // Manejo de errores
      if (error.response?.data) {
        console.log('❌ Throwing error.response.data:', error.response.data);
        throw error.response.data;
      } else if (error.request) {
        console.log('❌ Throwing connection error');
        throw {
          status: 'error',
          mensaje: 'Error de conexión. Verifique su internet.',
          data: null,
        };
      } else {
        console.log('❌ Throwing unexpected error');
        throw {
          status: 'error',
          mensaje: 'Ha ocurrido un error inesperado.',
          data: null,
        };
      }
    }
  }

  // ==================== AUTENTICACIÓN ====================

  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    console.log('🔐 Intentando login con:', credentials.email);
    return this.request<LoginResponse>('POST', API_CONFIG.ENDPOINTS.LOGIN, credentials);
  }

  async register(data: ClientRegisterRequest): Promise<ApiResponse<null>> {
    console.log('📝 Registrando cliente:', data.email);
    return this.request<null>('POST', API_CONFIG.ENDPOINTS.REGISTER, data);
  }

  async logout(): Promise<ApiResponse<null>> {
    console.log('🚪 Cerrando sesión');
    return this.request<null>('POST', API_CONFIG.ENDPOINTS.LOGOUT, {});
  }

  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    console.log('🔑 Solicitud de recuperación de contraseña para:', email);
    return this.request<null>('POST', API_CONFIG.ENDPOINTS.FORGOT_PASSWORD, { email });
  }

  // ==================== USUARIO ====================

  async getUserMe(): Promise<ApiResponse<User>> {
    console.log('👤 Obteniendo datos del usuario actual');
    return this.request<User>('GET', API_CONFIG.ENDPOINTS.USER_ME);
  }

  async updateUserMe(data: UpdateUserRequest): Promise<ApiResponse<User>> {
    console.log('📝 Actualizando perfil del usuario');
    return this.request<User>('PUT', API_CONFIG.ENDPOINTS.USER_ME, data);
  }

  async updatePassword(data: UpdatePasswordRequest): Promise<ApiResponse<null>> {
    console.log('🔒 Cambiando contraseña del usuario');
    return this.request<null>('PATCH', API_CONFIG.ENDPOINTS.USER_ME + '/password', data);
  }

  // ==================== BÚSQUEDA DE RUTAS ====================

  async searchRoutes(params: BuscarRutasRequest): Promise<ApiResponse<BuscarRutasResponse>> {
    console.log('🔍 Buscando rutas:', params);
    const queryParams = new URLSearchParams({
      origen: params.origen,
      destino: params.destino,
    });
    
    const endpoint = `${API_CONFIG.ENDPOINTS.SEARCH_ROUTES}?${queryParams.toString()}`;
    
    try {
      const response = await this.request<BuscarRutasResponse>('GET', endpoint);
      
      // Si el backend responde pero no tiene rutas, usar datos mock
      if (response.status === 'success' && response.data && (!response.data.items || response.data.items.length === 0)) {
        console.log('⚠️ Backend sin rutas disponibles, usando datos de prueba para desarrollo');
        return this.getMockRoutes(params);
      }
      
      return response;
    } catch (error) {
      console.log('⚠️ Error en backend, usando datos de prueba para desarrollo');
      return this.getMockRoutes(params);
    }
  }

  // Método auxiliar para obtener rutas mock
  private getMockRoutes(params: BuscarRutasRequest): ApiResponse<BuscarRutasResponse> {
    return {
        status: 'success',
        mensaje: 'Rutas encontradas (modo desarrollo)',
        data: {
          items: [
            {
              frecuenciaId: 1,
              cooperativaId: 1,
              cooperativa: 'Cooperativa Loja',
              origen: params.origen,
              destino: params.destino,
              horaSalida: '06:00',
              duracionEstimada: '08:00',
              tipoViaje: 'directo',
              asientosPorTipo: {
                Normal: 32,
                VIP: 8
              },
              fecha: new Date().toISOString().split('T')[0]
            },
            {
              frecuenciaId: 2,
              cooperativaId: 2,
              cooperativa: 'Cooperativa Andina',
              origen: params.origen,
              destino: params.destino,
              horaSalida: '14:00',
              duracionEstimada: '07:30',
              tipoViaje: 'directo',
              asientosPorTipo: {
                Normal: 28,
                VIP: 12
              },
              fecha: new Date().toISOString().split('T')[0]
            },
            {
              frecuenciaId: 3,
              cooperativaId: 1,
              cooperativa: 'Trans Loja',
              origen: params.origen,
              destino: params.destino,
              horaSalida: '22:00',
              duracionEstimada: '07:45',
              tipoViaje: 'directo',
              asientosPorTipo: {
                Normal: 30,
                VIP: 10
              },
              fecha: new Date().toISOString().split('T')[0]
            },
            {
              frecuenciaId: 4,
              cooperativaId: 3,
              cooperativa: 'Flota Ambato',
              origen: params.origen,
              destino: params.destino,
              horaSalida: '09:30',
              duracionEstimada: '02:30',
              tipoViaje: 'directo',
              asientosPorTipo: {
                Normal: 35,
                VIP: 5
              },
              fecha: new Date().toISOString().split('T')[0]
            },
            {
              frecuenciaId: 5,
              cooperativaId: 3,
              cooperativa: 'Express Tungurahua',
              origen: params.origen,
              destino: params.destino,
              horaSalida: '16:45',
              duracionEstimada: '02:15',
              tipoViaje: 'directo',
              asientosPorTipo: {
                Normal: 30,
                VIP: 10
              },
              fecha: new Date().toISOString().split('T')[0]
            }
          ],
          total: 5,
          page: 0,
          size: 20
        }
      } as ApiResponse<BuscarRutasResponse>;
  }

  async getViajes(): Promise<ApiResponse<Viaje[]>> {
    console.log('🚌 Obteniendo viajes disponibles');
    return this.request<Viaje[]>('GET', API_CONFIG.ENDPOINTS.VIAJES);
  }

  async getViajesByDate(fecha: string): Promise<ApiResponse<any[]>> {
    console.log('📅 Obteniendo viajes por fecha:', fecha);
    const queryParams = new URLSearchParams({
      fecha,
      page: '0',
      size: '20'
    });
    const endpoint = `${API_CONFIG.ENDPOINTS.VIAJES_BY_DATE}?${queryParams.toString()}`;
    return this.request<any[]>('GET', endpoint);
  }

  async getViajeDisponibilidad(viajeId: number): Promise<ApiResponse<DisponibilidadAsientos>> {
    console.log('🪑 Obteniendo disponibilidad de asientos para viaje:', viajeId);
    const endpoint = API_CONFIG.ENDPOINTS.VIAJE_DISPONIBILIDAD.replace(':id', viajeId.toString());
    return this.request<DisponibilidadAsientos>('GET', endpoint);
  }

  async getViajeBus(viajeId: number): Promise<ApiResponse<BusFichaResponse>> {
    console.log('🚐 Obteniendo información del bus para viaje:', viajeId);
    const endpoint = API_CONFIG.ENDPOINTS.VIAJE_BUS.replace(':id', viajeId.toString());
    return this.request<BusFichaResponse>('GET', endpoint);
  }

  // ==================== RESERVAS ====================

  async createReservation(data: CrearReservaRequest): Promise<ApiResponse<Reserva>> {
    console.log('🎫 Creando nueva reserva:', data);
    
    try {
      const response = await this.request<Reserva>('POST', API_CONFIG.ENDPOINTS.RESERVAS, data);
      return response;
    } catch (error: any) {
      // Si el backend falla (viaje no encontrado, etc), crear reserva mock
      console.log('⚠️ Backend no disponible o viaje no existe, creando reserva mock');
      
      // Calcular precio basado en el tipo de asiento y cantidad
      const precioBase = data.precio || (data.tipoAsiento === 'VIP' ? 20 : 12.50);
      const precioTotal = data.asientos.length * precioBase;
      
      const mockReserva: Reserva = {
        id: Math.floor(Math.random() * 1000) + 100, // ID aleatorio
        viajeId: data.viajeId,
        usuarioId: '7', // Usuario mock
        tramoDestino: data.tramoDestino,
        asientos: data.asientos,
        tipoAsiento: data.tipoAsiento,
        precio: precioTotal,
        estado: 'pendiente',
        fechaCreacion: new Date().toISOString(),
        fechaExpiracion: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutos
        origen: data.origen || 'Quito', // Usar datos del viaje si están disponibles
        destino: data.destino || data.tramoDestino,
        fecha: data.fecha || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        horaSalida: data.horaSalida || '08:00',
        cooperativaNombre: data.cooperativaNombre || 'Cooperativa Demo',
      };

      return {
        status: 'success',
        mensaje: 'Reserva creada exitosamente (modo desarrollo)',
        data: mockReserva,
      };
    }
  }

  async getReservation(reservaId: number): Promise<ApiResponse<ReservaDetalleResponse>> {
    console.log('📋 Obteniendo detalles de reserva:', reservaId);
    const endpoint = API_CONFIG.ENDPOINTS.RESERVA_BY_ID.replace(':id', reservaId.toString());
    return this.request<ReservaDetalleResponse>('GET', endpoint);
  }

  async getMyReservations(): Promise<ApiResponse<Reserva[]>> {
    console.log('📋 Obteniendo mis reservas');
    try {
      return await this.request<Reserva[]>('GET', API_CONFIG.ENDPOINTS.RESERVAS);
    } catch (error) {
      console.log('⚠️ Backend sin reservas, usando datos de prueba');
      return {
        status: 'success',
        mensaje: 'Reservas encontradas (modo desarrollo)',
        data: [
          {
            id: 1,
            viajeId: 1,
            usuarioId: '7',
            estado: 'pendiente' as const,
            precio: 15.50,
            asientos: ['1A'],
            fechaCreacion: new Date().toISOString(),
            fechaExpiracion: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
            tipoAsiento: 'Normal',
            tramoDestino: 'Loja',
            origen: 'Quito',
            destino: 'Loja',
            fecha: new Date().toISOString().split('T')[0],
            horaSalida: '06:00',
            cooperativaNombre: 'Trans Loja'
          },
          {
            id: 2,
            viajeId: 2,
            usuarioId: '7',
            estado: 'pagado' as const,
            precio: 18.00,
            asientos: ['2B'],
            fechaCreacion: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            fechaExpiracion: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
            tipoAsiento: 'Normal',
            tramoDestino: 'Cuenca',
            origen: 'Guayaquil',
            destino: 'Cuenca',
            fecha: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            horaSalida: '14:00',
            cooperativaNombre: 'Cooperativa Andina'
          }
        ]
      } as ApiResponse<Reserva[]>;
    }
  }

  async cancelReservation(reservaId: number): Promise<ApiResponse<null>> {
    console.log('❌ Cancelando reserva:', reservaId);
    const endpoint = API_CONFIG.ENDPOINTS.RESERVA_BY_ID.replace(':id', reservaId.toString());
    return this.request<null>('DELETE', endpoint);
  }

  // ==================== PAGOS ====================

  async payWithTransfer(data: PagoTransferenciaRequest): Promise<ApiResponse<null>> {
    console.log('💳 Procesando pago por transferencia para reserva:', data.reservaId);
    
    // Crear FormData para el comprobante
    const formData = new FormData();
    formData.append('reservaId', data.reservaId.toString());
    
    if (data.monto) {
      formData.append('monto', data.monto.toString());
    }
    
    if (data.referencia) {
      formData.append('referencia', data.referencia);
    }
    
    // Manejar el comprobante de pago
    if (data.comprobante) {
      if (typeof data.comprobante === 'string') {
        // Es una URI de archivo en React Native
        const fileName = `comprobante-${Date.now()}.jpg`;
        formData.append('comprobante', {
          uri: data.comprobante,
          type: 'image/jpeg',
          name: fileName,
        } as any);
      } else {
        // Es un archivo File (web)
        formData.append('comprobante', data.comprobante);
      }
    }
    
    return this.request<null>('POST', API_CONFIG.ENDPOINTS.PAGO_TRANSFERENCIA, formData);
  }

  async payWithPayPal(data: { reservaId: number; monto: number; transactionId: string }): Promise<ApiResponse<null>> {
    console.log('💳 Procesando pago por PayPal para reserva:', data.reservaId);
    console.log('💳 Transaction ID:', data.transactionId);
    
    try {
      return await this.request<null>('POST', API_CONFIG.ENDPOINTS.PAGO_PAYPAL || '/pagos/paypal', {
        reservaId: data.reservaId,
        monto: data.monto,
        transactionId: data.transactionId,
      });
    } catch (error) {
      console.log('⚠️ Backend no disponible, simulando pago PayPal exitoso');
      // Modo desarrollo: simular pago exitoso
      return {
        status: 'success',
        mensaje: 'Pago PayPal registrado (modo desarrollo)',
        data: null,
      };
    }
  }

  // ==================== BOLETOS ====================

  async emitTicket(data: EmitirBoletoRequest): Promise<ApiResponse<Boleto>> {
    console.log('🎫 Emitiendo boleto para reserva:', data.reservaId);
    return this.request<Boleto>('POST', API_CONFIG.ENDPOINTS.BOLETOS_EMITIR, data);
  }

  async getTicketByCode(codigo: string): Promise<ApiResponse<Boleto>> {
    console.log('🔍 Consultando boleto por código:', codigo);
    const endpoint = API_CONFIG.ENDPOINTS.BOLETO_BY_CODIGO.replace(':codigo', codigo);
    return this.request<Boleto>('GET', endpoint);
  }

  async getMyTickets(): Promise<ApiResponse<Boleto[]>> {
    console.log('🎫 Obteniendo mis boletos');
    try {
      return await this.request<Boleto[]>('GET', API_CONFIG.ENDPOINTS.BOLETOS_EMITIR + '/mis-boletos');
    } catch (error) {
      console.log('⚠️ Backend sin boletos, usando datos de prueba');
      return {
        status: 'success',
        mensaje: 'Boletos encontrados (modo desarrollo)',
        data: [
          {
            codigo: 'ABCD1234',
            reservaId: 2,
            estado: 'emitido' as const,
            qr: 'https://example.com/qr/ABCD1234',
            origen: 'Guayaquil',
            destino: 'Cuenca',
            fecha: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            horaSalida: '14:00',
            asientos: ['2B'],
            cooperativaNombre: 'Cooperativa Andina',
            precio: 18.00
          },
          {
            codigo: 'EFGH5678',
            reservaId: 3,
            estado: 'usado' as const,
            qr: 'https://example.com/qr/EFGH5678',
            origen: 'Quito',
            destino: 'Ambato',
            fecha: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            horaSalida: '10:00',
            asientos: ['3A'],
            cooperativaNombre: 'Trans Loja',
            precio: 8.50
          }
        ]
      } as ApiResponse<Boleto[]>;
    }
  }

  // ==================== CONFIGURACIÓN ====================

  async getConfiguration(): Promise<ApiResponse<ConfiguracionResponse>> {
    console.log('⚙️ Obteniendo configuración del sistema');
    return this.request<ConfiguracionResponse>('GET', API_CONFIG.ENDPOINTS.CONFIGURACION);
  }

  // ==================== MÉTODOS AUXILIARES ====================

  // Obtener headers con autorización
  getAuthHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
    };
  }

  // Verificar si hay conexión
  async checkConnection(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/health`, {
        method: 'GET',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  }

  // Método para limpiar cache y datos almacenados
  async clearCache(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.TOKEN,
        STORAGE_KEYS.USER_DATA,
        STORAGE_KEYS.SEARCH_HISTORY,
        STORAGE_KEYS.FAVORITE_ROUTES,
      ]);
      console.log('🧹 Cache limpiado exitosamente');
    } catch (error) {
      console.error('❌ Error limpiando cache:', error);
    }
  }

  // Método para guardar búsquedas frecuentes
  async saveSearchToHistory(search: BuscarRutasRequest): Promise<void> {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
      let history: BuscarRutasRequest[] = historyJson ? JSON.parse(historyJson) : [];
      
      // Evitar duplicados
      history = history.filter(item => 
        !(item.origen === search.origen && 
          item.destino === search.destino)
      );
      
      // Agregar al principio y mantener solo los últimos 10
      history.unshift(search);
      history = history.slice(0, 10);
      
      await AsyncStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history));
      console.log('💾 Búsqueda guardada en historial');
    } catch (error) {
      console.error('❌ Error guardando búsqueda en historial:', error);
    }
  }

  // Método para obtener historial de búsquedas
  async getSearchHistory(): Promise<BuscarRutasRequest[]> {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
      return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
      console.error('❌ Error obteniendo historial de búsquedas:', error);
      return [];
    }
  }

  // Método para guardar rutas favoritas
  async saveFavoriteRoute(route: Frecuencia): Promise<void> {
    try {
      const favoritesJson = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITE_ROUTES);
      let favorites: Frecuencia[] = favoritesJson ? JSON.parse(favoritesJson) : [];
      
      // Evitar duplicados
      if (!favorites.find(fav => fav.id === route.id)) {
        favorites.push(route);
        await AsyncStorage.setItem(STORAGE_KEYS.FAVORITE_ROUTES, JSON.stringify(favorites));
        console.log('⭐ Ruta guardada en favoritos');
      }
    } catch (error) {
      console.error('❌ Error guardando ruta en favoritos:', error);
    }
  }

  // Método para obtener rutas favoritas
  async getFavoriteRoutes(): Promise<Frecuencia[]> {
    try {
      const favoritesJson = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITE_ROUTES);
      return favoritesJson ? JSON.parse(favoritesJson) : [];
    } catch (error) {
      console.error('❌ Error obteniendo rutas favoritas:', error);
      return [];
    }
  }
}

// Exportar instancia única
export const andinoBusApi = new AndinoBusApiService();
export default andinoBusApi;
