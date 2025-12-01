import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth, TicketsProvider, ReservationsProvider } from './src/contexts';
import { LoadingScreen } from './src/components';
import {
  LoginScreen,
  ClientRegisterScreen,
  //EmailVerificationScreen,
  ForgotPasswordScreen,
  ClientHomeScreen,
  ClientProfileScreen,
} from './src/screens';

// Importar las pantallas de cliente AndinoBus
import { SearchRoutesScreen } from './src/screens/client/SearchRoutesScreen';
import { RouteResultsScreen } from './src/screens/client/RouteResultsScreen';
import { TripDetailsScreen } from './src/screens/client/TripDetailsScreen';
import { SeatSelectionScreen } from './src/screens/client/SeatSelectionScreen';
import { ReservationSummaryScreen } from './src/screens/client/ReservationSummaryScreen';
import { MyTicketsScreen } from './src/screens/client/MyTicketsScreen';
import { MyReservationsScreen } from './src/screens/client/MyReservationsScreen';
import { PaymentScreen } from './src/screens/client/PaymentScreen';
import { TicketDetailScreen } from './src/screens/client/TicketDetailScreen';

// Pantallas heredadas del proyecto original (mantener compatibilidad)
//import { ClientServicesScreen } from './src/screens/client/ClientServicesScreen';
//import { ServiceDetailScreen } from './src/screens/client/ServiceDetailScreen';
//import { BookAppointmentScreen } from './src/screens/client/BookAppointmentScreen';
//import { ClientAppointmentsScreen } from './src/screens/client/ClientAppointmentsScreen';
import { RootStackParamList } from './src/types';
import { isAdmin, isClient, isEmployee } from './src/utils';

const Stack = createStackNavigator<RootStackParamList>();

// Componente de navegación principal
const AppNavigator: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2C3E50',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {user ? (
          // Usuario autenticado - mostrar pantallas según rol
          <>
            {isClient(user.role) ? (
              <>
                {/* Pantalla principal de cliente */}
                <Stack.Screen 
                  name="Home" 
                  component={ClientHomeScreen}
                  options={{ 
                    title: 'AndinoBus',
                    headerLeft: () => null,
                  }}
                />
                
                {/* Pantallas de búsqueda y reserva */}
                <Stack.Screen 
                  name="SearchRoutes" 
                  component={SearchRoutesScreen}
                  options={{ 
                    title: 'Buscar Rutas',
                  }}
                />
                
                <Stack.Screen 
                  name="RouteResults" 
                  component={RouteResultsScreen}
                  options={{ 
                    title: 'Rutas Disponibles',
                  }}
                />
                
                <Stack.Screen 
                  name="TripDetails" 
                  component={TripDetailsScreen}
                  options={{ 
                    title: 'Detalles del Viaje',
                  }}
                />
                
                <Stack.Screen 
                  name="SeatSelection" 
                  component={SeatSelectionScreen}
                  options={{ 
                    title: 'Seleccionar Asientos',
                  }}
                />
                
                <Stack.Screen 
                  name="ReservationSummary" 
                  component={ReservationSummaryScreen}
                  options={{ 
                    title: 'Resumen de Reserva',
                  }}
                />
                
                {/* Mis Boletos y Reservas */}
                <Stack.Screen 
                  name="MyTickets" 
                  component={MyTicketsScreen}
                  options={{ 
                    headerShown: false,
                  }}
                />
                
                <Stack.Screen 
                  name="MyReservations" 
                  component={MyReservationsScreen}
                  options={{ 
                    headerShown: false,
                  }}
                />
                
                {/* Detalle de Boleto y Pago */}
                <Stack.Screen 
                  name="TicketDetail" 
                  component={TicketDetailScreen}
                  options={{ 
                    headerShown: false,
                  }}
                />
                
                <Stack.Screen 
                  name="Payment" 
                  component={PaymentScreen}
                  options={{ 
                    headerShown: false,
                  }}
                />
                
                {/* Perfil del cliente */}
                <Stack.Screen 
                  name="Profile" 
                  component={ClientProfileScreen}
                  options={{ 
                    title: 'Mi Perfil',
                  }}
                />
              </>
            ) : (
              // Otros roles por el momento van al Home
              <Stack.Screen 
                name="Home" 
                component={ClientHomeScreen}
                options={{ 
                  title: 'AndinoBus',
                  headerLeft: () => null,
                }}
              />
            )}
          </>
        ) : (
          // Usuario no autenticado - mostrar pantallas de auth
          <>
            <Stack.Screen 
              name="Login" 
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="ClientRegister" 
              component={ClientRegisterScreen}
              options={{ 
                title: 'Registro de Cliente',
              }}
            />
            {/* <Stack.Screen 
              name="EmailVerification" 
              component={EmailVerificationScreen}
              options={{ 
                title: 'Verificar Email',
              }}
            /> */}
            <Stack.Screen 
              name="ForgotPassword" 
              component={ForgotPasswordScreen}
              options={{ 
                title: 'Recuperar Contraseña',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// Componente principal de la app
export default function App() {
  return (
    <AuthProvider>
      <TicketsProvider>
        <ReservationsProvider>
          <StatusBar style="light" backgroundColor="#2C3E50" />
          <AppNavigator />
        </ReservationsProvider>
      </TicketsProvider>
    </AuthProvider>
  );
}
