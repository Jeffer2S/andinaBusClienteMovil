import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { CustomButton, CustomInput, LoadingScreen } from '../../components';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { apiService } from '../../services/apiService';
import { RootStackParamList, BuscarRutasRequest } from '../../types';

type SearchRoutesNavigationProp = StackNavigationProp<RootStackParamList, 'SearchRoutes'>;
type SearchRoutesRouteProp = RouteProp<RootStackParamList, 'SearchRoutes'>;

interface Props {
  navigation: SearchRoutesNavigationProp;
  route: SearchRoutesRouteProp;
}

export const SearchRoutesScreen: React.FC<Props> = ({ navigation }) => {
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
  const [loading, setLoading] = useState(false);

  const validateForm = (): boolean => {
    if (!origen.trim()) {
      Alert.alert('Error', 'Por favor ingresa la ciudad de origen');
      return false;
    }
    if (!destino.trim()) {
      Alert.alert('Error', 'Por favor ingresa la ciudad de destino');
      return false;
    }

    if (origen.toLowerCase() === destino.toLowerCase()) {
      Alert.alert('Error', 'El origen y destino no pueden ser la misma ciudad');
      return false;
    }

    // Validar fecha si está presente
    if (fecha) {
      const today = new Date().toISOString().split('T')[0];
      if (fecha < today) {
        Alert.alert('Error', 'No puedes buscar viajes en fechas pasadas');
        return false;
      }
    }

    return true;
  };

  const handleSearch = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      const searchParams: BuscarRutasRequest = {
        origen: origen.trim(),
        destino: destino.trim(),
      };

      console.log('🔍 Buscando rutas con parámetros:', searchParams);
      const response = await apiService.searchRoutes(searchParams);
      console.log('📍 Respuesta de búsqueda:', JSON.stringify(response, null, 2));

      if (response.status === 'success') {
        // Navegar siempre a RouteResults, incluso si no hay rutas (para mostrar mensaje)
        navigation.navigate('RouteResults', {
          origen: searchParams.origen,
          destino: searchParams.destino,
          fecha, // Pasamos la fecha seleccionada para filtrar en el cliente
        });
      } else {
        Alert.alert(
          'Error', 
          response.mensaje || 'Error al buscar rutas. Inténtalo nuevamente.'
        );
      }
    } catch (error: any) {
      console.error('Error searching routes:', error);
      Alert.alert(
        'Error',
        error.mensaje || 'Error al buscar rutas. Inténtalo nuevamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSwapCities = () => {
    const temp = origen;
    setOrigen(destino);
    setDestino(temp);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="search" size={32} color={COLORS.primary} />
        <Text style={styles.title}>Buscar Rutas</Text>
        <Text style={styles.subtitle}>
          Encuentra rutas de buses para tu viaje
        </Text>
      </View>

      {/* Search Form */}
      <View style={styles.formContainer}>
        {/* Origen */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Ciudad de Origen</Text>
          <CustomInput
            value={origen}
            onChangeText={setOrigen}
            placeholder="Ej. Quito, Guayaquil, Cuenca..."
            leftIcon="location-outline"
            autoCapitalize="words"
            style={styles.input}
          />
        </View>

        {/* Swap Button */}
        <View style={styles.swapButtonContainer}>
          <TouchableOpacity style={styles.swapButton} onPress={handleSwapCities}>
            <Ionicons name="swap-vertical" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Destino */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Ciudad de Destino</Text>
          <CustomInput
            value={destino}
            onChangeText={setDestino}
            placeholder="Ej. Ambato, Riobamba, Latacunga..."
            leftIcon="flag-outline"
            autoCapitalize="words"
            style={styles.input}
          />
        </View>

        {/* Fecha */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Fecha de Viaje</Text>
          <CustomInput
            value={fecha}
            onChangeText={setFecha}
            placeholder="YYYY-MM-DD (opcional para filtrar)"
            leftIcon="calendar-outline"
            keyboardType="numeric"
            style={styles.input}
          />
          {/* <Text style={styles.dateHint}>
            Opcional: Formato Año-Mes-Día (ej. 2024-12-25) para filtrar resultados
          </Text> */}
        </View>

        {/* Search Button */}
        <CustomButton
          title="🔍 Buscar Rutas"
          onPress={handleSearch}
          variant="primary"
          size="large"
          style={styles.searchButton}
        />
      </View>

      {/* Quick Cities */}
      {/* <View style={styles.quickCitiesContainer}>
        <Text style={styles.quickCitiesTitle}>Ciudades Populares</Text>
        <View style={styles.citiesGrid}>
          {['Quito', 'Guayaquil', 'Cuenca', 'Ambato', 'Riobamba', 'Latacunga'].map((city) => (
            <CustomButton
              key={city}
              title={city}
              onPress={() => {
                if (!origen) {
                  setOrigen(city);
                } else if (!destino && city !== origen) {
                  setDestino(city);
                }
              }}
              variant="outline"
              size="small"
              style={styles.cityButton}
            />
          ))}
        </View>
      </View> */}

      {/* Tips */}
      {/* <View style={styles.tipsContainer}>
        <Text style={styles.tipsTitle}>💡 Consejos</Text>
        <Text style={styles.tipText}>• Reserva con anticipación para mejores precios</Text>
        <Text style={styles.tipText}>• Verifica los horarios de salida disponibles</Text>
        <Text style={styles.tipText}>• Llega 30 minutos antes de la salida</Text>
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
    alignItems: 'center',
    marginBottom: SPACING.xl,
    paddingTop: SPACING.lg,
  },

  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },

  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  formContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },

  inputContainer: {
    marginBottom: SPACING.lg,
  },

  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  input: {
    marginBottom: 0,
  },

  dateHint: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontStyle: 'italic',
  },

  swapButtonContainer: {
    alignItems: 'center',
    marginVertical: SPACING.sm,
  },

  swapButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  searchButton: {
    marginTop: SPACING.md,
  },

  quickCitiesContainer: {
    marginBottom: SPACING.xl,
  },

  quickCitiesTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  citiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  cityButton: {
    minWidth: 80,
    flex: 0,
  },

  tipsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },

  tipsTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  tipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    lineHeight: 20,
  },
});
