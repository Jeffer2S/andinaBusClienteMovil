/**
 * Componente PayPalButton
 * Botón que abre WebView con checkout de PayPal
 */

import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { WebView } from 'react-native-webview';
import {
  createPayPalOrder,
  capturePayPalOrder,
  extractOrderId,
} from '../services/paypalService';
import { COLORS, SPACING, FONT_SIZES } from '../constants';

interface PayPalButtonProps {
  amount: number;
  onSuccess: (transactionId: string) => void;
  onCancel: () => void;
  onError: (error: string) => void;
  disabled?: boolean;
}

export const PayPalButton: React.FC<PayPalButtonProps> = ({
  amount,
  onSuccess,
  onCancel,
  onError,
  disabled = false,
}) => {
  const [showWebView, setShowWebView] = useState(false);
  const [approvalUrl, setApprovalUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  /**
   * Inicia el proceso de pago
   */
  const handlePress = async () => {
    try {
      setIsLoading(true);
      console.log('🔵 Creando orden de PayPal por $', amount);
      
      const url = await createPayPalOrder(amount);
      console.log('✅ Orden creada, URL:', url);
      
      setApprovalUrl(url);
      setShowWebView(true);
    } catch (error: any) {
      console.error('❌ Error iniciando pago:', error);
      onError(error.message || 'Error al iniciar pago con PayPal');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Procesa el pago exitoso
   */
  const handlePaymentSuccess = async (url: string) => {
    if (isProcessing) {
      console.log('⚠️ Ya se está procesando el pago, ignorando...');
      return;
    }

    const orderId = extractOrderId(url);
    
    if (!orderId) {
      console.error('❌ No se pudo extraer orderId de:', url);
      setShowWebView(false);
      onError('No se pudo obtener el ID de la orden');
      return;
    }

    try {
      console.log('🔵 Capturando pago, orderId:', orderId);
      setIsProcessing(true);
      setIsLoading(true);

      const captureData = await capturePayPalOrder(orderId);
      const transactionId = captureData.id;

      console.log('✅ Pago capturado exitosamente:', transactionId);
      
      Alert.alert(
        '¡Pago Completado!',
        'Tu pago ha sido procesado exitosamente.',
        [{ text: 'OK' }]
      );

      setTimeout(() => {
        setShowWebView(false);
        setIsLoading(false);
        setIsProcessing(false);
        onSuccess(transactionId);
      }, 1500);

    } catch (error: any) {
      console.error('❌ Error capturando pago:', error);
      setShowWebView(false);
      setIsLoading(false);
      setIsProcessing(false);
      onError(error.message || 'Error al procesar el pago');
    }
  };

  /**
   * Intercepta URLs antes de cargarlas (para deep links)
   */
  const handleShouldStartLoadWithRequest = (request: any): boolean => {
    const { url } = request;
    console.log('� Interceptando URL:', url);

    // Detectar deep link de éxito con PayerID
    if (url.includes('andinobus://payment/success') && url.includes('PayerID=')) {
      console.log('✅ ¡Pago aprobado! Detectado en deep link');
      handlePaymentSuccess(url);
      return false; // No cargar la URL, ya la procesamos
    }

    // Detectar deep link de cancelación
    if (url.includes('andinobus://payment/cancel')) {
      console.log('⚠️ Pago cancelado por el usuario');
      setShowWebView(false);
      onCancel();
      return false;
    }

    // Permitir cargar todas las demás URLs
    return true;
  };

  /**
   * Maneja cambios de estado en el WebView
   */
  const handleNavigationStateChange = async (navState: any) => {
    const { url, title, loading } = navState;
    console.log('🔵 URL WebView:', url);
    console.log('🔵 Title:', title);
    console.log('🔵 Loading:', loading);

    // IMPORTANTE: En Android, a veces la URL llega aquí antes del warning
    // Detectar deep link de éxito con PayerID (PRIMERA PRIORIDAD)
    if (url.includes('andinobus://payment/success') && url.includes('PayerID=')) {
      console.log('✅ ¡Pago aprobado! Detectado en onNavigationStateChange');
      handlePaymentSuccess(url);
      return;
    }

    // FALLBACK: Detectar por título si el usuario completó el pago
    if (!loading && title && (
      title.includes('Thank You') || 
      title.includes('Gracias') || 
      title.includes('Payment Complete') ||
      title.includes('Termine de pagar') ||
      title.includes('Un paso mas')
    )) {
      console.log('⚠️ FALLBACK: Detectando por título:', title);
      handlePaymentSuccess(url);
    }
  };

  /**
   * Maneja cierre manual del WebView
   */
  const handleClose = () => {
    Alert.alert(
      'Cancelar pago',
      '¿Deseas cancelar el pago con PayPal?',
      [
        {
          text: 'No, continuar',
          style: 'cancel',
        },
        {
          text: 'Sí, cancelar',
          onPress: () => {
            setShowWebView(false);
            onCancel();
          },
          style: 'destructive',
        },
      ]
    );
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.button,
          disabled && styles.buttonDisabled,
        ]}
        onPress={handlePress}
        disabled={disabled || isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <>
            <Text style={styles.buttonText}>💳 Pagar con PayPal</Text>
            <Text style={styles.amountText}>${amount.toFixed(2)}</Text>
          </>
        )}
      </TouchableOpacity>

      <Modal
        visible={showWebView}
        animationType="slide"
        onRequestClose={handleClose}
      >
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Pago con PayPal</Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Instrucciones de inicio de sesión */}
          {/* <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>📝 Instrucciones:</Text>
            <Text style={styles.instructionsText}>
              1. Inicia sesión con tu cuenta de PayPal Sandbox
            </Text>
            <Text style={styles.instructionsText}>
              2. Revisa el monto y presiona "Complete Purchase"
            </Text>
            <Text style={styles.instructionsText}>
              3. Espera 5 segundos y presiona "Completar Pago"
            </Text>
          </View> */}

          {/* WebView */}
          {approvalUrl && (
            <WebView
              source={{ uri: approvalUrl }}
              onNavigationStateChange={handleNavigationStateChange}
              onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
              originWhitelist={['https://*', 'andinobus://*']}
              setSupportMultipleWindows={false}
              startInLoadingState
              renderLoading={() => (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                  <Text style={styles.loadingText}>Cargando PayPal...</Text>
                </View>
              )}
            />
          )}

          {/* Loading overlay durante captura */}
          {isLoading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={COLORS.white} />
              <Text style={styles.loadingOverlayText}>
                Procesando pago...
              </Text>
            </View>
          )}
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#0070BA',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.sm,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonDisabled: {
    backgroundColor: COLORS.lightGray,
    elevation: 0,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
  },
  amountText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    marginTop: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.primary,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: SPACING.sm,
  },
  closeButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  loadingOverlayText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.white,
  },
  instructionsContainer: {
    backgroundColor: '#FFF9E6',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  instructionsTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: FONT_SIZES.sm,
    color: '#856404',
    marginBottom: 4,
  },
});
