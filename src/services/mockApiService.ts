import { ApiResponse, Empresa, Servicio, Empleado } from '../types';

// Mock data para desarrollo local mientras se implementan los endpoints del backend
export class MockApiService {
  
  static async getPublicEmpresas(): Promise<ApiResponse<Empresa[]>> {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const mockEmpresas: Empresa[] = [
      {
        id: 1,
        nombre: 'Barbería El Clásico',
        direccion: 'Calle 123 #45-67, Bogotá',
        telefono: '+57 1 234-5678',
        email: 'contacto@elclasico.com',
        descripcion: 'Barbería tradicional con más de 20 años de experiencia. Especialistas en cortes clásicos y modernos.',
        logoUrl: 'https://images.unsplash.com/photo-1582992905794-7e85f1e1b8f7?w=200&h=200&fit=crop&crop=center',
        bannerUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&h=300&fit=crop&crop=center',
        publicoObjetivo: 'HOMBRES',
        estado: 'ACTIVO',
        latitud: 4.6097102,
        longitud: -74.0817500,
        horarioLunes: '08:00-18:00',
        horarioMartes: '08:00-18:00',
        horarioMiercoles: '08:00-18:00',
        horarioJueves: '08:00-18:00',
        horarioViernes: '08:00-19:00',
        horarioSabado: '08:00-17:00',
        horarioDomingo: '09:00-15:00',
        createdAt: '2024-01-15T10:00:00Z',
      },
      {
        id: 2,
        nombre: 'Salón Beauty & Style',
        direccion: 'Carrera 15 #85-42, Bogotá',
        telefono: '+57 1 987-6543',
        email: 'info@beautystyle.com',
        descripcion: 'Salón de belleza integral con servicios para hombres y mujeres. Tecnología de vanguardia.',
        logoUrl: 'https://images.unsplash.com/photo-1562004760-aceed7bb0fe3?w=200&h=200&fit=crop&crop=center',
        bannerUrl: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800&h=300&fit=crop&crop=center',
        publicoObjetivo: 'UNISEX',
        estado: 'ACTIVO',
        latitud: 4.6482837,
        longitud: -74.0775570,
        horarioLunes: '09:00-19:00',
        horarioMartes: '09:00-19:00',
        horarioMiercoles: '09:00-19:00',
        horarioJueves: '09:00-19:00',
        horarioViernes: '09:00-20:00',
        horarioSabado: '08:00-18:00',
        horarioDomingo: 'CERRADO',
        createdAt: '2024-02-10T14:30:00Z',
      },
      {
        id: 3,
        nombre: 'Kids Hair Studio',
        direccion: 'Avenida 68 #25-31, Bogotá',
        telefono: '+57 1 555-0123',
        email: 'contacto@kidshair.com',
        descripcion: 'Especialistas en cortes para niños y niñas. Ambiente divertido y profesional.',
        logoUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=200&h=200&fit=crop&crop=center',
        bannerUrl: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=800&h=300&fit=crop&crop=center',
        publicoObjetivo: 'NIÑOS',
        estado: 'ACTIVO',
        latitud: 4.6278261,
        longitud: -74.1018324,
        horarioLunes: '10:00-18:00',
        horarioMartes: '10:00-18:00',
        horarioMiercoles: '10:00-18:00',
        horarioJueves: '10:00-18:00',
        horarioViernes: '10:00-19:00',
        horarioSabado: '09:00-17:00',
        horarioDomingo: '10:00-16:00',
        createdAt: '2024-03-05T09:15:00Z',
      },
    ];

    return {
      status: 'success',
      mensaje: 'Empresas obtenidas exitosamente',
      data: mockEmpresas,
    };
  }

  static async getPublicServicios(): Promise<ApiResponse<Servicio[]>> {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const mockServicios: Servicio[] = [
      // Servicios Barbería El Clásico
      {
        id: 1,
        empresaId: 1,
        empresaNombre: 'Barbería El Clásico',
        name: 'Corte Clásico',
        description: 'Corte de cabello tradicional con tijera y navaja. Incluye lavado y peinado.',
        duration: 30,
        price: 25000,
        categoria: 'Cortes',
        publicoObjetivo: 'HOMBRES',
        imageUrl: 'https://images.unsplash.com/photo-1599351431613-75c79784a42c?w=300&h=200&fit=crop&crop=center',
        deleted: false,
      },
      {
        id: 2,
        empresaId: 1,
        empresaNombre: 'Barbería El Clásico',
        name: 'Afeitado Completo',
        description: 'Afeitado tradicional con navaja, toallas calientes y bálsamo aftershave.',
        duration: 45,
        price: 35000,
        categoria: 'Afeitado',
        publicoObjetivo: 'HOMBRES',
        imageUrl: 'https://images.unsplash.com/photo-1621647406831-9467e00df76f?w=300&h=200&fit=crop&crop=center',
        deleted: false,
      },
      {
        id: 3,
        empresaId: 1,
        empresaNombre: 'Barbería El Clásico',
        name: 'Corte + Barba',
        description: 'Paquete completo: corte de cabello y arreglo de barba con acabado profesional.',
        duration: 60,
        price: 45000,
        categoria: 'Paquetes',
        publicoObjetivo: 'HOMBRES',
        imageUrl: 'https://images.unsplash.com/photo-1622296284793-12fa3973144e?w=300&h=200&fit=crop&crop=center',
        deleted: false,
      },
      // Servicios Beauty & Style
      {
        id: 4,
        empresaId: 2,
        empresaNombre: 'Salón Beauty & Style',
        name: 'Corte y Peinado Dama',
        description: 'Corte moderno con peinado y acabado profesional. Incluye lavado y tratamiento.',
        duration: 90,
        price: 65000,
        categoria: 'Cortes',
        publicoObjetivo: 'MUJERES',
        imageUrl: 'https://images.unsplash.com/photo-1560869713-7d0954cae7bb?w=300&h=200&fit=crop&crop=center',
        deleted: false,
      },
      {
        id: 5,
        empresaId: 2,
        empresaNombre: 'Salón Beauty & Style',
        name: 'Coloración Completa',
        description: 'Cambio de color completo con productos profesionales y tratamiento post-color.',
        duration: 180,
        price: 120000,
        categoria: 'Coloración',
        publicoObjetivo: 'MUJERES',
        imageUrl: 'https://images.unsplash.com/photo-1634449571010-02389ed0f9b0?w=300&h=200&fit=crop&crop=center',
        deleted: false,
      },
      {
        id: 6,
        empresaId: 2,
        empresaNombre: 'Salón Beauty & Style',
        name: 'Manicure y Pedicure',
        description: 'Tratamiento completo de uñas de manos y pies con esmaltado profesional.',
        duration: 60,
        price: 40000,
        categoria: 'Estética',
        publicoObjetivo: 'UNISEX',
        imageUrl: 'https://images.unsplash.com/photo-1607693269113-e2ba4d15b10d?w=300&h=200&fit=crop&crop=center',
        deleted: false,
      },
      // Servicios Kids Hair Studio
      {
        id: 7,
        empresaId: 3,
        empresaNombre: 'Kids Hair Studio',
        name: 'Corte Niño',
        description: 'Corte divertido para niños en ambiente temático. Incluye pequeño regalo.',
        duration: 30,
        price: 20000,
        categoria: 'Cortes',
        publicoObjetivo: 'NIÑOS',
        imageUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&h=200&fit=crop&crop=center',
        deleted: false,
      },
      {
        id: 8,
        empresaId: 3,
        empresaNombre: 'Kids Hair Studio',
        name: 'Peinado Princesa',
        description: 'Peinado especial para niñas con accesorios y brillos. Perfecto para ocasiones especiales.',
        duration: 45,
        price: 30000,
        categoria: 'Peinados',
        publicoObjetivo: 'NIÑAS',
        imageUrl: 'https://images.unsplash.com/photo-1594736797933-d0b22fbf2015?w=300&h=200&fit=crop&crop=center',
        deleted: false,
      },
    ];

    return {
      status: 'success',
      mensaje: 'Servicios obtenidos exitosamente',
      data: mockServicios,
    };
  }

  static async getPublicEmpleados(empresaId: number): Promise<ApiResponse<Empleado[]>> {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const empleadosPorEmpresa: Record<number, Empleado[]> = {
      1: [ // Barbería El Clásico
        {
          id: 1,
          empresaId: 1,
          nombre: 'Carlos',
          apellido: 'Rodríguez',
          email: 'carlos@elclasico.com',
          telefono: '+57 300 123-4567',
          especialidad: 'Cortes Clásicos',
          fechaIngreso: '2022-01-15',
          experienciaAnios: 8,
          calificacionPromedio: 4.8,
          activo: true,
          fotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        },
        {
          id: 2,
          empresaId: 1,
          nombre: 'Miguel',
          apellido: 'González',
          email: 'miguel@elclasico.com',
          telefono: '+57 300 987-6543',
          especialidad: 'Afeitado y Barba',
          fechaIngreso: '2021-06-10',
          experienciaAnios: 12,
          calificacionPromedio: 4.9,
          activo: true,
          fotoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        },
      ],
      2: [ // Beauty & Style
        {
          id: 3,
          empresaId: 2,
          nombre: 'Ana',
          apellido: 'Martínez',
          email: 'ana@beautystyle.com',
          telefono: '+57 300 555-0123',
          especialidad: 'Cortes y Peinados',
          fechaIngreso: '2023-03-20',
          experienciaAnios: 6,
          calificacionPromedio: 4.7,
          activo: true,
          fotoUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        },
        {
          id: 4,
          empresaId: 2,
          nombre: 'Sofia',
          apellido: 'López',
          email: 'sofia@beautystyle.com',
          telefono: '+57 300 777-8888',
          especialidad: 'Coloración y Tratamientos',
          fechaIngreso: '2022-08-12',
          experienciaAnios: 10,
          calificacionPromedio: 4.9,
          activo: true,
          fotoUrl: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&h=150&fit=crop&crop=face',
        },
      ],
      3: [ // Kids Hair Studio
        {
          id: 5,
          empresaId: 3,
          nombre: 'María',
          apellido: 'Fernández',
          email: 'maria@kidshair.com',
          telefono: '+57 300 444-5555',
          especialidad: 'Cortes Infantiles',
          fechaIngreso: '2023-01-10',
          experienciaAnios: 5,
          calificacionPromedio: 4.8,
          activo: true,
          fotoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        },
        {
          id: 6,
          empresaId: 3,
          nombre: 'Laura',
          apellido: 'Jiménez',
          email: 'laura@kidshair.com',
          telefono: '+57 300 666-7777',
          especialidad: 'Peinados Especiales',
          fechaIngreso: '2022-11-05',
          experienciaAnios: 7,
          calificacionPromedio: 4.9,
          activo: true,
          fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        },
      ],
    };

    const empleados = empleadosPorEmpresa[empresaId] || [];

    return {
      status: 'success',
      mensaje: 'Empleados obtenidos exitosamente',
      data: empleados,
    };
  }
}
