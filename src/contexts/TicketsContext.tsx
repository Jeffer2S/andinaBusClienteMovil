import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Boleto } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface TicketsContextType {
  boletos: Boleto[];
  addBoleto: (boleto: Boleto) => Promise<void>;
  removeBoleto: (codigo: string) => Promise<void>;
  loadBoletos: () => Promise<void>;
  clearBoletos: () => Promise<void>;
}

const TicketsContext = createContext<TicketsContextType | undefined>(undefined);

const STORAGE_KEY = '@andinobus:boletos';

// Mock data como fallback
const MOCK_BOLETOS: Boleto[] = [
  {
    codigo: 'BOL001AB',
    reservaId: 1,
    estado: 'emitido',
    qr: JSON.stringify({
      codigo: 'BOL001AB',
      reservaId: 1,
      origen: 'Quito',
      destino: 'Guayaquil',
      fecha: '2025-12-05',
      horaSalida: '08:00',
      asientos: ['15A'],
      precio: 12.50,
    }),
    origen: 'Quito',
    destino: 'Guayaquil',
    fecha: '2025-12-05',
    horaSalida: '08:00',
    asientos: ['15A'],
    precio: 12.50,
    cooperativaNombre: 'Panamericana',
  },
  {
    codigo: 'BOL002CD',
    reservaId: 2,
    estado: 'emitido',
    qr: JSON.stringify({
      codigo: 'BOL002CD',
      reservaId: 2,
      origen: 'Cuenca',
      destino: 'Loja',
      fecha: '2025-12-10',
      horaSalida: '14:30',
      asientos: ['8B', '8C'],
      precio: 18.75,
    }),
    origen: 'Cuenca',
    destino: 'Loja',
    fecha: '2025-12-10',
    horaSalida: '14:30',
    asientos: ['8B', '8C'],
    precio: 18.75,
    cooperativaNombre: 'Rutas Orenses',
  },
  {
    codigo: 'BOL003EF',
    reservaId: 3,
    estado: 'usado',
    qr: JSON.stringify({
      codigo: 'BOL003EF',
      reservaId: 3,
      origen: 'Guayaquil',
      destino: 'Quito',
      fecha: '2025-11-20',
      horaSalida: '22:00',
      asientos: ['12D'],
      precio: 12.50,
    }),
    origen: 'Guayaquil',
    destino: 'Quito',
    fecha: '2025-11-20',
    horaSalida: '22:00',
    asientos: ['12D'],
    precio: 12.50,
    cooperativaNombre: 'Panamericana',
  },
];

export const TicketsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [boletos, setBoletos] = useState<Boleto[]>([]);

  const loadBoletos = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedBoletos = JSON.parse(stored);
        setBoletos(parsedBoletos);
        console.log('✅ Boletos cargados desde AsyncStorage:', parsedBoletos.length);
      } else {
        // Si no hay boletos guardados, usar mock data
        setBoletos(MOCK_BOLETOS);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_BOLETOS));
        console.log('📦 Boletos mock inicializados');
      }
    } catch (error) {
      console.error('❌ Error cargando boletos:', error);
      setBoletos(MOCK_BOLETOS);
    }
  };

  const addBoleto = async (boleto: Boleto) => {
    try {
      const updatedBoletos = [...boletos, boleto];
      setBoletos(updatedBoletos);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBoletos));
      console.log('✅ Boleto agregado:', boleto.codigo);
    } catch (error) {
      console.error('❌ Error agregando boleto:', error);
      throw error;
    }
  };

  const removeBoleto = async (codigo: string) => {
    try {
      const updatedBoletos = boletos.filter(b => b.codigo !== codigo);
      setBoletos(updatedBoletos);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBoletos));
      console.log('✅ Boleto removido:', codigo);
    } catch (error) {
      console.error('❌ Error removiendo boleto:', error);
      throw error;
    }
  };

  const clearBoletos = async () => {
    try {
      setBoletos([]);
      await AsyncStorage.removeItem(STORAGE_KEY);
      console.log('✅ Boletos limpiados');
    } catch (error) {
      console.error('❌ Error limpiando boletos:', error);
      throw error;
    }
  };

  return (
    <TicketsContext.Provider
      value={{
        boletos,
        addBoleto,
        removeBoleto,
        loadBoletos,
        clearBoletos,
      }}
    >
      {children}
    </TicketsContext.Provider>
  );
};

export const useTickets = (): TicketsContextType => {
  const context = useContext(TicketsContext);
  if (!context) {
    throw new Error('useTickets debe usarse dentro de un TicketsProvider');
  }
  return context;
};
