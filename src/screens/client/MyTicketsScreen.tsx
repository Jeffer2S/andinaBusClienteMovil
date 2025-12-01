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
import { RootStackParamList, Boleto } from '../../types';
import { andinoBusApi } from '../../services/andinoBusApi';
import { useTickets } from '../../contexts';

type MyTicketsNavigationProp = StackNavigationProp<RootStackParamList, 'MyTickets'>;

interface Props {
  navigation: MyTicketsNavigationProp;
}

export const MyTicketsScreen: React.FC<Props> = ({ navigation }) => {
  const { boletos: boletosContext, loadBoletos: loadBoletosContext } = useTickets();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'activos' | 'pasados'>('activos');

  const loadBoletos = async () => {
    try {
      setLoading(true);
      
      // Intentar obtener boletos del backend
      try {
        const response = await andinoBusApi.getMyTickets();
        if (response.status === 'success' && response.data) {
          console.log('✅ Boletos cargados desde el backend');
          // Si el backend funciona, no hacer nada porque ya tenemos los del context
        }
      } catch (backendError) {
        console.log('📋 Backend no disponible, usando boletos del Context');
      }

      // Cargar boletos del Context/AsyncStorage
      await loadBoletosContext();
    } catch (error: any) {
      console.error('Error loading tickets:', error);
      Alert.alert('Error', 'No se pudieron cargar los boletos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadBoletos();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadBoletos();
  };

  const getFilteredBoletos = () => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    
    if (activeTab === 'activos') {
      return boletosContext.filter((b: Boleto) => 
        b.estado === 'emitido' && (b.fecha || '') >= today
      );
    } else {
      return boletosContext.filter((b: Boleto) => 
        b.estado === 'usado' || 
        b.estado === 'anulado' || 
        (b.estado === 'emitido' && (b.fecha || '') < today)
      );
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'emitido':
        return COLORS.success;
      case 'usado':
        return COLORS.textSecondary;
      case 'cancelado':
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
      case 'cancelado':
        return 'Cancelado';
      default:
        return estado;
    }
  };

  const handleBoletoPress = (boleto: Boleto) => {
    navigation.navigate('TicketDetail', { boleto });
  };

  const renderBoletoCard = (boleto: Boleto) => {
    const estadoColor = getEstadoColor(boleto.estado);
    const estadoLabel = getEstadoLabel(boleto.estado);

    return (
      <TouchableOpacity
        key={boleto.codigo}
        style={styles.boletoCard}
        onPress={() => handleBoletoPress(boleto)}
        activeOpacity={0.7}
      >
        {/* Header con estado */}
        <View style={styles.boletoHeader}>
          <View style={styles.routeContainer}>
            <Text style={styles.ciudad}>{boleto.origen}</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.primary} />
            <Text style={styles.ciudad}>{boleto.destino}</Text>
          </View>
          <View style={[styles.estadoBadge, { backgroundColor: `${estadoColor}20` }]}>
            <Text style={[styles.estadoText, { color: estadoColor }]}>
              {estadoLabel}
            </Text>
          </View>
        </View>

        {/* Información principal */}
        <View style={styles.boletoBody}>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>{boleto.fecha}</Text>
            <Ionicons name="time-outline" size={18} color={COLORS.textSecondary} style={{ marginLeft: 16 }} />
            <Text style={styles.infoText}>{boleto.horaSalida}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="business-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>{boleto.cooperativaNombre}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="list-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>Asiento(s): {boleto.asientos?.join(', ')}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.footerRow}>
            <View>
              <Text style={styles.codigoLabel}>Código</Text>
              <Text style={styles.codigoText}>{boleto.codigo}</Text>
            </View>
            <Text style={styles.precioText}>${(boleto.precio || 0).toFixed(2)}</Text>
          </View>
        </View>

        {/* Indicador de ver más */}
        <View style={styles.verMasContainer}>
          <Text style={styles.verMasText}>Ver QR y detalles</Text>
          <Ionicons name="chevron-forward" size={18} color={COLORS.primary} />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const filteredBoletos = getFilteredBoletos();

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
        <Text style={styles.headerTitle}>Mis Boletos</Text>
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Ionicons name="home-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'activos' && styles.activeTab]}
          onPress={() => setActiveTab('activos')}
        >
          <Text style={[styles.tabText, activeTab === 'activos' && styles.activeTabText]}>
            Activos ({boletosContext.filter((b: Boleto) => b.estado === 'emitido').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'pasados' && styles.activeTab]}
          onPress={() => setActiveTab('pasados')}
        >
          <Text style={[styles.tabText, activeTab === 'pasados' && styles.activeTabText]}>
            Pasados ({boletosContext.filter((b: Boleto) => b.estado === 'usado' || b.estado === 'anulado').length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Lista de boletos */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredBoletos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="ticket-outline" size={80} color={COLORS.border} />
            <Text style={styles.emptyTitle}>No hay boletos</Text>
            <Text style={styles.emptyText}>
              {activeTab === 'activos'
                ? 'No tienes boletos activos en este momento'
                : 'No tienes boletos pasados'}
            </Text>
            {activeTab === 'activos' && (
              <TouchableOpacity
                style={styles.searchButton}
                onPress={() => navigation.navigate('SearchRoutes')}
              >
                <Text style={styles.searchButtonText}>Buscar Rutas</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredBoletos.map(renderBoletoCard)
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
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  boletoCard: {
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
  boletoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: `${COLORS.primary}10`,
  },
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  ciudad: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  estadoBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  estadoText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  boletoBody: {
    padding: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  infoText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginLeft: SPACING.xs,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codigoLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  codigoText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  precioText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  verMasContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    backgroundColor: `${COLORS.primary}05`,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  verMasText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
    marginRight: SPACING.xs,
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
