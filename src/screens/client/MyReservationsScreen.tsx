import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';
import { LoadingScreen } from '../../components';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { RootStackParamList, Reserva } from '../../types';
import { andinoBusApi } from '../../services/andinoBusApi';
import { useReservations } from '../../contexts';

type MyReservationsNavigationProp = StackNavigationProp<RootStackParamList, 'MyReservations'>;

interface Props {
  navigation: MyReservationsNavigationProp;
}

// Datos de prueba para reservas
const MOCK_RESERVAS: Reserva[] = [
  {
    id: 1,
    viajeId: 101,
    usuarioId: '1',
    tramoDestino: 'Guayaquil',
    asientos: ['15A'],
    tipoAsiento: 'Normal',
    precio: 12.50,
    estado: 'pagado',
    fechaCreacion: '2025-11-28T10:30:00',
    fechaExpiracion: '2025-12-05T08:00:00',
    origen: 'Quito',
    destino: 'Guayaquil',
    fecha: '2025-12-05',
    horaSalida: '08:00',
    cooperativaNombre: 'Panamericana',
  },
  {
    id: 2,
    viajeId: 102,
    usuarioId: '1',
    tramoDestino: 'Loja',
    asientos: ['12A', '12B'],
    tipoAsiento: 'Normal',
    precio: 25.00,
    estado: 'pendiente',
    fechaCreacion: '2025-11-29T14:20:00',
    fechaExpiracion: '2025-11-29T14:35:00', // 15 minutos después
    origen: 'Cuenca',
    destino: 'Loja',
    fecha: '2025-12-08',
    horaSalida: '15:30',
    cooperativaNombre: 'Loja Internacional',
  },
  {
    id: 3,
    viajeId: 103,
    usuarioId: '1',
    tramoDestino: 'Cuenca',
    asientos: ['8A'],
    tipoAsiento: 'Normal',
    precio: 8.00,
    estado: 'caducado',
    fechaCreacion: '2025-11-20T09:00:00',
    fechaExpiracion: '2025-11-20T09:15:00',
    origen: 'Quito',
    destino: 'Cuenca',
    fecha: '2025-11-25',
    horaSalida: '10:00',
    cooperativaNombre: 'Turismo Oriental',
  },
];

export const MyReservationsScreen: React.FC<Props> = ({ navigation }) => {
  const { reservas: reservasContext, loadReservas: loadReservasContext } = useReservations();
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterEstado, setFilterEstado] = useState<'todos' | 'pendiente' | 'pagado' | 'caducado' | 'cancelado'>('todos');

  const loadReservas = async () => {
    try {
      setLoading(true);
      
      // Cargar reservas del contexto local primero
      await loadReservasContext();
      
      // Intentar obtener reservas del backend
      try {
        const response = await andinoBusApi.getMyReservations();
        if (response.status === 'success' && response.data) {
          // Combinar reservas del backend con las del contexto local
          const reservasBackend = response.data;
          const reservasCombinadas = [...reservasContext];
          
          // Agregar reservas del backend que no estén en el contexto
          reservasBackend.forEach(reservaBackend => {
            const existe = reservasContext.some(r => r.id === reservaBackend.id);
            if (!existe) {
              reservasCombinadas.push(reservaBackend);
            }
          });
          
          setReservas(reservasCombinadas);
          console.log('✅ Reservas cargadas (backend + local):', reservasCombinadas.length);
        } else {
          throw new Error('Backend no disponible');
        }
      } catch (backendError) {
        console.log('📋 Backend no disponible, usando solo reservas locales');
        // Si el backend falla, usar solo las reservas del contexto
        if (reservasContext.length > 0) {
          setReservas(reservasContext);
          console.log('✅ Reservas cargadas desde contexto:', reservasContext.length);
        } else {
          // Si tampoco hay en el contexto, usar datos mock
          setReservas(MOCK_RESERVAS);
          console.log('📦 Usando reservas mock');
        }
      }
    } catch (error: any) {
      console.error('Error loading reservations:', error);
      Alert.alert('Error', 'No se pudieron cargar las reservas');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadReservas();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadReservas();
  };

  const getFilteredReservas = () => {
    if (filterEstado === 'todos') {
      return reservas;
    }
    return reservas.filter(r => r.estado === filterEstado);
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return COLORS.warning;
      case 'pagado':
        return COLORS.success;
      case 'expirado':
        return COLORS.textSecondary;
      case 'cancelado':
        return COLORS.error;
      default:
        return COLORS.textSecondary;
    }
  };

  const getEstadoLabel = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'Pendiente Pago';
      case 'pagado':
        return 'Pagado';
      case 'caducado':
        return 'Expirado';
      case 'cancelado':
        return 'Cancelado';
      default:
        return estado;
    }
  };

  const handleReservaPress = (reserva: Reserva) => {
    navigation.navigate('ReservationDetail', { reservaId: reserva.id });
  };

  const handlePayReserva = (reserva: Reserva) => {
    navigation.navigate('Payment', { reservaId: reserva.id });
  };

  const handleCancelReserva = async (reserva: Reserva) => {
    Alert.alert(
      'Cancelar Reserva',
      `¿Estás seguro que deseas cancelar la reserva #${reserva.id}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, Cancelar',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await andinoBusApi.cancelReservation(reserva.id);
              if (response.status === 'success') {
                Alert.alert('Éxito', 'Reserva cancelada correctamente');
                loadReservas();
              }
            } catch (error: any) {
              console.log('📋 Error al cancelar, actualizando datos de prueba');
              // En modo prueba, actualizar estado localmente
              setReservas(prev => 
                prev.map(r => r.id === reserva.id ? { ...r, estado: 'cancelado' } : r)
              );
              Alert.alert('Éxito', 'Reserva cancelada (modo prueba)');
            }
          },
        },
      ]
    );
  };

  const renderReservaCard = (reserva: Reserva) => {
    const estadoColor = getEstadoColor(reserva.estado);
    const estadoLabel = getEstadoLabel(reserva.estado);
    const canPay = reserva.estado === 'pendiente';
    const canCancel = reserva.estado === 'pendiente';

    return (
      <TouchableOpacity
        key={reserva.id}
        style={styles.reservaCard}
        onPress={() => handleReservaPress(reserva)}
        activeOpacity={0.7}
      >
        {/* Header con código y estado */}
        <View style={styles.reservaHeader}>
          <View>
            <Text style={styles.codigoText}>Reserva #{reserva.id}</Text>
            <Text style={styles.fechaReservaText}>
              Reservado: {new Date(reserva.fechaCreacion).toLocaleDateString()}
            </Text>
          </View>
          <View style={[styles.estadoBadge, { backgroundColor: `${estadoColor}20` }]}>
            <Text style={[styles.estadoText, { color: estadoColor }]}>
              {estadoLabel}
            </Text>
          </View>
        </View>

        {/* Ruta */}
        <View style={styles.routeContainer}>
          <View style={styles.routeInfo}>
            <Text style={styles.ciudadText}>{reserva.origen}</Text>
            <Text style={styles.horaText}>{reserva.fecha}</Text>
          </View>
          <Ionicons name="arrow-forward" size={24} color={COLORS.primary} />
          <View style={styles.routeInfo}>
            <Text style={styles.ciudadText}>{reserva.destino}</Text>
            <Text style={styles.horaText}>{reserva.horaSalida}</Text>
          </View>
        </View>

        {/* Detalles */}
        <View style={styles.detallesContainer}>
          <View style={styles.detalleRow}>
            <Ionicons name="business-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.detalleText}>{reserva.cooperativaNombre}</Text>
          </View>
          <View style={styles.detalleRow}>
            <Ionicons name="people-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.detalleText}>{reserva.asientos.length} asiento(s): {reserva.asientos.join(', ')}</Text>
          </View>
        </View>

        {/* Precio y acciones */}
        <View style={styles.footerContainer}>
          <View>
            <Text style={styles.montoLabel}>Total</Text>
            <Text style={styles.montoText}>${reserva.precio.toFixed(2)}</Text>
          </View>
          <View style={styles.actionsContainer}>
            {canPay && (
              <TouchableOpacity
                style={styles.payButton}
                onPress={() => handlePayReserva(reserva)}
              >
                <Ionicons name="card-outline" size={18} color={COLORS.surface} />
                <Text style={styles.payButtonText}>Pagar</Text>
              </TouchableOpacity>
            )}
            {canCancel && (
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => handleCancelReserva(reserva)}
              >
                <Ionicons name="close-circle-outline" size={18} color={COLORS.error} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Timer para pendientes */}
        {reserva.estado === 'pendiente' && reserva.fechaExpiracion && (
          <View style={styles.timerContainer}>
            <Ionicons name="time-outline" size={16} color={COLORS.warning} />
            <Text style={styles.timerText}>
              Expira: {new Date(reserva.fechaExpiracion).toLocaleString()}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderFilterButtons = () => {
    const filters: Array<{ key: typeof filterEstado; label: string }> = [
      { key: 'todos', label: 'Todos' },
      { key: 'pendiente', label: 'Pendientes' },
      { key: 'pagado', label: 'Pagados' },
      { key: 'caducado', label: 'Expirados' },
    ];

    return (
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filtersContainer}
      >
        {filters.map(filter => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterButton,
              filterEstado === filter.key && styles.filterButtonActive,
            ]}
            onPress={() => setFilterEstado(filter.key)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterEstado === filter.key && styles.filterButtonTextActive,
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const filteredReservas = getFilteredReservas();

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
        <Text style={styles.headerTitle}>Mis Reservas</Text>
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Ionicons name="home-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Filtros */}
      {renderFilterButtons()}

      {/* Lista de reservas */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredReservas.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={80} color={COLORS.border} />
            <Text style={styles.emptyTitle}>No hay reservas</Text>
            <Text style={styles.emptyText}>
              {filterEstado === 'todos'
                ? 'No tienes reservas en este momento'
                : `No tienes reservas con estado "${getEstadoLabel(filterEstado)}"`}
            </Text>
            <TouchableOpacity
              style={styles.searchButton}
              onPress={() => navigation.navigate('SearchRoutes')}
            >
              <Text style={styles.searchButtonText}>Buscar Rutas</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredReservas.map(renderReservaCard)
        )}
      </ScrollView>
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
  homeButton: {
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
  filtersScroll: {
    backgroundColor: COLORS.surface,
    maxHeight: 50,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    gap: SPACING.xs,
  },
  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: COLORS.surface,
    fontWeight: '600',
    fontSize: FONT_SIZES.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  reservaCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  reservaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: `${COLORS.primary}08`,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  codigoText: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  fechaReservaText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  estadoBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  estadoText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
  },
  routeInfo: {
    flex: 1,
  },
  ciudadText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  horaText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  detallesContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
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
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  montoLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  montoText: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 12,
    gap: SPACING.xs,
  },
  payButtonText: {
    color: COLORS.surface,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  cancelButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: `${COLORS.error}20`,
    borderRadius: 12,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: `${COLORS.warning}15`,
    gap: SPACING.xs,
  },
  timerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.warning,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  searchButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 12,
  },
  searchButtonText: {
    color: COLORS.surface,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});
