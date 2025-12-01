import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Reserva } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ReservationsContextType {
  reservas: Reserva[];
  addReserva: (reserva: Reserva) => Promise<void>;
  updateReserva: (reservaId: number, updates: Partial<Reserva>) => Promise<void>;
  removeReserva: (reservaId: number) => Promise<void>;
  loadReservas: () => Promise<void>;
  clearReservas: () => Promise<void>;
}

const ReservationsContext = createContext<ReservationsContextType | undefined>(undefined);

const STORAGE_KEY = '@andinobus:reservas';

export const ReservationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [reservas, setReservas] = useState<Reserva[]>([]);

  const loadReservas = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedReservas = JSON.parse(stored);
        setReservas(parsedReservas);
        console.log('✅ Reservas cargadas desde AsyncStorage:', parsedReservas.length);
      } else {
        setReservas([]);
        console.log('📦 No hay reservas guardadas');
      }
    } catch (error) {
      console.error('❌ Error cargando reservas:', error);
      setReservas([]);
    }
  };

  const addReserva = async (reserva: Reserva) => {
    try {
      // Verificar si la reserva ya existe
      const existingIndex = reservas.findIndex(r => r.id === reserva.id);
      let updatedReservas: Reserva[];
      
      if (existingIndex >= 0) {
        // Actualizar reserva existente
        updatedReservas = [...reservas];
        updatedReservas[existingIndex] = reserva;
        console.log('✅ Reserva actualizada:', reserva.id);
      } else {
        // Agregar nueva reserva
        updatedReservas = [...reservas, reserva];
        console.log('✅ Reserva agregada:', reserva.id);
      }
      
      setReservas(updatedReservas);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReservas));
    } catch (error) {
      console.error('❌ Error agregando reserva:', error);
      throw error;
    }
  };

  const updateReserva = async (reservaId: number, updates: Partial<Reserva>) => {
    try {
      const updatedReservas = reservas.map(r => 
        r.id === reservaId ? { ...r, ...updates } : r
      );
      setReservas(updatedReservas);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReservas));
      console.log('✅ Reserva actualizada:', reservaId, updates);
    } catch (error) {
      console.error('❌ Error actualizando reserva:', error);
      throw error;
    }
  };

  const removeReserva = async (reservaId: number) => {
    try {
      const updatedReservas = reservas.filter(r => r.id !== reservaId);
      setReservas(updatedReservas);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReservas));
      console.log('✅ Reserva removida:', reservaId);
    } catch (error) {
      console.error('❌ Error removiendo reserva:', error);
      throw error;
    }
  };

  const clearReservas = async () => {
    try {
      setReservas([]);
      await AsyncStorage.removeItem(STORAGE_KEY);
      console.log('✅ Reservas limpiadas');
    } catch (error) {
      console.error('❌ Error limpiando reservas:', error);
      throw error;
    }
  };

  return (
    <ReservationsContext.Provider
      value={{
        reservas,
        addReserva,
        updateReserva,
        removeReserva,
        loadReservas,
        clearReservas,
      }}
    >
      {children}
    </ReservationsContext.Provider>
  );
};

export const useReservations = (): ReservationsContextType => {
  const context = useContext(ReservationsContext);
  if (!context) {
    throw new Error('useReservations debe usarse dentro de un ReservationsProvider');
  }
  return context;
};
