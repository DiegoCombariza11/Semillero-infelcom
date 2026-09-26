CREATE TABLE tipo_realidad (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE motor (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE miembro (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombres VARCHAR(150) NOT NULL,
    apellidos VARCHAR(150) NOT NULL,
    correo_institucional VARCHAR(150) NOT NULL UNIQUE,
    tipo_vinculacion VARCHAR(50) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',
    bio TEXT,
    foto VARCHAR(255)
);

CREATE TABLE usuario (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    miembro_id INTEGER NOT NULL UNIQUE,
    proveedor_auth VARCHAR(50) NOT NULL,
    hash_contrasena VARCHAR(255),
    roles JSONB NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_usuario_miembro
        FOREIGN KEY (miembro_id) REFERENCES miembro (id) ON DELETE CASCADE
);

CREATE TABLE proyecto (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    resumen TEXT NOT NULL,
    descripcion TEXT,
    estado_desarrollo VARCHAR(50),
    lider_id INTEGER NOT NULL,
    url_github VARCHAR(255),
    version_motor VARCHAR(50),
    destacado BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_proyecto_lider
        FOREIGN KEY (lider_id) REFERENCES miembro (id)
);

CREATE TABLE proyecto_miembro (
    proyecto_id INTEGER NOT NULL,
    miembro_id INTEGER NOT NULL,
    rol_tecnico VARCHAR(100),
    PRIMARY KEY (proyecto_id, miembro_id),
    CONSTRAINT fk_proyecto_miembro_proyecto
        FOREIGN KEY (proyecto_id) REFERENCES proyecto (id) ON DELETE CASCADE,
    CONSTRAINT fk_proyecto_miembro_miembro
        FOREIGN KEY (miembro_id) REFERENCES miembro (id) ON DELETE CASCADE
);

CREATE TABLE proyecto_tipo_realidad (
    proyecto_id INTEGER NOT NULL,
    tipo_realidad_id INTEGER NOT NULL,
    PRIMARY KEY (proyecto_id, tipo_realidad_id),
    CONSTRAINT fk_proyecto_tipo_realidad_proyecto
        FOREIGN KEY (proyecto_id) REFERENCES proyecto (id) ON DELETE CASCADE,
    CONSTRAINT fk_proyecto_tipo_realidad_tipo
        FOREIGN KEY (tipo_realidad_id) REFERENCES tipo_realidad (id) ON DELETE CASCADE
);

CREATE TABLE proyecto_motor (
    proyecto_id INTEGER NOT NULL,
    motor_id INTEGER NOT NULL,
    PRIMARY KEY (proyecto_id, motor_id),
    CONSTRAINT fk_proyecto_motor_proyecto
        FOREIGN KEY (proyecto_id) REFERENCES proyecto (id) ON DELETE CASCADE,
    CONSTRAINT fk_proyecto_motor_motor
        FOREIGN KEY (motor_id) REFERENCES motor (id) ON DELETE CASCADE
);

CREATE TABLE multimedia (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    proyecto_id INTEGER NOT NULL,
    archivo_uuid UUID NOT NULL,
    mime VARCHAR(100) NOT NULL,
    alt_text VARCHAR(255) NOT NULL,
    es_portada BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_multimedia_proyecto
        FOREIGN KEY (proyecto_id) REFERENCES proyecto (id) ON DELETE CASCADE
);

CREATE TABLE enlace_demo (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    proyecto_id INTEGER NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    url VARCHAR(255) NOT NULL,
    etiqueta VARCHAR(100),
    CONSTRAINT fk_enlace_demo_proyecto
        FOREIGN KEY (proyecto_id) REFERENCES proyecto (id) ON DELETE CASCADE
);

CREATE INDEX idx_proyecto_lider ON proyecto (lider_id);
CREATE INDEX idx_multimedia_proyecto ON multimedia (proyecto_id);
CREATE INDEX idx_enlace_demo_proyecto ON enlace_demo (proyecto_id);
CREATE INDEX idx_miembro_correo ON miembro (correo_institucional);
