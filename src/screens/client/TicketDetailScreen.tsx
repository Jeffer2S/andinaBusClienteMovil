import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { CustomButton } from '../../components';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { RootStackParamList, Boleto } from '../../types';
import { andinoBusApi } from '../../services/andinoBusApi';

type TicketDetailNavigationProp = StackNavigationProp<RootStackParamList, 'TicketDetail'>;
type TicketDetailRouteProp = RouteProp<RootStackParamList, 'TicketDetail'>;

interface Props {
  navigation: TicketDetailNavigationProp;
  route: TicketDetailRouteProp;
}

export const TicketDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { boleto: boletoParam } = route.params;
  const [boleto, setBoleto] = useState<Boleto | null>(boletoParam);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!boletoParam) {
      loadBoleto();
    }
  }, [boletoParam]);

  const loadBoleto = async () => {
    try {
      setLoading(true);
      
      // Si no hay boleto en params, usar mock
      const mockBoleto: Boleto = {
        codigo: 'BOL001AB',
        reservaId: 1,
        estado: 'emitido',
        qr: 'QR-CODE-BOLETO-001',
        origen: 'Quito',
        destino: 'Guayaquil',
        fecha: '2025-12-05',
        horaSalida: '08:00',
        asientos: ['15A'],
        precio: 12.50,
        cooperativaNombre: 'Panamericana',
      };
      
      setBoleto(mockBoleto);
    } catch (error: any) {
      console.error('Error loading boleto:', error);
      Alert.alert('Error', 'No se pudo cargar el boleto');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      const message = `
🎫 Boleto AndinoBus

Código: ${boleto?.codigo}
📍 ${boleto?.origen} → ${boleto?.destino}
📅 ${boleto?.fecha}
🕐 ${boleto?.horaSalida}
💺 Asiento: ${boleto?.asientos?.join(', ')}
🚌 ${boleto?.cooperativaNombre}

¡Buen viaje!
      `.trim();

      await Share.share({
        message: message,
        title: 'Mi Boleto AndinoBus',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleDownload = () => {
    Alert.alert(
      'Descargar PDF',
      'La función de descarga de PDF estará disponible próximamente',
      [{ text: 'OK' }]
    );
  };

  const handleAddToCalendar = () => {
    Alert.alert(
      'Agregar al Calendario',
      'Esta función agregará el viaje a tu calendario',
      [{ text: 'Cancelar', style: 'cancel' }, { text: 'Agregar', onPress: () => {} }]
    );
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'emitido':
        return COLORS.success;
      case 'usado':
        return COLORS.textSecondary;
      case 'anulado':
        return COLORS.error;
      default:
        return COLORS.textSecondary;
    }
  };

  const getEstadoLabel = (estado: string) => {
    switch (estado) {
      case 'emitido':
        return 'Activo';
      case 'usado':
        return 'Usado';
      case 'anulado':
        return 'Anulado';
      default:
        return estado;
    }
  };

  if (loading || !boleto) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Cargando boleto...</Text>
      </View>
    );
  }

  const estadoColor = getEstadoColor(boleto.estado);
  const estadoLabel = getEstadoLabel(boleto.estado);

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
        <Text style={styles.headerTitle}>Mi Boleto</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.homeButton} onPress={() => navigation.navigate('Home')}>
            <Ionicons name="home-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Ionicons name="share-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Estado Badge */}
        <View style={[styles.estadoBadge, { backgroundColor: `${estadoColor}20` }]}>
          <Ionicons 
            name={boleto.estado === 'emitido' ? 'checkmark-circle' : 'time'} 
            size={20} 
            color={estadoColor} 
          />
          <Text style={[styles.estadoText, { color: estadoColor }]}>
            {estadoLabel}
          </Text>
        </View>

        {/* Código QR */}
        <View style={styles.qrContainer}>
          <View style={styles.qrBox}>
            <QRCode
              value={boleto.qr || boleto.codigo}
              size={220}
              backgroundColor={COLORS.surface}
              color={COLORS.text}
            />
          </View>
          <Text style={styles.codigoText}>{boleto.codigo}</Text>
          <Text style={styles.qrInstructions}>
            Presenta este código al momento de abordar
          </Text>
        </View>

        {/* Información del viaje */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Información del Viaje</Text>
          
          <View style={styles.infoCard}>
            {/* Ruta */}
            <View style={styles.routeContainer}>
              <View style={styles.routePoint}>
                <View style={styles.routeDot} />
                <View style={styles.routeInfo}>
                  <Text style={styles.routeLabel}>Origen</Text>
                  <Text style={styles.routeCiudad}>{boleto.origen}</Text>
                </View>
              </View>
              
              <View style={styles.routeLine} />
              
              <View style={styles.routePoint}>
                <View style={styles.routeDot} />
                <View style={styles.routeInfo}>
                  <Text style={styles.routeLabel}>Destino</Text>
                  <Text style={styles.routeCiudad}>{boleto.destino}</Text>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Detalles */}
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Fecha</Text>
                  <Text style={styles.detailValue}>{boleto.fecha}</Text>
                </View>
              </View>
              
              <View style={styles.detailItem}>
                <Ionicons name="time-outline" size={20} color={COLORS.primary} />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Hora</Text>
                  <Text style={styles.detailValue}>{boleto.horaSalida}</Text>
                </View>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Ionicons name="business-outline" size={20} color={COLORS.primary} />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Cooperativa</Text>
                  <Text style={styles.detailValue}>{boleto.cooperativaNombre}</Text>
                </View>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Ionicons name="albums-outline" size={20} color={COLORS.primary} />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Asiento(s)</Text>
                  <Text style={styles.detailValue}>{boleto.asientos?.join(', ')}</Text>
                </View>
              </View>
              
              <View style={styles.detailItem}>
                <Ionicons name="cash-outline" size={20} color={COLORS.primary} />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Precio</Text>
                  <Text style={styles.detailValue}>${boleto.precio?.toFixed(2)}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Información importante */}
        {/* <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Información Importante</Text>
            <Text style={styles.infoText}>
              • Llega 15 minutos antes de la hora de salida{'\n'}
              • Presenta tu cédula al momento de abordar{'\n'}
              • El boleto no es transferible{'\n'}
              • Revisa las políticas de equipaje
            </Text>
          </View>
        </View> */}

        {/* Acciones */}
        {/* <View style={styles.actionsSection}>
          <CustomButton
            title="Descargar PDF"
            onPress={handleDownload}
            variant="outline"
            size="medium"
          />
          
          <CustomButton
            title="Agregar al Calendario"
            onPress={handleAddToCalendar}
            variant="outline"
            size="medium"
          />
          
          <CustomButton
            title="Compartir"
            onPress={handleShare}
            variant="outline"
            size="medium"
          />
        </View> */}

        {/* Soporte */}
        {/* <View style={styles.supportBox}>
          <Text style={styles.supportTitle}>¿Necesitas ayuda?</Text>
          <Text style={styles.supportText}>
            Contacta a la cooperativa: {boleto.cooperativaNombre}
          </Text>
          <TouchableOpacity style={styles.supportButton}>
            <Ionicons name="call-outline" size={20} color={COLORS.primary} />
            <Text style={styles.supportButtonText}>Llamar a Soporte</Text>
          </TouchableOpacity>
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
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  homeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  estadoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 20,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.xs,
  },
  estadoText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  qrBox: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: SPACING.md,
  },
  codigoText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    letterSpacing: 2,
  },
  qrInstructions: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  routeContainer: {
    marginBottom: SPACING.md,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    marginTop: 4,
    marginRight: SPACING.md,
  },
  routeInfo: {
    flex: 1,
  },
  routeLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  routeCiudad: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: COLORS.border,
    marginLeft: 5,
    marginBottom: SPACING.sm,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  detailItem: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  detailValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  actionsSection: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  supportBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  supportTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  supportText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.primary}15`,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    gap: SPACING.sm,
  },
  supportButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
});
