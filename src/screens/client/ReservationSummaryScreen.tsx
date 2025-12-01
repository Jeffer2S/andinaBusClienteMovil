import React from 'react';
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
import { formatTime, formatPrice } from '../../utils';
import { RootStackParamList, Reserva } from '../../types';

type ReservationSummaryNavigationProp = StackNavigationProp<RootStackParamList, 'ReservationSummary'>;
type ReservationSummaryRouteProp = RouteProp<RootStackParamList, 'ReservationSummary'>;

interface Props {
  navigation: ReservationSummaryNavigationProp;
  route: ReservationSummaryRouteProp;
}

export const ReservationSummaryScreen: React.FC<Props> = ({ navigation, route }) => {
  const { reserva } = route.params;

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return COLORS.warning;
      case 'pagado':
        return COLORS.success;
      case 'cancelado':
        return COLORS.error;
      case 'caducado':
        return COLORS.textSecondary;
      default:
        return COLORS.textSecondary;
    }
  };

  const getStatusText = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'Pendiente de Pago';
      case 'pagado':
        return 'Pagado';
      case 'cancelado':
        return 'Cancelado';
      case 'caducado':
        return 'Caducado';
      default:
        return estado;
    }
  };

  const handlePayment = () => {
    navigation.navigate('Payment', {
      reservaId: reserva.id,
      reserva: reserva, // Pasar datos completos de la reserva
    });
  };

  const handleGoHome = () => {
    navigation.navigate('Home');
  };

  const formatExpirationTime = (fechaExpiracion: string) => {
    const expiration = new Date(fechaExpiracion);
    const now = new Date();
    const diffMs = expiration.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins <= 0) return 'Expirado';
    
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m restantes`;
    }
    return `${minutes}m restantes`;
  };

  const isExpired = () => {
    return new Date(reserva.fechaExpiracion) <= new Date();
  };

  const canPay = () => {
    return reserva.estado === 'pendiente' && !isExpired();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reserva Creada</Text>
        <Text style={styles.headerSubtitle}>
          {reserva.estado === 'pendiente' ? 'Completa tu pago' : 'Detalles de tu reserva'}
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Ionicons 
              name={reserva.estado === 'pagado' ? 'checkmark-circle' : 'time'} 
              size={32} 
              color={getStatusColor(reserva.estado)} 
            />
            <View style={styles.statusInfo}>
              <Text style={[styles.statusText, { color: getStatusColor(reserva.estado) }]}>
                {getStatusText(reserva.estado)}
              </Text>
              {reserva.estado === 'pendiente' && !isExpired() && (
                <Text style={styles.expirationText}>
                  ⏰ {formatExpirationTime(reserva.fechaExpiracion)}
                </Text>
              )}
              {isExpired() && (
                <Text style={styles.expiredText}>
                  ❌ Reserva expirada
                </Text>
              )}
            </View>
          </View>
          
          <View style={styles.reservationNumber}>
            <Text style={styles.reservationLabel}>Número de Reserva</Text>
            <Text style={styles.reservationId}>#{reserva.id}</Text>
          </View>
        </View>

        {/* Trip Details */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="bus-outline" size={24} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Detalles del Viaje</Text>
          </View>
          
          <View style={styles.tripDetails}>
            {/* Ruta */}
            <View style={styles.routeContainer}>
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: COLORS.success }]} />
                <View>
                  <Text style={styles.cityName}>{reserva.origen}</Text>
                  <Text style={styles.timeText}>
                    Salida: {reserva.horaSalida ? formatTime(reserva.horaSalida) : 'N/A'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.routeLine} />
              
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: COLORS.error }]} />
                <View>
                  <Text style={styles.cityName}>{reserva.destino}</Text>
                  <Text style={styles.timeText}>Destino</Text>
                </View>
              </View>
            </View>
            
            {/* Información adicional */}
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Fecha</Text>
                <Text style={styles.infoValue}>{reserva.fecha || 'N/A'}</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Cooperativa</Text>
                <Text style={styles.infoValue}>{reserva.cooperativaNombre || 'N/A'}</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Asientos</Text>
                <Text style={styles.infoValue}>{reserva.asientos.join(', ')}</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Tipo de Asiento</Text>
                <Text style={styles.infoValue}>{reserva.tipoAsiento}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Price Summary */}
        <View style={styles.priceCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="receipt-outline" size={24} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Resumen de Precio</Text>
          </View>
          
          <View style={styles.priceDetails}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>
                {reserva.asientos.length} asiento(s) ({reserva.tipoAsiento})
              </Text>
              <Text style={styles.priceValue}>{formatPrice(reserva.precio)}</Text>
            </View>
            
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Servicios</Text>
              <Text style={styles.priceValue}>Incluido</Text>
            </View>
            
            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatPrice(reserva.precio)}</Text>
            </View>
          </View>
        </View>

        {/* Instructions */}
        {reserva.estado === 'pendiente' && canPay() && (
          <View style={styles.instructionsCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="information-circle-outline" size={24} color={COLORS.accent} />
              <Text style={styles.cardTitle}>Instrucciones de Pago</Text>
            </View>
            
            <View style={styles.instructions}>
              <Text style={styles.instructionText}>
                • Completa el pago antes de que expire la reserva
              </Text>
              <Text style={styles.instructionText}>
                • Podrás pagar mediante transferencia bancaria
              </Text>
              <Text style={styles.instructionText}>
                • Una vez pagado, recibirás tu boleto digital
              </Text>
              <Text style={styles.instructionText}>
                • Presenta el boleto QR al conductor
              </Text>
            </View>
          </View>
        )}

        {reserva.estado === 'pagado' && (
          <View style={styles.successCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.success} />
              <Text style={styles.cardTitle}>¡Pago Completado!</Text>
            </View>
            
            <Text style={styles.successText}>
              Tu reserva ha sido confirmada. Puedes ver tu boleto en "Mis Boletos".
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomContainer}>
        {canPay() ? (
          <>
            <CustomButton
              title="Ver Mis Reservas"
              onPress={() => navigation.navigate('MyReservations')}
              variant="outline"
              size="medium"
              style={styles.secondaryButton}
            />
            <CustomButton
              title={`Pagar ${formatPrice(reserva.precio)}`}
              onPress={handlePayment}
              variant="primary"
              size="medium"
              style={styles.primaryButton}
            />
          </>
        ) : (
          <CustomButton
            title="Ir al Inicio"
            onPress={handleGoHome}
            variant="primary"
            size="large"
          />
        )}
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
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },

  headerSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  content: {
    flex: 1,
    padding: SPACING.md,
  },

  statusCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },

  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },

  statusInfo: {
    flex: 1,
  },

  statusText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },

  expirationText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.warning,
    marginTop: SPACING.xs,
  },

  expiredText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },

  reservationNumber: {
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },

  reservationLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  reservationId: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },

  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },

  cardTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },

  tripDetails: {
    gap: SPACING.md,
  },

  routeContainer: {
    gap: SPACING.sm,
  },

  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },

  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },

  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: COLORS.border,
    marginLeft: 5,
  },

  cityName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },

  timeText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },

  infoItem: {
    width: '48%',
  },

  infoLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  infoValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },

  priceCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  priceDetails: {
    gap: SPACING.sm,
  },

  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  priceLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  priceValue: {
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

  instructionsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },

  instructions: {
    gap: SPACING.sm,
  },

  instructionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },

  successCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
  },

  successText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },

  bottomContainer: {
    flexDirection: 'row',
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.md,
  },

  secondaryButton: {
    flex: 1,
  },

  primaryButton: {
    flex: 1,
  },
});
