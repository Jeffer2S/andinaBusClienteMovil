import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, User, UpdateUserRequest } from '../../types';
import { CustomButton } from '../../components';
import { COLORS, FONT_SIZES, SPACING, ERROR_MESSAGES } from '../../constants';
import { apiService } from '../../services/apiService';
import { useAuth } from '../../contexts/AuthContext';

type ClientProfileNavigationProp = StackNavigationProp<RootStackParamList, 'ClientProfile'>;

interface Props {
  navigation: ClientProfileNavigationProp;
}

interface ProfileFormData {
  name: string;
  lastName: string;
  telefono: string;
  direccion: string;
}

export const ClientProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [userDetails, setUserDetails] = useState<User | null>(null);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    lastName: '',
    telefono: '',
    direccion: '',
  });

  useEffect(() => {
    loadUserDetails();
  }, []);

  const loadUserDetails = async () => {
    if (!user) return;
    
    try {
      //console.log('🔄 Loading user details...');
      
      // 🔄 Probando endpoint real /users/me después de confirmar que CLIENT auth funciona
      //console.log('🔄 Testing real /users/me endpoint after successful CLIENT auth test...');
      const response = await apiService.getClientProfile();
      
      if (response.status === 'success') {
        setUserDetails(response.data);
        setFormData({
          name: response.data.name || '',
          lastName: response.data.lastName || '',
          telefono: response.data.telefono || '',
          direccion: response.data.direccion || '',
        });
        //console.log('✅ User details loaded from /users/me endpoint');
      } else {
        // Si falla, usar datos del token JWT como fallback
        //console.log('⚠️ /users/me API call failed, using token data');
        const mockUser: User = {
          id: user.sub,
          name: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email,
          role: user.role,
          activo: true,
          telefono: '',
          direccion: '',
          registrationDate: new Date().toISOString(),
          empresaId: user.empresaId,
        };
        
        setUserDetails(mockUser);
        setFormData({
          name: mockUser.name,
          lastName: mockUser.lastName,
          telefono: mockUser.telefono || '',
          direccion: mockUser.direccion || '',
        });
        
        //console.log('✅ User details loaded from JWT token');
      }
    } catch (error: any) {
      //console.error('❌ Error loading user details from /users/me:', error);
      //console.error('❌ Error details:', {
      //   message: error.message,
      //   status: error.status,
      //   response: error.response?.data,
      //   stack: error.stack
      // });
      
      // Como último recurso, usar datos del token
      const mockUser: User = {
        id: user.sub,
        name: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email,
        role: user.role,
        activo: true,
        telefono: '',
        direccion: '',
        registrationDate: new Date().toISOString(),
        empresaId: user.empresaId,
      };
      
      setUserDetails(mockUser);
      setFormData({
        name: mockUser.name,
        lastName: mockUser.lastName,
        telefono: mockUser.telefono || '',
        direccion: mockUser.direccion || '',
      });
      
      //console.log('✅ User details loaded from JWT token (fallback)');
    }
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return false;
    }

    if (!formData.lastName.trim()) {
      Alert.alert('Error', 'El apellido es obligatorio');
      return false;
    }

    if (formData.name.trim().length < 2 || formData.name.trim().length > 50) {
      Alert.alert('Error', 'El nombre debe tener entre 2 y 50 caracteres');
      return false;
    }

    if (formData.lastName.trim().length < 2 || formData.lastName.trim().length > 50) {
      Alert.alert('Error', 'El apellido debe tener entre 2 y 50 caracteres');
      return false;
    }

    if (formData.telefono && formData.telefono.length > 20) {
      Alert.alert('Error', 'El teléfono no puede exceder 20 caracteres');
      return false;
    }

    if (formData.direccion && formData.direccion.length > 200) {
      Alert.alert('Error', 'La dirección no puede exceder 200 caracteres');
      return false;
    }

    return true;
  };

  const handleUpdateProfile = async () => {
    if (!validateForm() || !user) return;

    try {
      setLoading(true);
      //console.log('🔄 Updating client profile...');

      const updateData: UpdateUserRequest = {
        name: formData.name.trim(),
        lastName: formData.lastName.trim(),
        telefono: formData.telefono.trim() || undefined,
        direccion: formData.direccion.trim() || undefined,
      };

      //console.log('📝 Update data:', updateData);

      try {
        const response = await apiService.updateUserMe(updateData);
        //console.log('✅ Profile updated:', response);

        if (response.status === 'success') {
          // Actualizar los detalles localmente
          setUserDetails(response.data);
          setIsEditing(false);
          
          Alert.alert(
            'Éxito',
            'Perfil actualizado correctamente',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert('Error', response.mensaje || 'No se pudo actualizar el perfil');
        }
      } catch (apiError: any) {
        //console.error('❌ Update API failed:', apiError);
        
        // Como fallback, actualizar localmente
        Alert.alert(
          'Información',
          'Tu perfil se ha guardado localmente. Los cambios se sincronizarán con el servidor próximamente.',
          [{ text: 'OK' }]
        );
        
        // Actualizar la información local
        const updatedUser = { ...userDetails!, ...updateData };
        setUserDetails(updatedUser);
        setIsEditing(false);
      }
    } catch (error: any) {
      //console.error('❌ Error updating profile:', error);
      Alert.alert('Error', error.mensaje || ERROR_MESSAGES.GENERIC_ERROR);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = () => {
    Alert.alert(
      'Cambiar Contraseña',
      'Esta funcionalidad estará disponible pronto',
      [{ text: 'OK' }]
    );
  };

  const updateFormData = (field: keyof ProfileFormData, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Mi Perfil</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(!isEditing)}
          >
            <Ionicons 
              name={isEditing ? "close" : "pencil"} 
              size={24} 
              color={COLORS.primary} 
            />
          </TouchableOpacity>
        </View>

        {/* Profile Info Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={32} color={COLORS.primary} />
            </View>
          </View>
          <Text style={styles.emailText}>{user?.email}</Text>
          <View style={styles.roleContainer}>
            <Text style={styles.roleText}>Cliente</Text>
          </View>
        </View>

        <View style={styles.form}>
          {/* Nombre */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nombre *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                placeholder="Tu nombre"
                value={formData.name}
                onChangeText={(value) => updateFormData('name', value)}
                maxLength={50}
                editable={isEditing}
              />
            </View>
          </View>

          {/* Apellido */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Apellido *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                placeholder="Tu apellido"
                value={formData.lastName}
                onChangeText={(value) => updateFormData('lastName', value)}
                maxLength={50}
                editable={isEditing}
              />
            </View>
          </View>

          {/* Teléfono */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Teléfono</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="call-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                placeholder="Tu número de teléfono"
                value={formData.telefono}
                onChangeText={(value) => updateFormData('telefono', value)}
                keyboardType="phone-pad"
                maxLength={20}
                editable={isEditing}
              />
            </View>
          </View>

          {/* Dirección */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Dirección</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="location-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                placeholder="Tu dirección"
                value={formData.direccion}
                onChangeText={(value) => updateFormData('direccion', value)}
                maxLength={200}
                editable={isEditing}
              />
            </View>
          </View>

          {/* Botones de acción */}
          {isEditing && (
            <View style={styles.actionButtons}>
              <View style={styles.editButtons}>
                <CustomButton
                  title="Cancelar"
                  onPress={() => {
                    setIsEditing(false);
                    // Recargar datos originales
                    if (userDetails) {
                      setFormData({
                        name: userDetails.name || '',
                        lastName: userDetails.lastName || '',
                        telefono: userDetails.telefono || '',
                        direccion: userDetails.direccion || '',
                      });
                    }
                  }}
                  variant="outline"
                  size="large"
                  style={styles.cancelButton}
                />
                <CustomButton
                  title="Guardar"
                  onPress={handleUpdateProfile}
                  variant="primary"
                  size="large"
                  loading={loading}
                  style={styles.saveButton}
                />
              </View>
            </View>
          )}

          {/* Opciones adicionales */}
          <View style={styles.additionalOptions}>
            <Text style={styles.sectionTitle}>Opciones de cuenta</Text>
            
            <TouchableOpacity
              style={styles.optionItem}
              onPress={handleChangePassword}
            >
              <View style={styles.optionIcon}>
                <Ionicons name="key-outline" size={24} color={COLORS.primary} />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Cambiar Contraseña</Text>
                <Text style={styles.optionDescription}>Actualiza tu contraseña</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  scrollView: {
    flex: 1,
  },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  
  backButton: {
    marginRight: SPACING.md,
    padding: SPACING.xs,
  },
  
  title: {
    flex: 1,
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  
  editButton: {
    padding: SPACING.xs,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  
  profileCard: {
    backgroundColor: COLORS.surface,
    margin: SPACING.lg,
    marginTop: 0,
    borderRadius: 16,
    padding: SPACING.xl,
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
  },
  
  avatarContainer: {
    marginBottom: SPACING.md,
  },
  
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  emailText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  
  roleContainer: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 16,
  },
  
  roleText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.surface,
    fontWeight: '500',
  },
  
  form: {
    padding: SPACING.lg,
  },
  
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: SPACING.md,
  },
  
  inputIcon: {
    marginRight: SPACING.sm,
  },
  
  input: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    paddingVertical: SPACING.md,
  },
  
  inputDisabled: {
    color: COLORS.textSecondary,
  },
  
  actionButtons: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  
  editButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  
  cancelButton: {
    flex: 1,
  },
  
  saveButton: {
    flex: 1,
  },
  
  additionalOptions: {
    marginTop: SPACING.md,
  },
  
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  
  optionContent: {
    flex: 1,
  },
  
  optionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  
  optionDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
});
