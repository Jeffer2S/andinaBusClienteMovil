import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { CustomButton, CustomInput } from '../../components';
import { COLORS, FONT_SIZES, SPACING, ERROR_MESSAGES } from '../../constants';
import { validateEmail, validateRequired } from '../../utils';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

interface Props {
  navigation: LoginScreenNavigationProp;
}

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login, loading } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });

  const validateForm = () => {
    const newErrors = {
      email: '',
      password: '',
    };

    // Validar email
    if (!validateRequired(formData.email)) {
      newErrors.email = ERROR_MESSAGES.EMAIL_REQUIRED;
    } else if (!validateEmail(formData.email)) {
      newErrors.email = ERROR_MESSAGES.INVALID_EMAIL;
    }

    // Validar password
    if (!validateRequired(formData.password)) {
      newErrors.password = ERROR_MESSAGES.PASSWORD_REQUIRED;
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      await login(formData.email, formData.password);
      // La redirección se maneja en el App.tsx principal basada en el rol del usuario
    } catch (error: any) {
      console.log('Error en LoginScreen:', error);
      console.log('message:', error.message);
      
      Alert.alert(
        'Error de Autenticación',
        error.message || ERROR_MESSAGES.INVALID_CREDENTIALS,
        [{ text: 'OK', style: 'default' }]
      );
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
        {/* Header AndinoBus */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoPlaceholder}>
              <Text style={styles.logoText}>🚌</Text>
            </View>
          </View>
          <Text style={styles.title}>AndinoBus</Text>
          <Text style={styles.subtitle}>Viaja cómodo y seguro</Text>
          <Text style={styles.welcomeText}>Bienvenido de vuelta</Text>
        </View>

        {/* Formulario con card design */}
        <View style={styles.formCard}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>Iniciar Sesión</Text>
            <Text style={styles.formSubtitle}>Accede a tu cuenta de AndinoBus</Text>
          </View>

          <View style={styles.form}>
            <CustomInput
              label="Correo Electrónico"
              placeholder="ejemplo@correo.com"
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail"
              error={errors.email}
            />

            <CustomInput
              label="Contraseña"
              placeholder="Ingresa tu contraseña"
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
              secureTextEntry
              leftIcon="lock-closed"
              error={errors.password}
            />

            <CustomButton
              title="Iniciar Sesión"
              onPress={handleLogin}
              loading={loading}
              style={styles.loginButton}
            />

            {/* Enlaces de ayuda */}
            {/* <View style={styles.helpLinksContainer}>
              <Text 
                style={styles.helpLinkText}
                onPress={() => navigation.navigate('ForgotPassword')}
              >
                ¿Olvidaste tu contraseña?
              </Text>
            </View> */}
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>¿No tienes una cuenta?</Text>
          <CustomButton
            title="Registrarse"
            onPress={() => navigation.navigate('ClientRegister')}
            variant="outline"
            size="small"
            style={styles.registerButton}
          />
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
  
  scrollContainer: {
    flexGrow: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
  },
  
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  
  logoContainer: {
    marginBottom: SPACING.lg,
  },
  
  logoPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadowDark,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  
  logoText: {
    fontSize: 45,
  },
  
  logoImage: {
    width: 80,
    height: 80,
    position: 'absolute',
    resizeMode: 'contain',
    borderRadius: 50,
  },

  welcomeText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.accent,
    textAlign: 'center',
    marginTop: SPACING.sm,
    fontWeight: '500',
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
  
  formHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  
  formTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  
  formSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  
  form: {
    marginBottom: SPACING.md,
  },
  
  loginButton: {
    marginTop: SPACING.lg,
    borderRadius: 12,
    height: 50,
  },
  
  helpLinksContainer: {
    alignItems: 'center',
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  
  helpLinkText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    textDecorationLine: 'underline',
    paddingVertical: SPACING.xs,
  },
  
  footer: {
    alignItems: 'center',
  },
  
  footerText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  
  registerButton: {
    minWidth: 140,
    borderRadius: 25,
  },
});
