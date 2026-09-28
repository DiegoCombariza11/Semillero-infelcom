export enum MiembroEstado {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
  SUSPENDIDO = 'SUSPENDIDO'
}

export enum ProyectoEstado {
  BORRADOR = 'BORRADOR',
  EN_REVISION = 'EN_REVISION',
  PUBLICADO = 'PUBLICADO',
  COMPLETADO = 'COMPLETADO',
  EN_PAUSA = 'EN_PAUSA'
}

export interface Proyecto {
  id: number;
  nombre: string;
  estado: ProyectoEstado | string;
}

export interface Miembro {
  id: number;
  nombre: string;
  estado: MiembroEstado | string;
}

const API_BASE_URL = '/api/v1';

export const ApiService = {
  aprobarProyecto: async (proyecto: Proyecto): Promise<boolean> => {
    // Validamos primero en front para no mandar peticiones repetidas
    if (proyecto.estado === ProyectoEstado.PUBLICADO) {
      alert("El proyecto ya se encuentra publicado y no puede ser aprobado de nuevo.");
      return false;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/proyectos/${proyecto.id}/aprobar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      // Manejamos posibles errores 500 o conflictos del back
      if (!response.ok) {
        if (response.status === 500) {
          throw new Error("Error interno del servidor al intentar aprobar el proyecto.");
        } else if (response.status === 409 || response.status === 400) {
          throw new Error("El estado del proyecto no permite esta transición.");
        }
        throw new Error(`Error: ${response.statusText}`);
      }

      console.log('Proyecto aprobado');
      return true;

    } catch (error: any) {
      console.error(error);
      alert(`No se pudo aprobar el proyecto: ${error.message}`);
      return false;
    }
  },

  cambiarEstadoMiembro: async (miembroId: number, nuevoEstado: MiembroEstado): Promise<boolean> => {
    // Aseguramos enviar solo valores validos del enum
    if (!Object.values(MiembroEstado).includes(nuevoEstado)) {
      alert("El estado seleccionado para el miembro no es válido.");
      return false;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/admin/miembros/${miembroId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (!response.ok) {
         throw new Error(`Error al actualizar estado del miembro: ${response.statusText}`);
      }

      console.log('Estado actualizado');
      return true;
    } catch (error: any) {
      console.error(error);
      alert(`No se pudo actualizar el miembro: ${error.message}`);
      return false;
    }
  }
};
