# 🚍 AndinaBus - Aplicación Cliente Móvil

Cliente móvil para AndinaBus desarrollado en React Native + Expo (TypeScript).
Permite a los usuarios buscar rutas, reservar asientos, pagar y gestionar boletos y reservas.

## 🚀 Resumen
- Plataforma: React Native 0.81.4 con Expo SDK 54
- Lenguaje: TypeScript
- Estado: En desarrollo (features principales implementadas)

## 🧩 Funcionalidades principales
- Registro y login de usuarios (JWT)
- Búsqueda de rutas y resultados
- Selección de asientos con control de duplicados
- Reservas locales persistentes (AsyncStorage)
- Sincronización de boletos generados con reservas
- Verificación de email mediante API externa (mails.so)
- Indicadores visuales para estado de asientos y reservas

## 📁 Estructura del proyecto

```
andinaBusClienteMovil/
├── App.tsx
├── package.json
├── src/
│   ├── components/
│   ├── constants/
│   ├── contexts/
│   ├── screens/
│   ├── services/
│   ├── types/
│   └── utils/
├── assets/
└── README.md
```

## 🧭 Cómo ejecutar (desarrollo)

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Iniciar Metro/Expo:

   ```bash
   npm start
   ```

3. Ejecutar en Android (emulador) o presionar `a` en Metro para abrir en Android.

## 🔧 Configuración
- Edita `.env` o `src/constants/index.ts` para ajustar `BASE_URL` del backend.
- API de verificación de email: integrada con `mails.so` en `ClientRegisterScreen.tsx`.

## 🛡️ Manejo de sesión y datos locales
- Sesiones persistentes mediante AsyncStorage (token + user)
- Boletos y reservas se guardan en claves: `@andinobus:boletos`, `@andinobus:reservas`
- Al cerrar sesión se limpian boletos y reservas para evitar fugas de datos entre usuarios

## 🧪 Pruebas y utilidades
- TypeScript:
  ```bash
  npx tsc --noEmit
  ```
- Linter:
  ```bash
  npm run lint
  ```

## 📌 Notas importantes
- Mantén tu API key de `mails.so` fuera del repositorio (mejor usar variables de entorno)
- Para debugging rápido, hay un botón en `ClientHomeScreen` para limpiar manualmente datos locales

---

Si quieres que agregue una sección con comandos para Android/iOS o que actualice el contenido con más detalles, dímelo y lo hago.
