import React, { useState, useEffect, useCallback } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { useReservations, useTickets } from '../../contexts';
import { apiService } from '../../services/apiService';
import { CustomButton } from '../../components';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { getRoleDisplayName, formatTime, formatPrice } from '../../utils';
import { RootStackParamList, Reserva, Boleto } from '../../types';

type ClientHomeNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: ClientHomeNavigationProp;
}

export const ClientHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { reservas: reservasContext, loadReservas: loadReservasContext } = useReservations();
  const { boletos: boletosContext, loadBoletos: loadBoletosContext } = useTickets();
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [boletos, setBoletos] = useState<Boleto[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  const loadReservas = async () => {
    try {
      // Cargar desde los contextos primero
      await Promise.all([loadReservasContext(), loadBoletosContext()]);
      
      // Intentar obtener datos del backend
      try {
        const [reservasResponse, boletosResponse] = await Promise.all([
          apiService.getMyReservations(),
          apiService.getMyTickets()
        ]);
        
        if (reservasResponse.status === 'success' && reservasResponse.data) {
          // Combinar backend con contexto
          const reservasCombinadas = [...reservasContext];
          reservasResponse.data.forEach(reservaBackend => {
            const existe = reservasContext.some(r => r.id === reservaBackend.id);
            if (!existe) reservasCombinadas.push(reservaBackend);
          });
          setReservas(reservasCombinadas);
        } else {
          throw new Error('Backend no disponible');
        }

        if (boletosResponse.status === 'success' && boletosResponse.data) {
          // Combinar backend con contexto
          const boletosCombinados = [...boletosContext];
          boletosResponse.data.forEach(boletoBackend => {
            const existe = boletosContext.some(b => b.codigo === boletoBackend.codigo);
            if (!existe) boletosCombinados.push(boletoBackend);
          });
          setBoletos(boletosCombinados);
        } else {
          throw new Error('Backend no disponible');
        }
      } catch (backendError) {
        console.log('📋 Backend no disponible, usando solo datos locales');
        // Si el backend falla, usar los datos de los contextos
        if (reservasContext.length > 0 || boletosContext.length > 0) {
          setReservas(reservasContext);
          setBoletos(boletosContext);
          console.log('✅ Usando datos de contextos:', {
            reservas: reservasContext.length,
            boletos: boletosContext.length,
          });
        } else {
          // Si tampoco hay datos en contextos, usar mock
          console.log('📦 Usando datos mock');
          setReservas([
            {
              id: 1,
              viajeId: 101,
              usuarioId: user?.sub || '1',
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
          ]);
          
          setBoletos([
            {
              codigo: 'BOL001AB',
              reservaId: 1,
              estado: 'emitido',
              qr: 'QR-CODE-DATA-001',
              origen: 'Quito',
              destino: 'Guayaquil',
              fecha: '2025-12-05',
              horaSalida: '08:00',
              asientos: ['15A'],
              precio: 12.50,
              cooperativaNombre: 'Panamericana',
            },
          ]);
        }
      }
    } catch (error: any) {
      console.error('Error loading user data:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  // Cargar reservas cuando se monta el componente o cuando se enfoca la pantalla
  useFocusEffect(
    useCallback(() => {
      loadReservas();
    }, [])
  );

  // Calcular estadísticas de reservas y boletos
  const getPendingReservations = () => {
    return reservas.filter(r => 
      r.estado === 'pendiente' || r.estado === 'pagado'
    ).length;
  };

  const getActiveTickets = () => {
    return boletos.filter(b => b.estado === 'emitido').length;
  };

  const getTotalTrips = () => {
    return boletos.filter(b => b.estado === 'usado').length;
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Cerrar Sesión', 
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const menuItems = [
    {
      id: 'searchRoutes',
      title: 'Buscar Rutas',
      description: 'Encuentra rutas de buses disponibles',
      icon: 'search',
      color: COLORS.primary,
      onPress: () => {
        navigation.navigate('SearchRoutes');
      },
    },
    {
      id: 'myTickets',
      title: 'Mis Boletos',
      description: 'Ve tus boletos activos y pasados',
      icon: 'ticket',
      color: COLORS.secondary,
      onPress: () => {
        navigation.navigate('MyTickets');
      },
    },
    {
      id: 'reservations',
      title: 'Mis Reservas',
      description: 'Gestiona tus reservas pendientes',
      icon: 'calendar',
      color: COLORS.accent,
      onPress: () => {
        navigation.navigate('MyReservations');
      },
    },
    {
      id: 'profile',
      title: 'Mi Perfil',
      description: 'Edita tu información personal',
      icon: 'person',
      color: COLORS.success,
      onPress: () => {
        navigation.navigate('Profile');
      },
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeText}>¡Hola!</Text>
          <Text style={styles.userName}>{user?.nombres} {user?.apellidos}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.roleContainer}>
            <Ionicons name="bus" size={14} color={COLORS.surface} style={{ marginRight: 4 }} />
            <Text style={styles.roleText}>AndinoBus Cliente</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      {/* Quick Stats */}
      {/* <View style={styles.statsContainer}>
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => navigation.navigate('MyReservations')}
          activeOpacity={0.7}
        >
          <Ionicons name="calendar-outline" size={24} color={COLORS.primary} />
          <Text style={styles.statNumber}>
            {loadingStats ? '...' : getPendingReservations()}
          </Text>
          <Text style={styles.statLabel}>Reservas Activas</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => navigation.navigate('MyTickets')}
          activeOpacity={0.7}
        >
          <Ionicons name="ticket-outline" size={24} color={COLORS.secondary} />
          <Text style={styles.statNumber}>
            {loadingStats ? '...' : getActiveTickets()}
          </Text>
          <Text style={styles.statLabel}>Boletos Activos</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => navigation.navigate('MyTickets')}
          activeOpacity={0.7}
        >
          <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.success} />
          <Text style={styles.statNumber}>
            {loadingStats ? '...' : getTotalTrips()}
          </Text>
          <Text style={styles.statLabel}>Viajes Realizados</Text>
        </TouchableOpacity>
      </View> */}

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        <Text style={styles.sectionTitle}>¿Qué deseas hacer?</Text>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.menuItem}
            onPress={item.onPress}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIcon, { backgroundColor: `${item.color}20` }]}>
              <Ionicons name={item.icon as any} size={24} color={item.color} />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick Actions */}
      {/* <View style={styles.quickActionsContainer}>
        <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
        <View style={styles.quickActionsRow}>
          <CustomButton
            title="Buscar Rutas"
            onPress={() => navigation.navigate('SearchRoutes')}
            variant="primary"
            size="medium"
            style={styles.quickActionButton}
          />
          <CustomButton
            title="Mis Boletos"
            onPress={() => navigation.navigate('MyTickets')}
            variant="outline"
            size="medium"
            style={styles.quickActionButton}
          />
        </View>
      </View> */}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  contentContainer: {
    padding: SPACING.lg,
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
    paddingTop: SPACING.lg,
  },
  
  welcomeContainer: {
    flex: 1,
  },
  
  welcomeText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },

  userName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  
  userEmail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  
  roleContainer: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  roleText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.surface,
    fontWeight: '500',
  },
  
  logoutButton: {
    padding: SPACING.sm,
    borderRadius: 8,
    backgroundColor: `${COLORS.error}20`,
  },
  
  statsContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    transform: [{ scale: 1 }],
  },
  
  statNumber: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  
  menuContainer: {
    marginBottom: SPACING.xl,
  },
  
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  
  menuIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  
  menuContent: {
    flex: 1,
  },
  
  menuTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  
  menuDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  
  quickActionsContainer: {
    marginBottom: SPACING.xl,
  },
  
  quickActionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  
  quickActionButton: {
    flex: 1,
  },
});
