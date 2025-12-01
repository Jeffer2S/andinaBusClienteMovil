import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { CustomButton, LoadingScreen } from '../../components';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { apiService } from '../../services/apiService';
import { formatTime, formatPrice } from '../../utils';
import { RootStackParamList, Viaje, DisponibilidadAsientos, BusFichaResponse, TipoAsiento } from '../../types';

type TripDetailsNavigationProp = StackNavigationProp<RootStackParamList, 'TripDetails'>;
type TripDetailsRouteProp = RouteProp<RootStackParamList, 'TripDetails'>;

interface Props {
  navigation: TripDetailsNavigationProp;
  route: TripDetailsRouteProp;
}

export const TripDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { viaje } = route.params;
  const [disponibilidad, setDisponibilidad] = useState<DisponibilidadAsientos | null>(null);
  const [busInfo, setBusInfo] = useState<BusFichaResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTripDetails();
  }, []);

  const loadTripDetails = async () => {
    try {
      console.log('🔄 Cargando detalles del viaje:', viaje.id);
      
      // Usar el ID real del viaje (viajeRealId) si está disponible
      const viajeId = (viaje as any).viajeRealId || viaje.id;
      console.log('🆔 Usando viajeId:', viajeId);
      
      // Llamar a los endpoints reales del backend
      const [disponibilidadRes, busInfoRes] = await Promise.all([
        apiService.getViajeDisponibilidad(viajeId),
        apiService.getViajeBus(viajeId),
      ]);

      console.log('📊 Respuesta disponibilidad:', disponibilidadRes);
      console.log('🚌 Respuesta bus info:', busInfoRes);

      if (disponibilidadRes.status === 'success' && disponibilidadRes.data) {
        // Verificar si la respuesta tiene el formato nuevo del backend
        const backendData = disponibilidadRes.data as any;
        
        if (backendData.totalAsientos && backendData.porTipo) {
          // Formato nuevo del backend - transformar al formato esperado
          console.log('🔄 Transformando formato nuevo del backend');
          
          const totalAsientos = backendData.totalAsientos;
          const porTipo = backendData.porTipo;
          
          // Generar array de asientos disponibles (1, 2, 3, ... hasta totalAsientos)
          const asientosDisponibles: string[] = [];
          for (let i = 1; i <= totalAsientos; i++) {
            asientosDisponibles.push(i.toString());
          }
          
          // Construir tiposAsiento desde porTipo
          const tiposAsiento: TipoAsiento[] = Object.keys(porTipo).map(tipo => ({
            tipo,
            precio: tipo === 'VIP' ? 25.00 : 15.00, // Precios por defecto
            disponibles: porTipo[tipo]
          }));
          
          const disponibilidadTransformada: DisponibilidadAsientos = {
            asientosDisponibles,
            asientosOcupados: [],
            precioNormal: 15.00,
            precioVip: 25.00,
            tiposAsiento,
            // Agregar datos originales para que SeatSelectionScreen pueda usarlos
            ...(backendData as any)
          };
          
          setDisponibilidad(disponibilidadTransformada);
        } else {
          // Formato antiguo - usar directamente
          setDisponibilidad(disponibilidadRes.data);
        }
      } else {
        // Fallback con datos calculados
        console.log('⚠️ Usando datos de fallback para disponibilidad');
        const disponibilidadFallback: DisponibilidadAsientos = {
          asientosDisponibles: generarAsientosDisponibles(viaje.asientosPorTipo),
          asientosOcupados: [],
          precioNormal: 15.00,
          precioVip: 25.00,
          tiposAsiento: [
            {
              tipo: 'Normal',
              precio: 15.00,
              disponibles: viaje.asientosPorTipo?.Normal || 32
            },
            {
              tipo: 'VIP',
              precio: 25.00,
              disponibles: viaje.asientosPorTipo?.VIP || 8
            }
          ]
        };
        setDisponibilidad(disponibilidadFallback);
      }

      if (busInfoRes.status === 'success' && busInfoRes.data) {
        const backendBusData = busInfoRes.data as any;
        
        // Verificar si es formato nuevo del backend (datos planos)
        if (backendBusData.busId && backendBusData.placa && !backendBusData.bus) {
          console.log('🔄 Transformando formato nuevo del backend (Bus Info)');
          
          // Transformar al formato esperado
          const busInfoTransformada: BusFichaResponse = {
            bus: {
              id: backendBusData.busId,
              cooperativaId: viaje.frecuenciaId,
              placa: backendBusData.placa,
              numeroInterno: backendBusData.numeroInterno,
              chasisMarca: backendBusData.chasisMarca,
              carroceriaMarca: backendBusData.carroceriaMarca,
              fotoUrl: backendBusData.fotoUrl,
              activo: true
            },
            cooperativa: {
              id: viaje.frecuenciaId,
              nombre: backendBusData.cooperativa || viaje.cooperativaNombre,
              activo: true
            }
          };
          setBusInfo(busInfoTransformada);
        } else {
          // Formato antiguo - usar directamente
          setBusInfo(busInfoRes.data);
        }
      } else {
        // Fallback con datos simulados
        console.log('⚠️ Usando datos de fallback para bus info');
        const busInfoFallback: BusFichaResponse = {
          bus: {
            id: 1,
            cooperativaId: viaje.frecuenciaId,
            placa: 'ABC-1234',
            chasisMarca: 'Mercedes Benz',
            carroceriaMarca: 'Marcopolo',
            activo: true
          },
          cooperativa: {
            id: viaje.frecuenciaId,
            nombre: viaje.cooperativaNombre,
            activo: true
          }
        };
        setBusInfo(busInfoFallback);
      }
      
    } catch (error: any) {
      console.error('❌ Error loading trip details:', error);
      
      // En caso de error, usar datos de fallback
      console.log('⚠️ Error en endpoints, usando datos de fallback completos');
      const disponibilidadFallback: DisponibilidadAsientos = {
        asientosDisponibles: generarAsientosDisponibles(viaje.asientosPorTipo),
        asientosOcupados: [],
        precioNormal: 15.00,
        precioVip: 25.00,
        tiposAsiento: [
          {
            tipo: 'Normal',
            precio: 15.00,
            disponibles: viaje.asientosPorTipo?.Normal || 32
          },
          {
            tipo: 'VIP',
            precio: 25.00,
            disponibles: viaje.asientosPorTipo?.VIP || 8
          }
        ]
      };
      setDisponibilidad(disponibilidadFallback);
      
      const busInfoFallback: BusFichaResponse = {
        bus: {
          id: 1,
          cooperativaId: viaje.frecuenciaId,
          placa: 'ABC-1234',
          chasisMarca: 'Mercedes Benz',
          carroceriaMarca: 'Marcopolo',
          activo: true
        },
        cooperativa: {
          id: viaje.frecuenciaId,
          nombre: viaje.cooperativaNombre,
          activo: true
        }
      };
      setBusInfo(busInfoFallback);
    } finally {
      setLoading(false);
    }
  };

  // Función auxiliar para generar asientos disponibles
  const generarAsientosDisponibles = (asientosPorTipo?: { Normal: number; VIP: number }): string[] => {
    const asientos: string[] = [];
    const normal = asientosPorTipo?.Normal || 32;
    const vip = asientosPorTipo?.VIP || 8;
    
    // Generar asientos normales (1A, 1B, 2A, 2B, etc.)
    for (let i = 1; i <= Math.ceil(normal / 2); i++) {
      asientos.push(`${i}A`, `${i}B`);
    }
    
    // Generar asientos VIP
    for (let i = Math.ceil(normal / 2) + 1; i <= Math.ceil(normal / 2) + Math.ceil(vip / 2); i++) {
      asientos.push(`${i}A`, `${i}B`);
    }
    
    return asientos.slice(0, normal + vip);
  };

  const handleSelectSeats = () => {
    if (!disponibilidad) {
      Alert.alert('Error', 'No se pudo cargar la disponibilidad de asientos');
      return;
    }

    navigation.navigate('SeatSelection', {
      viaje,
      disponibilidad,
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getAvailabilityStatus = () => {
    if (!disponibilidad) return { text: 'Cargando...', color: COLORS.textSecondary };
    
    // Manejo seguro para ambos formatos
    let available = 0;
    let total = 0;
    
    // Formato nuevo del backend
    if ((disponibilidad as any).disponibles !== undefined && (disponibilidad as any).totalAsientos !== undefined) {
      available = (disponibilidad as any).disponibles;
      total = (disponibilidad as any).totalAsientos;
    }
    // Formato antiguo
    else if (disponibilidad.asientosDisponibles && disponibilidad.asientosOcupados) {
      available = disponibilidad.asientosDisponibles.length;
      total = available + disponibilidad.asientosOcupados.length;
    }
    // Fallback
    else {
      return { text: 'Información no disponible', color: COLORS.textSecondary };
    }
    
    const percentage = total > 0 ? (available / total) * 100 : 0;
    
    if (percentage > 50) return { text: `${available} asientos disponibles`, color: COLORS.success };
    if (percentage > 20) return { text: `${available} asientos disponibles`, color: COLORS.warning };
    if (available > 0) return { text: `Solo ${available} asientos disponibles`, color: COLORS.error };
    return { text: 'Sin asientos disponibles', color: COLORS.error };
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const availabilityStatus = getAvailabilityStatus();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalles del Viaje</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Información Principal */}
        <View style={styles.mainInfoCard}>
          <View style={styles.companyHeader}>
            <View>
              <Text style={styles.companyName}>{viaje.cooperativaNombre}</Text>
              <Text style={styles.tripDate}>{viaje.fecha}</Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.priceLabel}>Desde</Text>
              <Text style={styles.price}>{formatPrice(viaje.precio)}</Text>
            </View>
          </View>

          {/* Ruta */}
          <View style={styles.routeContainer}>
            <View style={styles.routeHeader}>
              <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              <Text style={styles.departureTime}>{formatTime(viaje.horaSalida)}</Text>
              <View style={styles.durationBadge}>
                <Text style={styles.durationText}>{formatDuration(viaje.duracionEstimadaMin)}</Text>
              </View>
            </View>
            
            <View style={styles.routeDetails}>
              <View style={styles.locationRow}>
                <View style={[styles.locationDot, { backgroundColor: COLORS.success }]} />
                <Text style={styles.locationText}>{viaje.origen}</Text>
                <Text style={styles.timeText}>Salida: {formatTime(viaje.horaSalida)}</Text>
              </View>
              
              <View style={styles.routeLine} />
              
              <View style={styles.locationRow}>
                <View style={[styles.locationDot, { backgroundColor: COLORS.error }]} />
                <Text style={styles.locationText}>{viaje.destino}</Text>
                <Text style={styles.timeText}>
                  Llegada: {formatTime(
                    new Date(new Date(`2000-01-01T${viaje.horaSalida}:00`).getTime() + 
                    viaje.duracionEstimadaMin * 60000).toLocaleTimeString('es', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    })
                  )}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Disponibilidad */}
        <View style={styles.availabilityCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="people-outline" size={24} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Disponibilidad de Asientos</Text>
          </View>
          
          <View style={styles.availabilityInfo}>
            <Text style={[styles.availabilityText, { color: availabilityStatus.color }]}>
              {availabilityStatus.text}
            </Text>
            
            {disponibilidad && disponibilidad.tiposAsiento.map((tipo) => (
              <View key={tipo.tipo} style={styles.seatTypeRow}>
                <Text style={styles.seatType}>{tipo.tipo}</Text>
                <Text style={styles.seatPrice}>{formatPrice(tipo.precio)}</Text>
                <Text style={styles.seatAvailable}>{tipo.disponibles} disponibles</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Información del Bus */}
        {busInfo && busInfo.bus && (
          <View style={styles.busInfoCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="bus-outline" size={24} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Información del Bus</Text>
            </View>
            
            <View style={styles.busDetails}>
              {busInfo.bus.fotoUrl && (
                <Image source={{ uri: busInfo.bus.fotoUrl }} style={styles.busImage} />
              )}
              
              <View style={styles.busInfo}>
                <View style={styles.busDetailRow}>
                  <Text style={styles.busDetailLabel}>Placa:</Text>
                  <Text style={styles.busDetailValue}>{busInfo.bus.placa}</Text>
                </View>
                
                {busInfo.bus.numeroInterno && (
                  <View style={styles.busDetailRow}>
                    <Text style={styles.busDetailLabel}>Número:</Text>
                    <Text style={styles.busDetailValue}>{busInfo.bus.numeroInterno}</Text>
                  </View>
                )}
                
                {busInfo.bus.chasisMarca && (
                  <View style={styles.busDetailRow}>
                    <Text style={styles.busDetailLabel}>Chasis:</Text>
                    <Text style={styles.busDetailValue}>{busInfo.bus.chasisMarca}</Text>
                  </View>
                )}
                
                {busInfo.bus.carroceriaMarca && (
                  <View style={styles.busDetailRow}>
                    <Text style={styles.busDetailLabel}>Carrocería:</Text>
                    <Text style={styles.busDetailValue}>{busInfo.bus.carroceriaMarca}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Servicios y Comodidades */}
        {/* <View style={styles.servicesCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Servicios Incluidos</Text>
          </View>
          
          <View style={styles.servicesGrid}>
            {[
              { icon: 'wifi-outline', text: 'WiFi a bordo' },
              { icon: 'snow-outline', text: 'Aire acondicionado' },
              { icon: 'tv-outline', text: 'Entretenimiento' },
              { icon: 'car-outline', text: 'Asientos reclinables' },
              { icon: 'bag-outline', text: 'Espacio equipaje' },
              { icon: 'cafe-outline', text: 'Servicio a bordo' },
            ].map((service, index) => (
              <View key={index} style={styles.serviceItem}>
                <Ionicons name={service.icon as any} size={20} color={COLORS.success} />
                <Text style={styles.serviceText}>{service.text}</Text>
              </View>
            ))}
          </View>
        </View> */}
      </ScrollView>

      {/* Fixed Bottom Button */}
      <View style={styles.bottomContainer}>
        <CustomButton
          title="Seleccionar Asientos"
          onPress={handleSelectSeats}
          variant="primary"
          size="large"
          disabled={!disponibilidad || disponibilidad.asientosDisponibles.length === 0}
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

  content: {
    flex: 1,
    padding: SPACING.md,
  },

  mainInfoCard: {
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

  companyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },

  companyName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  tripDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  priceContainer: {
    alignItems: 'flex-end',
  },

  priceLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },

  price: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.success,
  },

  routeContainer: {
    marginTop: SPACING.md,
  },

  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },

  departureTime: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  durationBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    marginLeft: 'auto',
  },

  durationText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.surface,
    fontWeight: '500',
  },

  routeDetails: {
    paddingLeft: SPACING.md,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },

  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: SPACING.md,
  },

  routeLine: {
    width: 3,
    height: 30,
    backgroundColor: COLORS.border,
    marginLeft: 5,
    marginRight: SPACING.md,
    marginBottom: SPACING.sm,
  },

  locationText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },

  timeText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  availabilityCard: {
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

  availabilityInfo: {
    gap: SPACING.sm,
  },

  availabilityText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },

  seatTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    marginBottom: SPACING.xs,
  },

  seatType: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
    flex: 1,
  },

  seatPrice: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.success,
    marginRight: SPACING.md,
  },

  seatAvailable: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  busInfoCard: {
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

  busDetails: {
    gap: SPACING.md,
  },

  busImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    backgroundColor: COLORS.background,
  },

  busInfo: {
    gap: SPACING.sm,
  },

  busDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  busDetailLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  busDetailValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
  },

  servicesCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },

  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    gap: SPACING.sm,
  },

  serviceText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    flex: 1,
  },

  bottomContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
