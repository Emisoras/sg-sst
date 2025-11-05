export type UserRole = 'admin' | 'gestor' | 'inspector' | 'visualizador';

export type Company = {
  id: string;
  userId: string;
  nombre: string;
  nit: string;
  direccion: string;
  municipio: string;
  departamento: string;
  telefono: string;
  correo: string;
  arl: string;
  numeroTrabajadores: number;
  nivelRiesgo: number;
  actividadEconomica: string;
  logoURL?: string;
  fechaRegistro: any; // Allow serverTimestamp
  lastUpdated?: any;
};

export type SgsstItem = {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  nivelesRiesgo: number[];
  numeroTrabajadoresMinimo?: number;
  numeroTrabajadoresMaximo?: number;
  activo: boolean;
};

export type CompanySgsstItem = {
  id: string;
  empresaId: string;
  itemId: string;
  aplicable: boolean;
  comentarios?: string;
};

export type Document = {
  id: string;
  empresaId: string;
  itemId: string;
  nombreArchivo: string;
  tipoArchivo: string;
  url: string;
  version: number;
  fechaSubida: any; // Allow serverTimestamp
  subidoPor: string; // User ID
  descripcion?: string;
  fechaVencimiento?: any; // Allow serverTimestamp
};

export type InspectionType = 'Extintores' | 'Botiquin' | 'Instalaciones';

export type Inspection = {
  id: string;
  empresaId: string;
  activoId: string; // Link to the specific asset
  fecha: any; // Allow serverTimestamp
  responsable: string;
  estado: 'conforme' | 'no-conforme';
  observaciones?: string;
  foto1URL?: string;
  foto2URL?: string;
};

export type NovedadTipo = 'accidente' | 'ausentismo' | 'incapacidad';

export type Novedad = {
    id: string;
    empresaId: string;
    tipo: NovedadTipo;
    fecha: any; // Allow serverTimestamp
    nombreEmpleado: string;
    descripcion: string;
    diasAusencia?: number;
};

export type AssetType = 'Extintor' | 'Botiquin' | 'Camilla' | 'Equipo de emergencia';
export type AssetStatus = 'Activo' | 'En Mantenimiento' | 'De Baja';

export type Asset = {
    id: string;
    empresaId: string;
    nombre: string;
    tipo: AssetType;
    ubicacion: string;
    fechaCompra: any; // serverTimestamp
    proximaInspeccion: any; // serverTimestamp
    estado: AssetStatus;
    notas?: string;
    fotoURL?: string;
};


export type InspectionStatus = 'pendiente' | 'cerrada' | 'con hallazgos';
