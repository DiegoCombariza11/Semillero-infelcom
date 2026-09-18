namespace Semillero.Api.Domain;

public enum EstadoMiembro { ACTIVO, EGRESADO, INACTIVO }

public enum TipoVinculacion { DOCENTE, ESTUDIANTE_PREGRADO, ESTUDIANTE_POSGRADO, EGRESADO }

public enum EstadoDesarrollo { FORMULACION, EN_DESARROLLO, FINALIZADO }

public enum EstadoEditorial { BORRADOR, EN_REVISION, PUBLICADO, RECHAZADO, ARCHIVADO }

public enum TipoCatalogo { TIPO_REALIDAD, MOTOR, DISPOSITIVO, ROL_TECNICO, AREA_TEMATICA, PROGRAMA_ACADEMICO }

public enum EstadoPostulacion { RECIBIDA, EN_REVISION, ACEPTADA, RECHAZADA }

public enum Visibilidad { PUBLICA, INTERNA }
