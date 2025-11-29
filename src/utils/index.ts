import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import { UserData } from '../types';

// ==================== VALIDACIONES ====================

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validación avanzada de contraseñas según el backend
export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  strength: number; // 0-100
}

export const validateAdvancedPassword = (password: string): PasswordValidationResult => {
  const errors: string[] = [];
  
  // Regexes para validaciones
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  
  // Validaciones según el backend
  if (password.length < 8) {
    errors.push('Mínimo 8 caracteres');
  }
  if (password.length > 128) {
    errors.push('Máximo 128 caracteres');
  }
  if (!hasLowercase) {
    errors.push('Al menos una letra minúscula');
  }
  if (!hasUppercase) {
    errors.push('Al menos una letra mayúscula');
  }
  if (!hasNumber) {
    errors.push('Al menos un número');
  }
  if (!hasSpecialChar) {
    errors.push('Al menos un carácter especial');
  }
  
  // Calcular fortaleza (0-100)
  let strength = 0;
  if (password.length >= 8) strength += 20;
  if (hasLowercase) strength += 20;
  if (hasUppercase) strength += 20;
  if (hasNumber) strength += 20;
  if (hasSpecialChar) strength += 20;
  
  return {
    isValid: errors.length === 0,
    errors,
    strength
  };
};

// Validación simple para compatibilidad
export const validatePassword = (password: string): boolean => {
  return validateAdvancedPassword(password).isValid;
};

// Validaciones de longitud de campos
export const validateFieldLength = (value: string, maxLength: number, fieldName: string): string | null => {
  if (value.length > maxLength) {
    return `${fieldName} no puede tener más de ${maxLength} caracteres`;
  }
  return null;
};

// Validación de email con longitud
export const validateAdvancedEmail = (email: string): string | null => {
  if (!email.trim()) {
    return 'El email es requerido';
  }
  
  if (email.length > 100) {
    return 'El email no puede tener más de 100 caracteres';
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'El formato del email no es válido';
  }
  
  return null;
};

export const validateRequired = (value: string): boolean => {
  return value.trim().length > 0;
};

// Validación para nombres (solo letras, espacios, acentos y caracteres especiales del español)
export const validateName = (name: string): string | null => {
  if (!name.trim()) {
    return 'Este campo es requerido';
  }
  
  // Regex que acepta letras (incluye acentos y ñ), espacios y guiones
  const nameRegex = /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s\-']+$/;
  
  if (!nameRegex.test(name)) {
    return 'Solo se permiten letras, espacios, guiones y apostrofes';
  }
  
  return null;
};

// Función que filtra los caracteres no válidos para nombres
export const filterNameInput = (input: string): string => {
  // Solo permitir letras (incluye acentos y ñ), espacios, guiones y apostrofes
  return input.replace(/[^a-zA-ZÀ-ÿ\u00f1\u00d1\s\-']/g, '');
};

// ==================== JWT UTILITIES ====================

export const decodeJWT = (token: string): UserData | null => {
  try {
    console.log('🔍 Intentando decodificar token...');
    console.log('🔍 Token type:', typeof token);
    console.log('🔍 Token length:', token?.length);
    
    if (!token || typeof token !== 'string') {
      console.error('❌ Token inválido o no es string');
      return null;
    }
    
    const decoded = jwtDecode<UserData>(token);
    console.log('✅ Token decodificado exitosamente:', decoded);
    return decoded;
  } catch (error) {
    console.error('❌ Error decodificando JWT:', error);
    console.error('❌ Token que falló:', token);
    return null;
  }
};

export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = decodeJWT(token);
    if (!decoded) {
      // Si no es un JWT válido, asumir que no expira (token simple)
      return false;
    }
    
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch {
    // Si hay error decodificando, asumir que no expira (token simple)
    return false;
  }
};

// ==================== STORAGE UTILITIES ====================

export const setStorageItem = async (key: string, value: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.error('Error guardando en storage:', error);
  }
};

export const getStorageItem = async (key: string): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(key);
  } catch (error) {
    console.error('Error leyendo de storage:', error);
    return null;
  }
};

export const removeStorageItem = async (key: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error('Error removiendo de storage:', error);
  }
};

export const clearStorage = async (): Promise<void> => {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.error('Error limpiando storage:', error);
  }
};

// ==================== FORMATTERS ====================

export const formatName = (firstName: string, lastName: string): string => {
  return `${firstName.trim()} ${lastName.trim()}`;
};

export const capitalizeFirst = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

// ==================== ERROR HANDLING ====================

export const getErrorMessage = (error: any): string => {
  if (error?.mensaje) {
    return error.mensaje;
  }
  
  if (error?.message) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return 'Ha ocurrido un error inesperado';
};

// ==================== LOADING STATE ====================

export const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// ==================== ROLE UTILITIES ANDINOBUS ====================

export const isCliente = (role: string): boolean => {
  return role === 'CLIENTE';
};

// Alias para compatibilidad con App.tsx
export const isClient = (role: string): boolean => {
  return role === 'CLIENTE';
};

export const isOficiNista = (role: string): boolean => {
  return role === 'OFICINISTA';
};

// Alias para compatibilidad con App.tsx
export const isEmployee = (role: string): boolean => {
  return role === 'OFICINISTA';
};

export const isCooperativa = (role: string): boolean => {
  return role === 'COOPERATIVA';
};

export const isAdmin = (role: string): boolean => {
  return role === 'ADMIN';
};

export const getRoleDisplayName = (role: string): string => {
  switch (role) {
    case 'CLIENTE':
      return 'Cliente';
    case 'OFICINISTA':
      return 'Oficinista';
    case 'COOPERATIVA':
      return 'Cooperativa';
    case 'ADMIN':
      return 'Administrador';
    default:
      return 'Usuario';
  } 
};

// ==================== TRANSPORT UTILITIES ====================

// Formatear hora en formato HH:mm
export const formatTime = (time: string): string => {
  if (!time) return '';
  
  // Si ya está en formato correcto, retornar
  if (time.match(/^\d{2}:\d{2}$/)) {
    return time;
  }
  
  // Intentar parsear diferentes formatos
  const timeFormats = [
    /^(\d{1,2}):(\d{2}):(\d{2})$/, // HH:mm:ss
    /^(\d{3,4})$/, // 730, 1430
    /^(\d{1,2})\.(\d{2})$/, // 7.30
  ];
  
  for (const format of timeFormats) {
    const match = time.match(format);
    if (match) {
      if (format === timeFormats[1]) {
        // Formato 730 -> 7:30
        const timeStr = match[1];
        const hours = timeStr.slice(0, -2);
        const minutes = timeStr.slice(-2);
        return `${hours.padStart(2, '0')}:${minutes}`;
      } else {
        // Otros formatos
        const hours = match[1].padStart(2, '0');
        const minutes = match[2];
        return `${hours}:${minutes}`;
      }
    }
  }
  
  return time;
};

// Formatear fecha en formato DD/MM/YYYY
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
  } catch {
    return dateString;
  }
};

// Formatear precio en formato de moneda
export const formatPrice = (price: number): string => {
  return `$${price.toFixed(2)}`;
};

// Calcular tiempo de viaje estimado
export const calculateTravelTime = (duracionMinutos: number): string => {
  const horas = Math.floor(duracionMinutos / 60);
  const minutos = duracionMinutos % 60;
  
  if (horas === 0) {
    return `${minutos}m`;
  } else if (minutos === 0) {
    return `${horas}h`;
  } else {
    return `${horas}h ${minutos}m`;
  }
};

// Validar fecha de viaje (no puede ser en el pasado)
export const isValidTravelDate = (dateString: string): boolean => {
  try {
    const travelDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return travelDate >= today;
  } catch {
    return false;
  }
};

// Generar rango de fechas para búsqueda
export const generateDateRange = (startDate: Date, days: number): string[] => {
  const dates: string[] = [];
  
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);
  }
  
  return dates;
};

// Validar código de boleto
export const isValidTicketCode = (code: string): boolean => {
  return code.length >= 6 && /^[A-Z0-9]+$/i.test(code);
};

// Calcular tiempo restante de reserva
export const getReservationTimeLeft = (fechaExpiracion: string): number => {
  try {
    const expiration = new Date(fechaExpiracion);
    const now = new Date();
    const diffMs = expiration.getTime() - now.getTime();
    
    return Math.max(0, Math.floor(diffMs / 1000 / 60)); // minutos restantes
  } catch {
    return 0;
  }
};

// Formatear tiempo restante de reserva
export const formatReservationTimeLeft = (minutes: number): string => {
  if (minutes <= 0) return '00:00';
  
  const mins = minutes % 60;
  const hrs = Math.floor(minutes / 60);
  
  return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};
