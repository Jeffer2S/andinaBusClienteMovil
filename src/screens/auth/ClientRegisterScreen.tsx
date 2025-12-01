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
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const [emailVerified, setEmailVerified] = useState<boolean | null>(null);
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

  const verifyEmailExists = async () => {
    // Validar formato básico primero
    const emailError = validateAdvancedEmail(formData.email);
    if (emailError) {
      setErrors(prev => ({ ...prev, email: emailError }));
      setAlert({
        visible: true,
        title: '⚠️ Email Inválido',
        message: emailError,
        type: 'warning',
        onConfirm: undefined,
      });
      return;
    }

    setVerifyingEmail(true);
    setEmailVerified(null);

    try {
      const email = formData.email.trim().toLowerCase();
      console.log('🔍 Verificando email real:', email);

      // OPCIÓN 1: Usar Mails.so API - Verificación real de emails
      // API Key del usuario: https://mails.so/dashboard/api
      
      try {
        const mailsApiKey = '018689ca-5a74-4ee3-9d8d-1243415ae588';
        console.log('🔑 Usando Mails.so API para verificar:', email);
        
        const mailsResponse = await fetch(
          `https://api.mails.so/v1/validate?email=${email}`,
          {
            method: 'GET',
            headers: {
              'x-mails-api-key': mailsApiKey,
            },
          }
        );
        
        if (mailsResponse.ok) {
          const data = await mailsResponse.json();
          console.log('📊 Respuesta COMPLETA de Mails.so:', JSON.stringify(data, null, 2));
          
          // Mails.so devuelve: { data: { result, is_disposable, isv_mx, score, etc. }, error: null }
          
          // Verificar si hay error en la respuesta
          if (data.error) {
            console.log('❌ Error en respuesta de API:', data.error);
            throw new Error(data.error);
          }
          
          // Extraer datos del objeto 'data'
          const emailData = data.data || data;
          
          // Campos de Mails.so:
          // - result: "deliverable" | "undeliverable" | "risky" | "unknown"
          // - is_disposable: boolean
          // - isv_mx: boolean (mx record exists)
          // - score: 0-100
          const result = emailData.result || '';
          const isDisposable = emailData.is_disposable === true;
          const hasMxRecord = emailData.isv_mx === true;
          const score = emailData.score || 0;
          const isValidFormat = emailData.isv_format === true;
          
          console.log('🔍 Análisis de respuesta:');
          console.log('  - result:', result);
          console.log('  - score:', score);
          console.log('  - isDisposable:', isDisposable);
          console.log('  - hasMxRecord:', hasMxRecord);
          console.log('  - isValidFormat:', isValidFormat);
          
          // Email es desechable/temporal - rechazar inmediatamente
          if (isDisposable) {
            setEmailVerified(false);
            setAlert({
              visible: true,
              title: '❌ Email Temporal Detectado',
              message: 'Este email es temporal/desechable. Por favor usa un email permanente para registrarte.',
              type: 'error',
              onConfirm: undefined,
            });
            return;
          }
          
          // Validación según resultado de Mails.so
          if (result === 'deliverable' && score >= 70) {
            // Email válido y entregable con buen score
            setEmailVerified(true);
            setAlert({
              visible: true,
              title: '✅ Email Verificado',
              message: `El email ${email} existe y puede recibir correos. Score de confianza: ${score}/100`,
              type: 'success',
              onConfirm: undefined,
            });
            return;
          } else if (result === 'risky' || (result === 'deliverable' && score < 70)) {
            // Email riesgoso pero posiblemente válido
            setEmailVerified(true);
            setAlert({
              visible: true,
              title: '⚠️ Email Verificado con Advertencia',
              message: `El email parece válido pero tiene un score bajo (${score}/100). Asegúrate de que sea correcto.`,
              type: 'warning',
              onConfirm: undefined,
            });
            return;
          } else if (result === 'undeliverable') {
            // Email no puede recibir correos
            setEmailVerified(false);
            setAlert({
              visible: true,
              title: '❌ Email No Puede Recibir Correos',
              message: 'El email no existe o no puede recibir correos. Por favor verifica que esté escrito correctamente.',
              type: 'error',
              onConfirm: undefined,
            });
            return;
          } else if (result === 'unknown' && hasMxRecord) {
            // No se pudo verificar completamente pero tiene MX records
            setEmailVerified(true);
            setAlert({
              visible: true,
              title: '⚠️ Email Parcialmente Verificado',
              message: `El dominio tiene servidores de correo activos. Si es tu email real, puedes continuar.`,
              type: 'warning',
              onConfirm: undefined,
            });
            return;
          }
          
          // Si llegamos aquí, usar método alternativo
          throw new Error('Respuesta de API incompleta');
          
        } else {
          // Si la API devuelve error HTTP
          const status = mailsResponse.status;
          const errorData = await mailsResponse.json().catch(() => ({}));
          console.log('⚠️ Error HTTP de Mails.so API:', status, errorData);
          
          if (status === 401) {
            console.log('❌ API Key inválida o expirada');
          } else if (status === 429) {
            console.log('❌ Límite de requests excedido');
          }
          
          throw new Error(`API error: ${status}`);
        }
      } catch (apiError) {
        console.log('⚠️ Mails.so API no disponible, probando método alternativo:', apiError);
      }

      // OPCIÓN 2: Método alternativo - Verificación por DNS MX Records
      // Usar servicio público de verificación
      try {
        const domain = email.split('@')[1];
        const dnsResponse = await fetch(`https://dns.google/resolve?name=${domain}&type=MX`);
        
        if (dnsResponse.ok) {
          const dnsData = await dnsResponse.json();
          console.log('📧 DNS MX Records:', dnsData);
          
          // Si hay registros MX, el dominio puede recibir emails
          if (dnsData.Answer && dnsData.Answer.length > 0) {
            // Verificación adicional: dominios temporales conocidos
            const disposableDomains = [
              '10minutemail.com', 'tempmail.com', 'guerrillamail.com',
              'mailinator.com', 'throwaway.email', 'temp-mail.org',
              'yopmail.com', 'maildrop.cc', 'getnada.com'
            ];
            
            if (disposableDomains.some(d => domain.includes(d))) {
              setEmailVerified(false);
              setAlert({
                visible: true,
                title: '❌ Email Temporal',
                message: 'Este email es temporal. Por favor usa un email permanente.',
                type: 'error',
                onConfirm: undefined,
              });
              return;
            }
            
            setEmailVerified(true);
            setAlert({
              visible: true,
              title: '✅ Email Verificado',
              message: `El dominio "${domain}" tiene servidores de correo activos y puede recibir emails.`,
              type: 'success',
              onConfirm: undefined,
            });
            return;
          } else {
            setEmailVerified(false);
            setAlert({
              visible: true,
              title: '❌ Dominio Sin Servidores de Correo',
              message: `El dominio "${domain}" no tiene servidores de correo configurados. Verifica que el email sea correcto.`,
              type: 'error',
              onConfirm: undefined,
            });
            return;
          }
        }
      } catch (dnsError) {
        console.log('⚠️ Verificación DNS no disponible:', dnsError);
      }

      // OPCIÓN 3: Fallback - Validación básica mejorada
      const [localPart, domain] = email.split('@');
      
      // Lista de dominios verificados y populares
      const trustedDomains = [
        'gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com',
        'icloud.com', 'protonmail.com', 'live.com', 'msn.com',
        'aol.com', 'mail.com', 'zoho.com', 'yandex.com',
        'gmx.com', 'mail.ru', 'inbox.com'
      ];
      
      if (trustedDomains.includes(domain)) {
        setEmailVerified(true);
        setAlert({
          visible: true,
          title: '✅ Email Probablemente Válido',
          message: `El email usa un proveedor conocido (${domain}). Asegúrate de que sea tu email real para poder recuperar tu cuenta.`,
          type: 'success',
          onConfirm: undefined,
        });
      } else {
        setEmailVerified(null);
        setAlert({
          visible: true,
          title: '⚠️ No Se Pudo Verificar Completamente',
          message: `El formato es válido pero no pudimos verificar si "${domain}" puede recibir correos. Si es tu email correcto, puedes continuar.`,
          type: 'warning',
          onConfirm: undefined,
        });
      }
      
    } catch (error) {
      console.error('❌ Error general verificando email:', error);
      setEmailVerified(false);
      setAlert({
        visible: true,
        title: '❌ Error de Verificación',
        message: 'Hubo un problema al verificar el email. Por favor, intenta nuevamente.',
        type: 'error',
        onConfirm: undefined,
      });
    } finally {
      setVerifyingEmail(false);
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
    
    // Resetear verificación de email si se modifica
    if (field === 'email') {
      setEmailVerified(null);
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
          <Text style={styles.title}>Registro AndinaBus</Text>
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

          <View style={styles.emailContainer}>
            <View style={styles.emailInputWrapper}>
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
            </View>
            <CustomButton
              title={verifyingEmail ? "..." : "✓"}
              onPress={verifyEmailExists}
              loading={verifyingEmail}
              disabled={!formData.email || verifyingEmail}
              variant={emailVerified === true ? "primary" : emailVerified === false ? "danger" : "outline"}
              size="small"
              style={styles.verifyButton}
            />
          </View>
          
          {/* Indicador de verificación */}
          {emailVerified === true && (
            <View style={styles.emailStatusContainer}>
              <Text style={styles.emailStatusSuccess}>✅ Email verificado</Text>
            </View>
          )}
          {emailVerified === false && (
            <View style={styles.emailStatusContainer}>
              <Text style={styles.emailStatusError}>❌ Email no verificado</Text>
            </View>
          )}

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
  },
  
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  
  emailInputWrapper: {
    flex: 1,
  },
  
  verifyButton: {
    marginTop: 26,
    minWidth: 60,
    height: 48,
  },
  
  emailStatusContainer: {
    marginTop: -SPACING.sm,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  
  emailStatusSuccess: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    fontWeight: '600',
  },
  
  emailStatusError: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.error,
    fontWeight: '600',
  },
});
