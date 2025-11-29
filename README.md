# 📱 Clipper Barber Shop - Aplicación Cliente

Una aplicación móvil moderna para la gestión de barberías, desarrollada con React Native y Expo, que permite tanto a clientes como administradores gestionar servicios, reservas y administración de barberías.

## 🚀 Características Principales

### 👤 Para Clientes
- ✅ Registro e inicio de sesión seguro
- ✅ Vista de servicios disponibles
- ✅ Sistema de reservas de citas
- ✅ Historial de citas
- ✅ Perfil personalizable

### 🏢 Para Administradores/Propietarios
- ✅ Panel de administración completo
- ✅ Gestión de empleados
- ✅ Configuración de servicios
- ✅ Vista de todas las reservas
- ✅ Reportes y estadísticas
- ✅ Configuración de la barbería

## 🛠️ Stack Tecnológico

### Frontend
- **React Native 0.81.4** - Framework principal
- **Expo SDK 54** - Plataforma de desarrollo
- **TypeScript** - Tipado estático
- **React Navigation 6** - Navegación entre pantallas
- **Axios** - Cliente HTTP para API
- **AsyncStorage** - Almacenamiento local
- **JWT-decode** - Manejo de tokens JWT

### Backend (API)
- **Spring Boot** - Framework Java
- **PostgreSQL** - Base de datos
- **JWT Authentication** - Autenticación segura
- **Docker** - Contenedorización

## 📁 Estructura del Proyecto

```
Clipper-Barber-Shop-Customer/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── CustomButton.tsx
│   │   ├── CustomInput.tsx
│   │   ├── LoadingScreen.tsx
│   │   └── index.ts
│   ├── screens/            # Pantallas de la aplicación
│   │   ├── auth/           # Pantallas de autenticación
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterSelectorScreen.tsx
│   │   │   ├── ClientRegisterScreen.tsx
│   │   │   └── CompanyRegisterScreen.tsx
│   │   ├── client/         # Pantallas del cliente
│   │   │   └── ClientHomeScreen.tsx
│   │   └── admin/          # Pantallas del administrador
│   │       └── AdminHomeScreen.tsx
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
├── package.json
└── README.md
```

## 🔐 Sistema de Autenticación

La aplicación maneja diferentes tipos de usuarios:

- **CLIENT**: Clientes que reservan citas
- **OWNER**: Propietarios de barberías
- **ADMIN**: Administradores de barberías
- **EMPLOYEE**: Empleados de barberías

### Flujo de Autenticación
1. **Login universal**: Una sola pantalla para todos los tipos de usuario
2. **JWT Token**: Autenticación basada en tokens seguros
3. **Redirección automática**: Según el rol del usuario
4. **Persistencia**: Las sesiones se mantienen entre reinicios

## 🌐 Integración con API

### Endpoints Disponibles

#### Autenticación
```
POST /api/auth/login
```

#### Registro
```
POST /api/registro/cliente      # Registro de clientes
POST /api/registro/empresa      # Registro de barberías
POST /api/registro/empleado     # Registro de empleados (solo OWNERS)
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
   git clone https://github.com/Apex-Cod/Clipper-Barber-Shop-Customer.git
   cd Clipper-Barber-Shop-Customer
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar la API**
   
   Edita `src/constants/index.ts` para configurar la URL de tu backend:
   ```typescript
   export const API_CONFIG = {
     BASE_URL: 'http://tu-servidor:8080/api', // Cambia esta URL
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

## 📱 Pantallas Implementadas

### ✅ Pantallas de Autenticación
- **LoginScreen**: Inicio de sesión universal
- **RegisterSelectorScreen**: Selector de tipo de registro
- **ClientRegisterScreen**: Registro para clientes
- **CompanyRegisterScreen**: Registro para barberías

### ✅ Pantallas Principales
- **ClientHomeScreen**: Dashboard para clientes
- **AdminHomeScreen**: Panel de administración

### 🔄 Próximas Pantallas (En desarrollo)
- Pantalla de servicios
- Pantalla de reservas
- Pantalla de perfil
- Gestión de empleados
- Reportes y estadísticas

## 🎨 Diseño y UI/UX

### Paleta de Colores
- **Primario**: #2C3E50 (Azul oscuro elegante)
- **Secundario**: #E67E22 (Naranja para detalles)
- **Acento**: #3498DB (Azul claro)
- **Éxito**: #27AE60 (Verde)
- **Error**: #E74C3C (Rojo)

### Componentes Personalizados
- **CustomButton**: Botones con variantes (primary, secondary, outline, danger)
- **CustomInput**: Inputs con validación y iconos
- **LoadingScreen**: Pantalla de carga

## 🧪 Testing

```bash
# Verificar TypeScript
npx tsc --noEmit

# Ejecutar linter
npm run lint
```

## 🔧 Scripts Disponibles

```bash
npm start          # Inicia el servidor de desarrollo
npm run android    # Ejecuta en Android
npm run ios        # Ejecuta en iOS  
npm run web        # Ejecuta en navegador web
```

## 📋 Estado del Proyecto

### ✅ Implementado
- [x] Estructura base del proyecto
- [x] Sistema de autenticación completo
- [x] Navegación entre pantallas
- [x] Pantallas de registro (Cliente y Barbería)
- [x] Pantalla de login universal
- [x] Dashboards básicos (Cliente y Admin)
- [x] Integración con API backend
- [x] Manejo de estados con Context API
- [x] Componentes reutilizables
- [x] Validación de formularios
- [x] TypeScript configurado

### 🔄 En Desarrollo
- [ ] Pantalla de servicios
- [ ] Sistema de reservas
- [ ] Gestión de empleados
- [ ] Perfil de usuario
- [ ] Notificaciones push
- [ ] Modo offline
- [ ] Tests unitarios

### 📈 Próximas Funcionalidades
- [ ] Sistema de pagos
- [ ] Geolocalización
- [ ] Chat en tiempo real
- [ ] Reseñas y calificaciones
- [ ] Sistema de promociones
- [ ] Dashboard analítico avanzado

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia 0BSD - ver el archivo [LICENSE](LICENSE) para más detalles.

## 👥 Equipo de Desarrollo

- **Apex-Cod** - Desarrollo Principal

## 📞 Contacto

- GitHub: [@Apex-Cod](https://github.com/Apex-Cod)
- Proyecto: [Clipper-Barber-Shop-Customer](https://github.com/Apex-Cod/Clipper-Barber-Shop-Customer)

---

⭐ ¡No olvides dar una estrella al proyecto si te ha sido útil!

## 🎯 Demo

Para probar la aplicación:

1. **Como Cliente**:
   - Registrarse como cliente
   - Iniciar sesión
   - Explorar el dashboard de cliente

2. **Como Administrador**:
   - Registrar una barbería (se crea automáticamente el admin)
   - Iniciar sesión con las credenciales del admin
   - Explorar el panel de administración

---

**Nota**: Asegúrate de que el backend esté ejecutándose en `http://localhost:8080` para que la aplicación funcione correctamente.
