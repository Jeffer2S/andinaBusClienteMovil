import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { CustomButton } from '../../components';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { andinoBusApi } from '../../services/andinoBusApi';
import { formatPrice } from '../../utils';
import { RootStackParamList, Viaje, DisponibilidadAsientos, CrearReservaRequest } from '../../types';
import { useReservations } from '../../contexts';

type SeatSelectionNavigationProp = StackNavigationProp<RootStackParamList, 'SeatSelection'>;
type SeatSelectionRouteProp = RouteProp<RootStackParamList, 'SeatSelection'>;

interface Props {
  navigation: SeatSelectionNavigationProp;
  route: SeatSelectionRouteProp;
}

export const SeatSelectionScreen: React.FC<Props> = ({ navigation, route }) => {
  const { viaje, disponibilidad } = route.params;
  const { addReserva, reservas: reservasContext } = useReservations();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [selectedSeatType, setSelectedSeatType] = useState(disponibilidad.tiposAsiento[0]?.tipo || 'Normal');
  const [loading, setLoading] = useState(false);

  // Obtener asientos ya reservados localmente para este viaje
  const getLocallyReservedSeats = (): string[] => {
    const reservedSeats: string[] = [];
    
    // Filtrar reservas del mismo viaje (mismo viajeId y fecha)
    const sameViajeReservas = reservasContext.filter(reserva => 
      reserva.viajeId === viaje.id &&
      reserva.fecha === viaje.fecha &&
      (reserva.estado === 'pendiente' || reserva.estado === 'pagado')
    );
    
    // Recopilar todos los asientos reservados
    sameViajeReservas.forEach(reserva => {
      reservedSeats.push(...reserva.asientos);
    });
    
    console.log('🔒 Asientos reservados localmente para este viaje:', reservedSeats);
    return reservedSeats;
  };

  // Generar layout de asientos basado en la capacidad real del bus
  const generateSeatLayout = () => {
    const seats = [];
    const seatsPerRow = 4; // Configuración 2-2 con pasillo
    
    // Calcular total de asientos del bus con manejo seguro
    let busCapacity = 40; // Default
    
    // Opción 1: Si tenemos arrays de asientos disponibles y ocupados
    if (disponibilidad.asientosDisponibles && disponibilidad.asientosOcupados) {
      const totalSeats = disponibilidad.asientosDisponibles.length + disponibilidad.asientosOcupados.length;
      if (totalSeats > 0) busCapacity = totalSeats;
    }
    // Opción 2: Si el backend devuelve totalAsientos directamente (formato nuevo)
    else if ((disponibilidad as any).totalAsientos) {
      busCapacity = (disponibilidad as any).totalAsientos;
    }
    
    console.log('🪑 Capacidad del bus calculada:', busCapacity);
    
    // Calcular número de filas necesarias
    const rows = Math.ceil(busCapacity / seatsPerRow);
    let seatCounter = 1; // Contador para numeración consecutiva
    
    for (let row = 1; row <= rows; row++) {
      const seatRow = [];
      
      for (let i = 0; i < seatsPerRow; i++) {
        // Solo agregar asiento si no excede la capacidad del bus
        if (seatCounter <= busCapacity) {
          seatRow.push(seatCounter.toString());
          seatCounter++;
        }
      }
      
      // Solo agregar la fila si tiene asientos
      if (seatRow.length > 0) {
        seats.push(seatRow);
      }
    }
    
    return seats;
  };

  const seatLayout = generateSeatLayout();

  const getSeatStatus = (seatNumber: string) => {
    // Verificar si el asiento está ocupado por el backend
    let isOccupied = false;
    
    if (disponibilidad.asientosOcupados && Array.isArray(disponibilidad.asientosOcupados)) {
      const seatNumInt = parseInt(seatNumber);
      isOccupied = disponibilidad.asientosOcupados.some(seat => {
        // Si el asiento ocupado es numérico, comparar directamente
        if (!isNaN(parseInt(seat))) {
          return seat === seatNumber;
        }
        // Si es formato antiguo (1A), extraer solo el número
        return parseInt(seat) === seatNumInt;
      });
    }
    
    // Verificar si el asiento está reservado localmente
    const locallyReservedSeats = getLocallyReservedSeats();
    const isLocallyReserved = locallyReservedSeats.some(seat => {
      // Normalizar comparación (puede ser "15" o "15A")
      const seatNum = seat.replace(/[A-Z]/g, '');
      return seatNum === seatNumber;
    });
    
    if (isLocallyReserved) return 'locally-reserved'; // Nuevo estado
    if (isOccupied) return 'occupied';
    if (selectedSeats.includes(seatNumber)) return 'selected';
    
    // Por defecto, todos los asientos están disponibles si no están ocupados
    return 'available';
  };

  const getSeatStyle = (status: string) => {
    switch (status) {
      case 'locally-reserved':
        return [styles.seat, styles.seatLocallyReserved];
      case 'occupied':
        return [styles.seat, styles.seatOccupied];
      case 'selected':
        return [styles.seat, styles.seatSelected];
      case 'available':
        return [styles.seat, styles.seatAvailable];
      default:
        return [styles.seat, styles.seatUnavailable];
    }
  };

  const handleSeatPress = (seatNumber: string) => {
    const status = getSeatStatus(seatNumber);
    
    if (status === 'occupied') {
      // Verificar si está ocupado por reserva local o backend
      const locallyReservedSeats = getLocallyReservedSeats();
      const isLocallyReserved = locallyReservedSeats.some(seat => {
        const seatNum = seat.replace(/[A-Z]/g, '');
        return seatNum === seatNumber;
      });
      
      if (isLocallyReserved) {
        Alert.alert(
          'Asiento No Disponible',
          'Este asiento ya está reservado en una de tus reservas activas para este viaje.',
          [{ text: 'Entendido' }]
        );
      } else {
        Alert.alert(
          'Asiento Ocupado',
          'Este asiento ya está ocupado por otro pasajero.',
          [{ text: 'Entendido' }]
        );
      }
      return;
    }
    
    if (status === 'selected') {
      // Deseleccionar asiento
      setSelectedSeats(prev => prev.filter(seat => seat !== seatNumber));
    } else {
      // Seleccionar asiento (máximo 4 asientos)
      if (selectedSeats.length >= 4) {
        Alert.alert('Límite alcanzado', 'Puedes seleccionar máximo 4 asientos por reserva');
        return;
      }
      setSelectedSeats(prev => [...prev, seatNumber]);
    }
  };

  const calculateTotalPrice = () => {
    const seatTypeInfo = disponibilidad.tiposAsiento.find(tipo => tipo.tipo === selectedSeatType);
    return selectedSeats.length * (seatTypeInfo?.precio || viaje.precio);
  };

  const handleReservation = async () => {
    if (selectedSeats.length === 0) {
      Alert.alert('Error', 'Debes seleccionar al menos un asiento');
      return;
    }

    try {
      setLoading(true);

      const reservationData: CrearReservaRequest = {
        viajeId: viaje.id,
        tramoDestino: viaje.destino,
        asientos: selectedSeats,
        tipoAsiento: selectedSeatType,
        // Datos adicionales para fallback mock
        origen: viaje.origen,
        destino: viaje.destino,
        fecha: viaje.fecha,
        horaSalida: viaje.horaSalida,
        cooperativaNombre: viaje.cooperativaNombre,
        precio: viaje.precio,
      };

      console.log('📝 Datos de reserva a enviar:', reservationData);

      const response = await andinoBusApi.createReservation(reservationData);

      console.log('✅ Respuesta del servidor:', response);

      if (response.status === 'success' && response.data) {
        // Enriquecer la reserva con los datos completos del viaje
        const reservaCompleta = {
          ...response.data,
          origen: viaje.origen,
          destino: viaje.destino,
          fecha: viaje.fecha,
          horaSalida: viaje.horaSalida,
          cooperativaNombre: viaje.cooperativaNombre,
        };
        
        console.log(' Reserva completa con datos del viaje:', reservaCompleta);
        
        // Guardar la reserva en el contexto
        await addReserva(reservaCompleta);
        console.log(' Reserva guardada en ReservationsContext');
        
        Alert.alert(
          '¡Reserva Creada!',
          `Tu reserva ha sido creada exitosamente. Asientos: ${selectedSeats.join(', ')}`,
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('ReservationSummary', {
                  reserva: reservaCompleta,
                });
              }
            }
          ]
        );
      } else {
        console.error(' Error en respuesta:', response);
        Alert.alert(
          'Error al Crear Reserva',
          response.mensaje || 'No se pudo crear la reserva. Por favor, intenta nuevamente.'
        );
      }
    } catch (error: any) {
      console.error(' Error creating reservation:', error);
      
      let errorMessage = 'Error al crear la reserva. Inténtalo nuevamente.';
      
      if (error.response?.data?.mensaje) {
        errorMessage = error.response.data.mensaje;
      } else if (error.mensaje) {
        errorMessage = error.mensaje;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert(
        'Error de Conexión',
        errorMessage + '\n\n¿Los asientos seleccionados están disponibles?'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Seleccionar Asientos</Text>
          <Text style={styles.headerSubtitle}>{viaje.origen} → {viaje.destino}</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Leyenda */}
        <View style={styles.legendContainer}>
          <Text style={styles.legendTitle}>Leyenda</Text>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendSeat, styles.seatAvailable]} />
              <Text style={styles.legendText}>Disponible</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSeat, styles.seatSelected]} />
              <Text style={styles.legendText}>Seleccionado</Text>
            </View>
          </View>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendSeat, styles.seatLocallyReserved]} />
              <Text style={styles.legendText}>Reservado por ti</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSeat, styles.seatOccupied]} />
              <Text style={styles.legendText}>Ocupado</Text>
            </View>
          </View>
        </View>

        {/* Tipo de Asiento */}
        {/* <View style={styles.seatTypeContainer}>
          <Text style={styles.sectionTitle}>Tipo de Asiento</Text>
          <View style={styles.seatTypeButtons}>
            {disponibilidad.tiposAsiento.map((tipo) => (
              <TouchableOpacity
                key={tipo.tipo}
                style={[
                  styles.seatTypeButton,
                  selectedSeatType === tipo.tipo && styles.seatTypeButtonSelected,
                ]}
                onPress={() => setSelectedSeatType(tipo.tipo)}
              >
                <Text style={[
                  styles.seatTypeButtonText,
                  selectedSeatType === tipo.tipo && styles.seatTypeButtonTextSelected,
                ]}>
                  {tipo.tipo}
                </Text>
                <Text style={[
                  styles.seatTypePrice,
                  selectedSeatType === tipo.tipo && styles.seatTypeButtonTextSelected,
                ]}>
                  {formatPrice(tipo.precio)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View> */}

        {/* Layout del Bus */}
        <View style={styles.busContainer}>
          <View style={styles.busHeader}>
            <Ionicons name="car-outline" size={20} color={COLORS.primary} />
            <Text style={styles.busTitle}>Layout del Bus</Text>
          </View>
          
          {/* Conductor */}
          <View style={styles.driverSection}>
            <View style={styles.driverSeat}>
              <Ionicons name="person" size={16} color={COLORS.surface} />
            </View>
            <Text style={styles.driverText}>Conductor</Text>
          </View>
          
          {/* Asientos */}
          <View style={styles.seatsContainer}>
            {seatLayout.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.seatRow}>
                <View style={styles.seatGroup}>
                  {/* Asientos izquierdos */}
                  <TouchableOpacity
                    style={getSeatStyle(getSeatStatus(row[0]))}
                    onPress={() => handleSeatPress(row[0])}
                  >
                    <Text style={styles.seatText}>{row[0]}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={getSeatStyle(getSeatStatus(row[1]))}
                    onPress={() => handleSeatPress(row[1])}
                  >
                    <Text style={styles.seatText}>{row[1]}</Text>
                  </TouchableOpacity>
                </View>
                
                {/* Pasillo */}
                <View style={styles.aisle} />
                
                <View style={styles.seatGroup}>
                  {/* Asientos derechos */}
                  <TouchableOpacity
                    style={getSeatStyle(getSeatStatus(row[2]))}
                    onPress={() => handleSeatPress(row[2])}
                  >
                    <Text style={styles.seatText}>{row[2]}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={getSeatStyle(getSeatStatus(row[3]))}
                    onPress={() => handleSeatPress(row[3])}
                  >
                    <Text style={styles.seatText}>{row[3]}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Resumen de Selección */}
        {selectedSeats.length > 0 && (
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryTitle}>Resumen de Selección</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Asientos:</Text>
              <Text style={styles.summaryValue}>{selectedSeats.join(', ')}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tipo:</Text>
              <Text style={styles.summaryValue}>{selectedSeatType}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Cantidad:</Text>
              <Text style={styles.summaryValue}>{selectedSeats.length} asiento(s)</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>{formatPrice(calculateTotalPrice())}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <CustomButton
          title={selectedSeats.length > 0 
            ? `Reservar ${selectedSeats.length} asiento(s) - ${formatPrice(calculateTotalPrice())}`
            : 'Selecciona un asiento'
          }
          onPress={handleReservation}
          variant="primary"
          size="large"
          disabled={selectedSeats.length === 0}
          loading={loading}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    marginRight: SPACING.md,
  },

  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  content: {
    flex: 1,
    padding: SPACING.md,
  },

  legendContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  legendTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  legendItem: {
    alignItems: 'center',
    gap: SPACING.xs,
  },

  legendSeat: {
    width: 24,
    height: 24,
    borderRadius: 4,
  },

  legendText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },

  seatTypeContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  seatTypeButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },

  seatTypeButton: {
    flex: 1,
    padding: SPACING.sm,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
  },

  seatTypeButtonSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },

  seatTypeButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
  },

  seatTypeButtonTextSelected: {
    color: COLORS.surface,
  },

  seatTypePrice: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  busContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  busHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },

  busTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },

  driverSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },

  driverSeat: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  driverText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  seatsContainer: {
    gap: SPACING.xs,
  },

  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },

  seatGroup: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },

  aisle: {
    width: 24,
  },

  seat: {
    width: 32,
    height: 32,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },

  seatAvailable: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.success,
  },

  seatSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  seatLocallyReserved: {
    backgroundColor: COLORS.warning,
    borderColor: COLORS.warning,
  },

  seatOccupied: {
    backgroundColor: COLORS.error,
    borderColor: COLORS.error,
  },

  seatUnavailable: {
    backgroundColor: COLORS.border,
    borderColor: COLORS.border,
  },

  seatText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
    color: COLORS.text,
  },

  summaryContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },

  summaryTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },

  summaryLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  summaryValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
  },

  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    marginTop: SPACING.sm,
  },

  totalLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },

  totalValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.success,
  },

  bottomContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
