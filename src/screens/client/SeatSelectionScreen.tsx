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
import { apiService } from '../../services/apiService';
import { formatPrice } from '../../utils';
import { RootStackParamList, Viaje, DisponibilidadAsientos, CrearReservaRequest } from '../../types';

type SeatSelectionNavigationProp = StackNavigationProp<RootStackParamList, 'SeatSelection'>;
type SeatSelectionRouteProp = RouteProp<RootStackParamList, 'SeatSelection'>;

interface Props {
  navigation: SeatSelectionNavigationProp;
  route: SeatSelectionRouteProp;
}

export const SeatSelectionScreen: React.FC<Props> = ({ navigation, route }) => {
  const { viaje, disponibilidad } = route.params;
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [selectedSeatType, setSelectedSeatType] = useState(disponibilidad.tiposAsiento[0]?.tipo || 'Normal');
  const [loading, setLoading] = useState(false);

  // Generar layout de asientos (simulación de 45 asientos en configuración 2-2)
  const generateSeatLayout = () => {
    const seats = [];
    const rows = 12; // 12 filas para ~45 asientos
    const seatsPerRow = 4;
    
    for (let row = 1; row <= rows; row++) {
      const seatRow = [];
      const letters = ['A', 'B', 'C', 'D'];
      
      for (let i = 0; i < seatsPerRow; i++) {
        const seatNumber = `${row}${letters[i]}`;
        seatRow.push(seatNumber);
      }
      
      seats.push(seatRow);
    }
    
    return seats;
  };

  const seatLayout = generateSeatLayout();

  const getSeatStatus = (seatNumber: string) => {
    if (disponibilidad.asientosOcupados.includes(seatNumber)) return 'occupied';
    if (selectedSeats.includes(seatNumber)) return 'selected';
    if (disponibilidad.asientosDisponibles.includes(seatNumber)) return 'available';
    return 'unavailable';
  };

  const getSeatStyle = (status: string) => {
    switch (status) {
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
    
    if (status === 'occupied' || status === 'unavailable') return;
    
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
      };

      const response = await apiService.createReservation(reservationData);

      if (response.status === 'success') {
        navigation.navigate('ReservationSummary', {
          reserva: response.data,
        });
      } else {
        Alert.alert('Error', response.mensaje || 'Error al crear la reserva');
      }
    } catch (error: any) {
      console.error('Error creating reservation:', error);
      Alert.alert('Error', error.mensaje || 'Error al crear la reserva. Inténtalo nuevamente.');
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
            <View style={styles.legendItem}>
              <View style={[styles.legendSeat, styles.seatOccupied]} />
              <Text style={styles.legendText}>Ocupado</Text>
            </View>
          </View>
        </View>

        {/* Tipo de Asiento */}
        <View style={styles.seatTypeContainer}>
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
        </View>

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
