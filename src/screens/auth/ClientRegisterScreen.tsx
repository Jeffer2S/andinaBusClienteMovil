import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import { CustomButton, CustomInput, PasswordStrengthIndicator, CustomAlert } from '../../components';
import { COLORS, FONT_SIZES, SPACING, ERROR_MESSAGES } from '../../constants';
import { validateAdvancedEmail, validateRequired, validateAdvancedPassword, validateFieldLength, validateName, filterNameInput } from '../../utils';
import { apiService } from '../../services/apiService';

type ClientRegisterNavigationProp = StackNavigationProp<RootStackParamList, 'ClientRegister'>;

interface Props {
  navigation: ClientRegisterNavigationProp;
}

export const ClientRegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({
    name: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Estados para las alertas personalizadas
  const [alert, setAlert] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'info' as 'success' | 'error' | 'warning' | 'info',
    onConfirm: undefined as (() => void) | undefined,
  });

  const validateForm = () => {
    const newErrors = {
      name: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    };

    // Validar nombre
    const nameError = validateName(formData.name);
    if (nameError) {
      newErrors.name = nameError;
    } else {
      const lengthError = validateFieldLength(formData.name, 50, 'Nombre');
      if (lengthError) newErrors.name = lengthError;
    }

    // Validar apellido
    const lastNameError = validateName(formData.lastName);
    if (lastNameError) {
      newErrors.lastName = lastNameError;
    } else {
      const lengthError = validateFieldLength(formData.lastName, 50, 'Apellido');
      if (lengthError) newErrors.lastName = lengthError;
    }

    // Validar email
    const emailError = validateAdvancedEmail(formData.email);
    if (emailError) {
      newErrors.email = emailError;
    }

    // Validar password con validaciones avanzadas
    if (!validateRequired(formData.password)) {
      newErrors.password = ERROR_MESSAGES.PASSWORD_REQUIRED;
    } else {
      const passwordValidation = validateAdvancedPassword(formData.password);
      if (!passwordValidation.isValid) {
        newErrors.password = ERROR_MESSAGES.PASSWORD_REQUIRED;
      }
    }

    // Validar confirmación de password
    if (!validateRequired(formData.confirmPassword)) {
      newErrors.confirmPassword = 'La confirmación de contraseña es requerida';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      console.log('Iniciando registro de cliente...');
      const response = await apiService.register({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        nombres: formData.name.trim(),
        apellidos: formData.lastName.trim(),
        telefono: '', // Campo opcional
      });

      console.log('Respuesta del registro:', response);
      
      // Verificar si el registro fue exitoso
      if (response && (response.status === 'success' || !response.status)) {
        // Mostrar mensaje de éxito
        setAlert({
          visible: true,
          title: '¡Registro Exitoso!',
          message: response.mensaje || 'Tu cuenta ha sido creada correctamente. Ya puedes iniciar sesión.',
          type: 'success',
          onConfirm: () => {
            // Navegar al login después de confirmar
            navigation.navigate('Login');
          },
        });
      } else {
        throw new Error(response.mensaje || 'Error en el registro');
      }
    } catch (error: any) {
      console.error('Error en el registro:', error);
      setAlert({
        visible: true,
        title: 'Error en el Registro',
        message: error.mensaje || error.message || ERROR_MESSAGES.GENERIC_ERROR,
        type: 'error',
        onConfirm: undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    // Filtrar caracteres no válidos para campos de nombre
    let filteredValue = value;
    if (field === 'name' || field === 'lastName') {
      filteredValue = filterNameInput(value);
    }
    
    setFormData(prev => ({ ...prev, [field]: filteredValue }));
    // Limpiar error cuando el usuario empiece a escribir
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoPlaceholder}>
              <Text style={styles.logoText}>🚌</Text>
            </View>
          </View>
          <Text style={styles.title}>Registro AndinoBus</Text>
          <Text style={styles.subtitle}>Únete a la comunidad de viajeros</Text>
          <Text style={styles.welcomeText}>Crea tu cuenta para reservar boletos</Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.form}>
          <CustomInput
            label="Nombre"
            placeholder="Tu nombre completo"
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            leftIcon="person"
            error={errors.name}
            maxLength={50}
          />

          <CustomInput
            label="Apellido"
            placeholder="Tus apellidos"
            value={formData.lastName}
            onChangeText={(value) => handleInputChange('lastName', value)}
            leftIcon="person"
            error={errors.lastName}
            maxLength={50}
          />

          <CustomInput
            label="Email"
            placeholder="correo@ejemplo.com"
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="mail"
            error={errors.email}
            maxLength={100}
          />

          <CustomInput
            label="Contraseña"
            placeholder="Mínimo 8 caracteres"
            value={formData.password}
            onChangeText={(value) => handleInputChange('password', value)}
            secureTextEntry
            leftIcon="lock-closed"
            error={errors.password}
            maxLength={128}
          />

          {/* Indicador de fortaleza de contraseña */}
          <PasswordStrengthIndicator 
            password={formData.password}
            showIndicator={true}
            showErrors={true}
          />

          <CustomInput
            label="Confirmar Contraseña"
            placeholder="Repite tu contraseña"
            value={formData.confirmPassword}
            onChangeText={(value) => handleInputChange('confirmPassword', value)}
            secureTextEntry
            leftIcon="lock-closed"
            error={errors.confirmPassword}
            maxLength={128}
          />

          <CustomButton
            title="Registrarme en AndinoBus"
            onPress={handleRegister}
            loading={loading}
            style={styles.registerButton}
          />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>¿Ya tienes una cuenta?</Text>
          <CustomButton
            title="Iniciar Sesión"
            onPress={() => navigation.navigate('Login')}
            variant="outline"
            size="small"
          />
        </View>
      </ScrollView>

      {/* Alerta personalizada */}
      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert(prev => ({ ...prev, visible: false }))}
        onConfirm={alert.onConfirm}
        confirmText={alert.type === 'success' ? 'Iniciar Sesión' : 'Aceptar'}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  scrollContainer: {
    flexGrow: 1,
    padding: SPACING.lg,
  },
  
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    marginTop: SPACING.lg,
  },
  
  logoContainer: {
    marginBottom: SPACING.lg,
  },
  
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadowDark,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  
  logoText: {
    fontSize: 48,
    color: COLORS.primary,
  },
  
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  
  form: {
    marginBottom: SPACING.md,
  },
  
  registerButton: {
    marginTop: SPACING.lg,
    borderRadius: 12,
    height: 50,
  },
  
  footer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  
  footerText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  logoImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    resizeMode: 'cover',
  },
  
  welcomeText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  }
});
