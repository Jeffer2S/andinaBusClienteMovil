import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { PayPalButton } from '../../components';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { RootStackParamList, Reserva } from '../../types';
import { andinoBusApi } from '../../services/andinoBusApi';
import { useTickets, useReservations } from '../../contexts';

type PaymentNavigationProp = StackNavigationProp<RootStackParamList, 'Payment'>;
type PaymentRouteProp = RouteProp<RootStackParamList, 'Payment'>;

interface Props {
  navigation: PaymentNavigationProp;
  route: PaymentRouteProp;
}

export const PaymentScreen: React.FC<Props> = ({ navigation, route }) => {
  const { reservaId, reserva: reservaParam } = route.params;
  const { addBoleto } = useTickets();
  const { updateReserva } = useReservations();
  
  const [reserva, setReserva] = useState<Reserva | null>(reservaParam || null);
  const [loading, setLoading] = useState(!reservaParam); // Si ya tenemos la reserva, no cargar
  const [processing, setProcessing] = useState(false);
  
  // Timer de expiración
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useEffect(() => {
    // Solo cargar del backend si no tenemos los datos
    if (!reservaParam) {
      loadReserva();
    } else {
      console.log('✅ Usando datos de reserva desde navegación:', reservaParam);
      setLoading(false);
    }
  }, [reservaId, reservaParam]);

  useEffect(() => {
    if (reserva && reserva.estado === 'pendiente') {
      const expirationTime = new Date(reserva.fechaExpiracion).getTime();
      const updateTimer = () => {
        const now = Date.now();
        const remaining = Math.max(0, Math.floor((expirationTime - now) / 1000));
        setTimeRemaining(remaining);
        
        if (remaining === 0) {
          Alert.alert(
            'Reserva Expirada',
            'Tu reserva ha expirado. Por favor, realiza una nueva búsqueda.',
            [
              {
                text: 'OK',
                onPress: () => navigation.navigate('Home'),
              },
            ]
          );
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [reserva]);

  const loadReserva = async () => {
    try {
      setLoading(true);
      const response = await andinoBusApi.getReservation(reservaId);
      
      if (response.status === 'success' && response.data) {
        // Adaptar ReservaDetalleResponse a Reserva
        setReserva({
          id: reservaId,
          viajeId: response.data.viajeId || 0,
          usuarioId: '1',
          tramoDestino: response.data.destino || '',
          asientos: response.data.asientos || [],
          tipoAsiento: 'Normal',
          precio: response.data.precio || 0,
          estado: response.data.estado || 'pendiente',
          fechaCreacion: response.data.fechaCreacion || new Date().toISOString(),
          fechaExpiracion: response.data.fechaExpiracion || new Date().toISOString(),
          origen: response.data.origen,
          destino: response.data.destino,
          fecha: response.data.fecha,
          horaSalida: response.data.horaSalida,
          cooperativaNombre: response.data.cooperativaNombre,
        });
      }
    } catch (error: any) {
      console.log('📋 Error al cargar reserva, usando datos de prueba');
      // Datos de prueba
      setReserva({
        id: reservaId,
        viajeId: 101,
        usuarioId: '1',
        tramoDestino: 'Guayaquil',
        asientos: ['15A'],
        tipoAsiento: 'Normal',
        precio: 12.50,
        estado: 'pendiente',
        fechaCreacion: new Date().toISOString(),
        fechaExpiracion: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        origen: 'Quito',
        destino: 'Guayaquil',
        fecha: '2025-12-05',
        horaSalida: '08:00',
        cooperativaNombre: 'Panamericana',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePayPalSuccess = async (transactionId: string) => {
    if (!reserva) return;

    try {
      setProcessing(true);
      console.log('✅ Pago PayPal exitoso, transactionId:', transactionId);

      // Intentar registrar pago en el backend
      try {
        const response = await andinoBusApi.payWithPayPal({
          reservaId: reserva.id,
          monto: reserva.precio,
          transactionId: transactionId,
        });

        if (response.status === 'success') {
          // Emitir boleto
          await andinoBusApi.emitTicket({ reservaId: reserva.id });
          
          Alert.alert(
            '¡Pago Exitoso!',
            'Tu pago con PayPal ha sido procesado exitosamente. Recibirás tu boleto por correo.',
            [
              {
                text: 'Ver Mis Boletos',
                onPress: () => navigation.navigate('MyTickets'),
              },
            ]
          );
          return;
        }
      } catch (backendError) {
        console.log('⚠️ Backend no disponible, generando boleto localmente');
      }

      // Si el backend falla, generar boleto localmente con QR
      const codigoBoleto = `BOL${Date.now()}`;
      
      console.log('📋 Datos de la reserva para el boleto:', {
        origen: reserva.origen,
        destino: reserva.destino,
        fecha: reserva.fecha,
        horaSalida: reserva.horaSalida,
        cooperativa: reserva.cooperativaNombre,
        asientos: reserva.asientos,
        precio: reserva.precio,
      });
      
      const qrData = JSON.stringify({
        codigo: codigoBoleto,
        reservaId: reserva.id,
        transactionId: transactionId,
        origen: reserva.origen,
        destino: reserva.destino,
        fecha: reserva.fecha,
        horaSalida: reserva.horaSalida,
        asientos: reserva.asientos,
        precio: reserva.precio,
        cooperativaNombre: reserva.cooperativaNombre,
        metodoPago: 'paypal',
        fechaPago: new Date().toISOString(),
      });

      // Crear boleto dinámico
      const nuevoBoleto = {
        codigo: codigoBoleto,
        reservaId: reserva.id,
        estado: 'emitido' as const,
        qr: qrData,
        origen: reserva.origen,
        destino: reserva.destino,
        fecha: reserva.fecha,
        horaSalida: reserva.horaSalida,
        asientos: reserva.asientos,
        precio: reserva.precio,
        cooperativaNombre: reserva.cooperativaNombre || 'AndinoBus',
      };

      // Agregar boleto al Context
      await addBoleto(nuevoBoleto);
      console.log('✅ Boleto agregado dinámicamente:', codigoBoleto);
      console.log('✅ Datos del boleto:', nuevoBoleto);

      // Actualizar estado de la reserva a pagado
      await updateReserva(reserva.id, { 
        estado: 'pagado',
      });
      console.log('💾 Reserva actualizada a estado pagado');

      Alert.alert(
        '¡Pago Exitoso!',
        `Tu pago con PayPal ha sido procesado exitosamente.\n\n🎫 Código de Boleto: ${codigoBoleto}\n💳 Transaction ID: ${transactionId}\n\n¡Tu boleto ya está disponible!`,
        [
          {
            text: 'Ver Mis Boletos',
            onPress: () => navigation.navigate('MyTickets'),
          },
        ]
      );
    } catch (error: any) {
      console.error('💳 Error procesando pago PayPal:', error);
      Alert.alert(
        'Error',
        'Hubo un error al procesar tu pago. Por favor contacta con soporte.',
        [{ text: 'OK' }]
      );
    } finally {
      setProcessing(false);
    }
  };

  const handlePayPalCancel = () => {
    Alert.alert('Pago Cancelado', 'Has cancelado el pago con PayPal');
  };

  const handlePayPalError = (error: string) => {
    Alert.alert('Error de Pago', error);
  };



  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading || !reserva) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Cargando información...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pagar Reserva</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Timer de expiración */}
      {timeRemaining > 0 && (
        <View style={[
          styles.timerContainer,
          timeRemaining < 300 && styles.timerWarning,
        ]}>
          <Ionicons 
            name="timer-outline" 
            size={20} 
            color={timeRemaining < 300 ? COLORS.error : COLORS.warning} 
          />
          <Text style={[
            styles.timerText,
            timeRemaining < 300 && styles.timerTextWarning,
          ]}>
            Tiempo restante: {formatTime(timeRemaining)}
          </Text>
        </View>
      )}

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Resumen de reserva */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumen de Reserva</Text>
          <View style={styles.reservaCard}>
            <View style={styles.routeRow}>
              <View style={styles.routeInfo}>
                <Text style={styles.ciudad}>{reserva.origen}</Text>
                <Text style={styles.detalle}>{reserva.fecha}</Text>
              </View>
              <Ionicons name="arrow-forward" size={24} color={COLORS.primary} />
              <View style={styles.routeInfo}>
                <Text style={styles.ciudad}>{reserva.destino}</Text>
                <Text style={styles.detalle}>{reserva.horaSalida}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.detalleRow}>
              <Ionicons name="business-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.detalleText}>{reserva.cooperativaNombre}</Text>
            </View>

            <View style={styles.detalleRow}>
              <Ionicons name="people-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.detalleText}>
                {reserva.asientos.length} asiento(s): {reserva.asientos.join(', ')}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total a Pagar:</Text>
              <Text style={styles.totalAmount}>${reserva.precio.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Método de pago - Solo PayPal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Método de Pago</Text>
          
          <View style={styles.paypalCard}>
            <View style={styles.paypalHeader}>
              <Ionicons name="logo-paypal" size={32} color="#0070BA" />
              <View style={styles.paypalHeaderText}>
                <Text style={styles.paypalTitle}>PayPal</Text>
                <Text style={styles.paypalSubtitle}>Pago seguro con PayPal o tarjeta</Text>
              </View>
            </View>
            
            <PayPalButton
              amount={reserva.precio}
              onSuccess={handlePayPalSuccess}
              onCancel={handlePayPalCancel}
              onError={handlePayPalError}
              disabled={timeRemaining === 0}
            />
          </View>
        </View>

        {/* Información adicional */}
        {/* <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
          <Text style={styles.infoText}>
            Serás redirigido a PayPal para completar tu pago de forma segura. Puedes pagar con tu cuenta PayPal o con tarjeta de crédito/débito. Una vez confirmado el pago, tu boleto estará disponible inmediatamente en "Mis Boletos".
          </Text>
        </View> */}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    backgroundColor: `${COLORS.warning}20`,
    gap: SPACING.sm,
  },
  timerWarning: {
    backgroundColor: `${COLORS.error}20`,
  },
  timerText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.warning,
  },
  timerTextWarning: {
    color: COLORS.error,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  reservaCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  routeInfo: {
    flex: 1,
  },
  ciudad: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  detalle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  detalleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  detalleText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  totalAmount: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  paypalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  paypalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  paypalHeaderText: {
    flex: 1,
  },
  paypalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  paypalSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: 12,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  infoText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
});
