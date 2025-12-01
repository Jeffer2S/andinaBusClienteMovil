# 📱 AndinoBus - Aplicación Cliente

Una aplicación móvil moderna para la reserva de boletos de transporte interprovincial, desarrollada con React Native y Expo, que permite a los clientes buscar rutas, reservar asientos y gestionar sus viajes.

## 🚀 Características Principales

### 👤 Para Clientes
- ✅ Registro e inicio de sesión seguro
- ✅ Búsqueda de rutas por origen, destino y fecha
- ✅ Visualización de horarios y disponibilidad
- ✅ Selección de asientos interactiva
- ✅ Sistema de reservas con expiración (15 minutos)
- ✅ Múltiples métodos de pago:
  - 💳 Transferencia bancaria con comprobante
  - 💳 **PayPal** (Sandbox/Producción)
  - 💵 Pago en efectivo (en oficina/abordar)
- ✅ Emisión de boletos con códigos QR
- ✅ Historial de reservas y boletos
- ✅ Perfil personalizable

## 🛠️ Stack Tecnológico

### Frontend
- **React Native 0.81.4** - Framework móvil multiplataforma
- **Expo SDK 54** - Plataforma de desarrollo y despliegue
- **TypeScript** - Tipado estático para mayor seguridad
- **React Navigation 6** - Navegación fluida entre pantallas
- **Axios** - Cliente HTTP para comunicación con API
- **AsyncStorage** - Almacenamiento local persistente

### Backend (API AndinoBus)
- **Spring Boot** - Framework Java para el backend
- **PostgreSQL** - Base de datos principal
- **JWT Authentication** - Autenticación segura
- **Multipart File Upload** - Subida de comprobantes de pago

## 📁 Estructura del Proyecto

```
andinobus-cliente/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── CustomButton.tsx
│   │   ├── CustomInput.tsx
│   │   ├── LoadingScreen.tsx
│   │   └── index.ts
│   ├── screens/            # Pantallas de la aplicación
│   │   ├── auth/           # Autenticación
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   └── ForgotPasswordScreen.tsx
│   │   ├── transport/      # Funcionalidades de transporte
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── SearchRoutesScreen.tsx
│   │   │   ├── RouteResultsScreen.tsx
│   │   │   ├── TripDetailsScreen.tsx
│   │   │   ├── SeatSelectionScreen.tsx
│   │   │   ├── ReservationSummaryScreen.tsx
│   │   │   ├── PaymentScreen.tsx
│   │   │   ├── MyTicketsScreen.tsx
│   │   │   ├── TicketDetailScreen.tsx
│   │   │   └── MyReservationsScreen.tsx
│   │   └── profile/        # Perfil de usuario
│   │       ├── ProfileScreen.tsx
│   │       └── SettingsScreen.tsx
│   ├── services/           # Servicios de API
│   │   └── apiService.ts
│   ├── contexts/           # Contextos de React
│   │   └── AuthContext.tsx
│   ├── utils/              # Utilidades y helpers
│   │   └── index.ts
│   ├── types/              # Tipos de TypeScript
│   │   └── index.ts
│   └── constants/          # Constantes y configuración
│       └── index.ts
├── assets/                 # Recursos estáticos
├── App.tsx                 # Componente principal
└── package.json
```

## 🚌 Funcionalidades del Sistema de Transporte

### **Búsqueda y Reserva:**
- Búsqueda de rutas por origen, destino y fecha
- Visualización de horarios, precios y disponibilidad
- Selección interactiva de asientos (Normal, VIP, Cama)
- Sistema de reservas con tiempo límite de 15 minutos

### **Pagos y Boletos:**
- Pago por transferencia bancaria con comprobante
- Emisión automática de boletos con código QR
- Gestión de reservas y boletos
- Historial completo de viajes

### **Perfil de Usuario:**
- Gestión de datos personales
- Historial de reservas
- Configuraciones de la aplicación

## 🔐 Sistema de Autenticación

La aplicación maneja autenticación JWT para clientes del sistema de transporte:

- **CLIENTE**: Usuario que reserva boletos de bus
- **Registro simple**: Solo email, contraseña, nombres y apellidos
- **JWT Token**: Autenticación segura con expiración
- **Persistencia**: Sesiones mantenidas entre reinicios

### Flujo de Autenticación
1. **Registro**: Usuario crea cuenta con datos básicos
2. **Login**: Autenticación con email/contraseña
3. **JWT**: Token seguro para todas las peticiones
4. **Persistencia**: Sesión guardada localmente

## 🌐 Integración con API AndinoBus

### Endpoints Principales

#### Autenticación
```
POST /api/auth/login      # Login del cliente
POST /api/auth/register   # Registro del cliente
POST /api/auth/logout     # Cerrar sesión
```

#### Búsqueda de Rutas
```
GET /api/rutas/buscar     # Buscar rutas disponibles
GET /api/viajes           # Obtener viajes
GET /api/viajes/{id}/disponibilidad  # Ver disponibilidad de asientos
GET /api/viajes/{id}/bus  # Información del bus
```

#### Reservas y Pagos
```
POST /api/reservas        # Crear nueva reserva
GET /api/reservas/{id}    # Obtener detalles de reserva
POST /api/pagos/transferencia  # Registrar pago por transferencia
```

#### Boletos
```
POST /api/boletos/emitir  # Emitir boleto para reserva pagada
GET /api/boletos/{codigo} # Consultar boleto por código
```

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+
- npm o yarn
- Expo CLI
- Android Studio (para Android)
- Xcode (para iOS, solo macOS)

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/Apex-Cod/andinobus-cliente.git
   cd andinobus-cliente
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar la API**
   
   Edita `src/constants/index.ts` para configurar la URL de tu backend:
   ```typescript
   export const API_CONFIG = {
     BASE_URL: 'http://tu-servidor:8080/api', // Cambiar esta URL
     // ...
   };
   ```

4. **Ejecutar la aplicación**
   ```bash
   # Modo desarrollo
   npm start
   
   # Para Android
   npm run android
   
   # Para iOS
   npm run ios
   
   # Para Web
   npm run web
   ```

## 📱 Pantallas de la Aplicación

### ✅ Autenticación
- **LoginScreen**: Inicio de sesión
- **RegisterScreen**: Registro de nuevos clientes
- **ForgotPasswordScreen**: Recuperación de contraseña

### ✅ Búsqueda y Reserva
- **HomeScreen**: Dashboard principal con búsqueda rápida
- **SearchRoutesScreen**: Búsqueda avanzada de rutas
- **RouteResultsScreen**: Resultados de búsqueda con horarios
- **TripDetailsScreen**: Detalles específicos del viaje
- **SeatSelectionScreen**: Selección interactiva de asientos
- **ReservationSummaryScreen**: Resumen de la reserva
- **PaymentScreen**: Proceso de pago

### ✅ Gestión de Boletos
- **MyTicketsScreen**: Lista de boletos emitidos
- **TicketDetailScreen**: Detalles del boleto con QR
- **MyReservationsScreen**: Historial de reservas

### ✅ Perfil
- **ProfileScreen**: Gestión de datos personales
- **SettingsScreen**: Configuraciones de la app

## 🎨 Diseño y UI/UX

### Paleta de Colores (AndinoBus)
- **Primario**: #0052CC (Azul institucional)
- **Secundario**: #36B37E (Verde secundario)
- **Éxito**: #00875A (Verde)
- **Advertencia**: #FFAB00 (Naranja)
- **Error**: #DE350B (Rojo)
- **Fondo**: #F8F9FA (Gris claro)

### Componentes Personalizados
- **CustomButton**: Botones con variantes temáticas
- **CustomInput**: Inputs con validación
- **LoadingScreen**: Pantallas de carga
- **SeatMap**: Mapa interactivo de asientos
- **CountdownTimer**: Temporizador para reservas

## 🔄 Flujos de Trabajo

### Flujo de Reserva de Boleto

1. **Búsqueda**: Cliente busca ruta (origen/destino/fecha)
2. **Selección**: Elige viaje específico
3. **Asientos**: Selecciona asientos disponibles
4. **Reserva**: Confirma reserva (15 min de expiración)
5. **Pago**: Sube comprobante de transferencia
6. **Boleto**: Sistema emite boleto con QR
7. **Viaje**: Cliente presenta QR para embarque

### Flujo de Registro

1. **Datos**: Cliente ingresa email, contraseña, nombres, apellidos
2. **Validación**: Sistema valida datos
3. **Cuenta**: Se crea cuenta automáticamente
4. **Login**: Cliente puede iniciar sesión inmediatamente

## ⚙️ Configuraciones

### Variables de Entorno
- **BASE_URL**: URL del servidor backend AndinoBus
- Configurables en `src/constants/index.ts`

### Configuración de Reservas
- **Tiempo de expiración**: 15 minutos
- **Códigos de boleto**: 8 caracteres alfanuméricos
- **Paginación**: 20 elementos por defecto

## 🧪 Testing y Validaciones

### Validaciones Implementadas
- Validación de email y contraseñas
- Validación de fechas de viaje (no pasadas)
- Validación de códigos de boleto
- Verificación de expiración de reservas

### Seguridad
- Autenticación JWT
- Validación en cliente y servidor
- Tokens con expiración
- Almacenamiento seguro local

## 📈 Estado del Desarrollo

### ✅ Implementado
- [x] Sistema de autenticación para clientes
- [x] Búsqueda de rutas y horarios
- [x] Sistema de reservas con expiración
- [x] Pagos por transferencia bancaria
- [x] Emisión de boletos con QR
- [x] Gestión de perfil de usuario
- [x] Historial de reservas y boletos
- [x] Navegación fluida
- [x] Componentes UI reutilizables
- [x] Integración completa con API

### 🔄 En Desarrollo
- [ ] Notificaciones push para recordatorios
- [ ] Modo offline para consultar boletos
- [ ] Favoritos de rutas frecuentes
- [ ] Integración con mapas
- [ ] Pagos con PayPal

### 📋 Futuras Funcionalidades
- [ ] Sistema de calificaciones y reseñas
- [ ] Program de fidelidad
- [ ] Chat de soporte en tiempo real
- [ ] Compartir viajes en redes sociales
- [ ] Multi-idioma (Español/Inglés)
- [ ] Modo oscuro
- [ ] Accesibilidad mejorada

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/NuevaFuncionalidad`)
3. Commit tus cambios (`git commit -m 'Add: Nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/NuevaFuncionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia 0BSD.

## 👥 Equipo de Desarrollo

- **Desarrollador Principal** - Transformación de sistema de barbería a transporte

## 📞 Contacto

- Proyecto: AndinoBus Cliente Móvil
- Descripción: App de reserva de boletos de transporte interprovincial

---

## 🎯 Demo y Uso

Para probar la aplicación:

1. **Registro**: Crear cuenta con email y datos básicos
2. **Búsqueda**: Buscar rutas Quito → Guayaquil para mañana
3. **Reserva**: Seleccionar asientos y confirmar
4. **Pago**: Subir comprobante de transferencia
5. **Boleto**: Recibir boleto con código QR
6. **Embarque**: Presentar QR al oficinista

---

**Nota**: Asegúrate de que el backend AndinoBus esté ejecutándose para que la aplicación funcione correctamente.
