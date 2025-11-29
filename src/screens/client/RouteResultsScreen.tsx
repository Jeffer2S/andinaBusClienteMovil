import React, { useState, useEffect } from 'react';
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
import { LoadingScreen } from '../../components';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { apiService } from '../../services/apiService';
import { formatTime, formatPrice } from '../../utils';
import { RootStackParamList, Viaje, RutaItem } from '../../types';

type RouteResultsNavigationProp = StackNavigationProp<RootStackParamList, 'RouteResults'>;
type RouteResultsRouteProp = RouteProp<RootStackParamList, 'RouteResults'>;

interface Props {
  navigation: RouteResultsNavigationProp;
  route: RouteResultsRouteProp;
}

// Funciones auxiliares
const convertDurationToMinutes = (duration: string): number => {
  // Convertir "03:00" a minutos (180)
  const [hours, minutes] = duration.split(':').map(Number);
  return (hours * 60) + (minutes || 0);
};

const calculatePrice = (asientosPorTipo: { Normal: number; VIP: number }): number => {
  // Precio base para asiento normal (se podría obtener del backend en el futuro)
  return 15.00; // Precio por defecto, se puede calcular según el tipo de asiento
};

export const RouteResultsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { origen, destino, fecha } = route.params;
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      console.log('🔄 Cargando rutas para:', { origen, destino, fecha });
      const response = await apiService.searchRoutes({ origen, destino });
      console.log('📊 Respuesta de rutas:', JSON.stringify(response, null, 2));
      
      if (response.status === 'success') {
        if (response.data?.items && response.data.items.length > 0) {
          // Convertir items de rutas del backend a viajes para la UI
          const viajesDisponibles: Viaje[] = response.data.items.map((rutaItem) => ({
            id: rutaItem.frecuenciaId,
            frecuenciaId: rutaItem.frecuenciaId,
            fecha: rutaItem.fecha,
            horaSalida: rutaItem.horaSalida,
            origen: rutaItem.origen,
            destino: rutaItem.destino,
            cooperativaNombre: rutaItem.cooperativa,
            duracionEstimadaMin: convertDurationToMinutes(rutaItem.duracionEstimada),
            precio: calculatePrice(rutaItem.asientosPorTipo),
            asientosDisponibles: rutaItem.asientosPorTipo.Normal + rutaItem.asientosPorTipo.VIP,
            asientosTotal: rutaItem.asientosPorTipo.Normal + rutaItem.asientosPorTipo.VIP,
            tipoViaje: rutaItem.tipoViaje,
            asientosPorTipo: rutaItem.asientosPorTipo,
          }));
          
          console.log('✅ Viajes procesados:', viajesDisponibles.length);
          setViajes(viajesDisponibles);
        } else {
          console.log('📭 No se encontraron rutas en la respuesta');
          setViajes([]);
        }
      } else {
        console.error('❌ Error en respuesta:', response.mensaje);
        setViajes([]);
      }
    } catch (error: any) {
      console.error('❌ Error loading routes:', error);
      setViajes([]);
      Alert.alert(
        'Error de Conexión', 
        'No se pudieron cargar las rutas. Verifica tu conexión a internet.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTrip = async (viaje: Viaje) => {
    try {
      // Buscar el viaje real usando frecuenciaId + fecha
      console.log('🔄 Buscando viaje real para frecuencia:', viaje.frecuenciaId, 'fecha:', fecha);
      const viajesResponse = await apiService.getViajesByDate(fecha);
      
      let viajeReal = null;
      if (viajesResponse.status === 'success') {
        // Buscar el viaje que corresponde a esta frecuencia
        viajeReal = viajesResponse.data.find((v: any) => v.frecuenciaId === viaje.frecuenciaId);
        console.log('✅ Viaje encontrado:', viajeReal);
      }
      
      // Si encontramos el viaje real, usar su ID, sino usar el frecuenciaId
      const viajeParaNavegar = viajeReal ? {
        ...viaje,
        id: viajeReal.id,
        viajeRealId: viajeReal.id
      } : viaje;
      
      navigation.navigate('TripDetails', { viaje: viajeParaNavegar });
    } catch (error) {
      console.error('Error buscando viaje real:', error);
      // Continuar con la navegación usando los datos disponibles
      navigation.navigate('TripDetails', { viaje });
    }
  };

  const handleNewSearch = () => {
    navigation.goBack();
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (viajes.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="bus-outline" size={64} color={COLORS.textSecondary} />
        <Text style={styles.emptyTitle}>Sin Rutas Disponibles</Text>
        <Text style={styles.emptySubtitle}>
          No encontramos rutas para {origen} → {destino} el {fecha}
        </Text>
        <TouchableOpacity style={styles.newSearchButton} onPress={handleNewSearch}>
          <Text style={styles.newSearchButtonText}>Nueva Búsqueda</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Rutas Disponibles</Text>
          <Text style={styles.headerSubtitle}>
            {origen} → {destino} • {fecha}
          </Text>
        </View>
      </View>

      {/* Results Count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {viajes.length} ruta{viajes.length !== 1 ? 's' : ''} encontrada{viajes.length !== 1 ? 's' : ''}
        </Text>
        <TouchableOpacity onPress={handleNewSearch} style={styles.modifySearchButton}>
          <Ionicons name="pencil" size={16} color={COLORS.primary} />
          <Text style={styles.modifySearchText}>Modificar</Text>
        </TouchableOpacity>
      </View>

      {/* Routes List */}
      <ScrollView style={styles.routesList} showsVerticalScrollIndicator={false}>
        {viajes.map((viaje) => (
          <RouteCard
            key={viaje.id}
            viaje={viaje}
            onSelect={() => handleSelectTrip(viaje)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

// Componente RouteCard
interface RouteCardProps {
  viaje: Viaje;
  onSelect: () => void;
}

const RouteCard: React.FC<RouteCardProps> = ({ viaje, onSelect }) => {
  const getAvailabilityColor = (available: number, total: number) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return COLORS.success;
    if (percentage > 20) return COLORS.warning;
    return COLORS.error;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <TouchableOpacity style={styles.routeCard} onPress={onSelect} activeOpacity={0.7}>
      {/* Header de la tarjeta */}
      <View style={styles.cardHeader}>
        <View style={styles.companyInfo}>
          <Text style={styles.companyName}>{viaje.cooperativaNombre}</Text>
          <View style={styles.timeInfo}>
            <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
            <Text style={styles.departureTime}>{formatTime(viaje.horaSalida)}</Text>
          </View>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Desde</Text>
          <Text style={styles.price}>{formatPrice(viaje.precio)}</Text>
        </View>
      </View>

      {/* Información del viaje */}
      <View style={styles.tripInfo}>
        <View style={styles.routeInfo}>
          <View style={styles.locationRow}>
            <View style={styles.locationDot} />
            <Text style={styles.locationText}>{viaje.origen}</Text>
          </View>
          <View style={styles.routeLine} />
          <View style={styles.locationRow}>
            <View style={[styles.locationDot, { backgroundColor: COLORS.error }]} />
            <Text style={styles.locationText}>{viaje.destino}</Text>
          </View>
        </View>

        <View style={styles.durationInfo}>
          <Ionicons name="car-outline" size={20} color={COLORS.primary} />
          <Text style={styles.durationText}>{formatDuration(viaje.duracionEstimadaMin)}</Text>
        </View>
      </View>

      {/* Disponibilidad */}
      <View style={styles.availabilityContainer}>
        <View style={styles.availabilityInfo}>
          <Ionicons 
            name="people-outline" 
            size={16} 
            color={getAvailabilityColor(viaje.asientosDisponibles, viaje.asientosTotal)} 
          />
          <Text style={[
            styles.availabilityText, 
            { color: getAvailabilityColor(viaje.asientosDisponibles, viaje.asientosTotal) }
          ]}>
            {viaje.asientosDisponibles} asientos disponibles
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
      </View>
    </TouchableOpacity>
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

  headerContent: {
    flex: 1,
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

  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
  },

  resultsCount: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },

  modifySearchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  modifySearchText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },

  routesList: {
    flex: 1,
    padding: SPACING.md,
  },

  routeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },

  companyInfo: {
    flex: 1,
  },

  companyName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },

  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  departureTime: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  priceContainer: {
    alignItems: 'flex-end',
  },

  priceLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },

  price: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.success,
  },

  tripInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  routeInfo: {
    flex: 1,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },

  locationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: SPACING.sm,
  },

  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: COLORS.border,
    marginLeft: 3,
    marginRight: SPACING.sm,
    marginBottom: SPACING.xs,
  },

  locationText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    fontWeight: '500',
  },

  durationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  durationText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  availabilityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  availabilityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  availabilityText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.background,
  },

  emptyTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },

  emptySubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },

  newSearchButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 12,
  },

  newSearchButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.surface,
  },
});
