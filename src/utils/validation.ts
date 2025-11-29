// Validaciones específicas para formularios

export const validateRequired = (value: string): boolean => {
  return value.trim().length > 0;
};

export const validateEmail = (email: string): string | null => {
  if (!email.trim()) {
    return 'El email es requerido';
  }
  
  if (email.length > 100) {
    return 'El email no puede tener más de 100 caracteres';
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'El formato del email no es válido';
  }
  
  return null;
};

// Validación avanzada de contraseñas
export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validateAdvancedPassword = (password: string): PasswordValidationResult => {
  const errors: string[] = [];
  
  // Regexes para validaciones
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  
  // Validaciones según el backend
  if (password.length < 8) {
    errors.push('Mínimo 8 caracteres');
  }
  if (password.length > 128) {
    errors.push('Máximo 128 caracteres');
  }
  if (!hasLowercase) {
    errors.push('Al menos una letra minúscula');
  }
  if (!hasUppercase) {
    errors.push('Al menos una letra mayúscula');
  }
  if (!hasNumber) {
    errors.push('Al menos un número');
  }
  if (!hasSpecialChar) {
    errors.push('Al menos un carácter especial');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Validación para nombres (solo letras, espacios, acentos y caracteres especiales del español)
export const validateName = (name: string): string | null => {
  if (!name.trim()) {
    return 'Este campo es requerido';
  }
  
  // Regex que acepta letras (incluye acentos y ñ), espacios y guiones
  const nameRegex = /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s\-']+$/;
  
  if (!nameRegex.test(name)) {
    return 'Solo se permiten letras, espacios, guiones y apostrofes';
  }
  
  return null;
};

// Validaciones de longitud de campos
export const validateFieldLength = (value: string, maxLength: number, fieldName: string): string | null => {
  if (value.length > maxLength) {
    return `${fieldName} no puede tener más de ${maxLength} caracteres`;
  }
  return null;
};

// Función que filtra los caracteres no válidos para nombres
export const filterNameInput = (input: string): string => {
  // Solo permitir letras (incluye acentos y ñ), espacios, guiones y apostrofes
  return input.replace(/[^a-zA-ZÀ-ÿ\u00f1\u00d1\s\-']/g, '');
};
