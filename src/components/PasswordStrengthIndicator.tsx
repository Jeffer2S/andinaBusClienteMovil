import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { validateAdvancedPassword, PasswordValidationResult } from '../utils';
import { COLORS, FONT_SIZES, SPACING } from '../constants';

interface Props {
  password: string;
  showIndicator?: boolean;
  showErrors?: boolean;
}

export const PasswordStrengthIndicator: React.FC<Props> = ({ 
  password, 
  showIndicator = true, 
  showErrors = true 
}) => {
  const validation: PasswordValidationResult = validateAdvancedPassword(password);
  
  const getStrengthColor = (strength: number): string => {
    if (strength < 40) return COLORS.error;
    if (strength < 70) return COLORS.warning;
    return COLORS.success;
  };
  
  const getStrengthText = (strength: number): string => {
    if (strength < 40) return 'Débil';
    if (strength < 70) return 'Medio';
    return 'Fuerte';
  };

  if (!password) return null;

  return (
    <View style={styles.container}>
      {showIndicator && (
        <View style={styles.strengthContainer}>
          <Text style={styles.strengthLabel}>Fortaleza de contraseña:</Text>
          <View style={styles.strengthBar}>
            <View 
              style={[
                styles.strengthFill, 
                { 
                  width: `${validation.strength}%`,
                  backgroundColor: getStrengthColor(validation.strength)
                }
              ]} 
            />
          </View>
          <Text style={[
            styles.strengthText, 
            { color: getStrengthColor(validation.strength) }
          ]}>
            {getStrengthText(validation.strength)}
          </Text>
        </View>
      )}
      
      {showErrors && validation.errors.length > 0 && (
        <View style={styles.errorsContainer}>
          <Text style={styles.errorsTitle}>Requisitos de contraseña:</Text>
          {validation.errors.map((error, index) => (
            <View key={index} style={styles.errorItem}>
              <Ionicons 
                name="close-circle" 
                size={16} 
                color={COLORS.error} 
                style={styles.errorIcon}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ))}
        </View>
      )}
      
      {showErrors && validation.isValid && (
        <View style={styles.successContainer}>
          <Ionicons 
            name="checkmark-circle" 
            size={16} 
            color={COLORS.success} 
            style={styles.successIcon}
          />
          <Text style={styles.successText}>¡Contraseña válida!</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.sm,
  },
  
  strengthContainer: {
    marginBottom: SPACING.sm,
  },
  
  strengthLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  
  strengthBar: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  
  strengthFill: {
    height: '100%',
    borderRadius: 3,
  },
  
  strengthText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  
  errorsContainer: {
    marginTop: SPACING.sm,
  },
  
  errorsTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  
  errorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  
  errorIcon: {
    marginRight: SPACING.xs,
  },
  
  errorText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.error,
    flex: 1,
  },
  
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  
  successIcon: {
    marginRight: SPACING.xs,
  },
  
  successText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    fontWeight: '600',
  },
});
