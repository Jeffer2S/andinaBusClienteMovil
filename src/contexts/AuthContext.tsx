import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContextType, UserData } from '../types';
import { STORAGE_KEYS } from '../constants';
import { decodeJWT, isTokenExpired, getErrorMessage } from '../utils';
import apiService from '../services/apiService';

// Crear el contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Proveedor del contexto
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Verificar si hay una sesión guardada al iniciar la app
  useEffect(() => {
    checkStoredSession();
  }, []);

  const checkStoredSession = async () => {
    try {
      const storedToken = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
      const storedUserData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      
      if (storedToken) {
        // Si tenemos datos de usuario guardados, usarlos directamente
        if (storedUserData) {
          try {
            const userData = JSON.parse(storedUserData);
            // Verificar si el token no ha expirado (si es JWT) o si tiene datos válidos
            if (!isTokenExpired(storedToken) || (userData && userData.exp > Date.now() / 1000)) {
              setToken(storedToken);
              setUser(userData);
              return;
            }
          } catch (e) {
            console.log('Error parsing stored user data:', e);
          }
        }
        
        // Intentar decodificar como JWT (fallback para tokens JWT válidos)
        if (!isTokenExpired(storedToken)) {
          const userData = decodeJWT(storedToken);
          if (userData) {
            setToken(storedToken);
            setUser(userData);
            return;
          }
        }
      }
      
      // Si llegamos aquí, limpiar la sesión
      await clearSession();
    } catch (error) {
      console.error('Error verificando sesión:', error);
      await clearSession();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setLoading(true);
      
      const response = await apiService.login({ email, password });
      
      // Manejar respuesta exitosa - puede venir como ApiResponse wrapper o directamente
      let loginData: any;
      
      if (response.status === 'success' && response.data) {
        // Respuesta con wrapper ApiResponse
        loginData = response.data;
      } else if ((response as any).token) {
        // Respuesta directa (según MAPA_ENTIDADES_API)
        loginData = response as any;
      } else {
        throw new Error('Respuesta de login inválida');
      }
      
      if (loginData?.token) {
        const newToken = loginData.token;        
        // Intentar decodificar como JWT primero
        let userData = decodeJWT(newToken);
        
        // Si no es JWT válido, usar los datos directos de la respuesta
        if (!userData && loginData.email && loginData.rol) {
          userData = {
            sub: loginData.userId?.toString() || '0',
            email: loginData.email,
            role: loginData.rol,
            nombres: loginData.nombres,
            apellidos: loginData.apellidos,
            telefono: loginData.telefono,
            exp: Date.now() / 1000 + 30 * 24 * 60 * 60, // 30 días desde ahora
            iat: Date.now() / 1000,
          };
          
        }
        
        if (userData) {
          // Guardar en AsyncStorage
          await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
          await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
          
          // Actualizar estado
          setToken(newToken);
          setUser(userData);
          
        } else {
          throw new Error('No se pudieron obtener los datos del usuario');
        }
      } else {
        throw new Error('No se recibió token del servidor');
      }
    } catch (error) {      
      const errorMessage = getErrorMessage(error);
      console.error(' Mensaje de error procesado:', errorMessage);
      throw new Error(errorMessage);
    } finally {
      // Solo establecer loading false si no es un error de verificación
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setLoading(true);
      await clearSession();
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearSession = async (): Promise<void> => {
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER_DATA]);
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Error limpiando sesión:', error);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar el contexto
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  
  return context;
};
