--
-- PostgreSQL database dump
--

-- Dumped from database version 16.10
-- Dumped by pg_dump version 17.0

-- Started on 2025-11-28 10:54:28

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 225 (class 1259 OID 16460)
-- Name: app_user; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.app_user (
    id bigint NOT NULL,
    email character varying(180) NOT NULL,
    password_hash character varying(255),
    nombres character varying(120),
    apellidos character varying(120),
    rol character varying(32) DEFAULT 'CLIENTE'::character varying NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.app_user OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 16459)
-- Name: app_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.app_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.app_user_id_seq OWNER TO postgres;

--
-- TOC entry 3821 (class 0 OID 0)
-- Dependencies: 224
-- Name: app_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.app_user_id_seq OWNED BY public.app_user.id;


--
-- TOC entry 261 (class 1259 OID 16872)
-- Name: asiento_layout; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asiento_layout (
    id bigint NOT NULL,
    bus_id bigint NOT NULL,
    numero_asiento integer NOT NULL,
    fila integer NOT NULL,
    columna integer NOT NULL,
    tipo_asiento character varying(32) DEFAULT 'NORMAL'::character varying NOT NULL,
    habilitado boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT asiento_layout_columna_check CHECK ((columna >= 0)),
    CONSTRAINT asiento_layout_fila_check CHECK ((fila >= 0)),
    CONSTRAINT asiento_layout_numero_asiento_check CHECK ((numero_asiento > 0))
);


ALTER TABLE public.asiento_layout OWNER TO postgres;

--
-- TOC entry 3822 (class 0 OID 0)
-- Dependencies: 261
-- Name: TABLE asiento_layout; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.asiento_layout IS 'Configuración detallada del layout de asientos de cada bus';


--
-- TOC entry 3823 (class 0 OID 0)
-- Dependencies: 261
-- Name: COLUMN asiento_layout.numero_asiento; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.asiento_layout.numero_asiento IS 'Número único del asiento en el bus (1, 2, 3, ...)';


--
-- TOC entry 3824 (class 0 OID 0)
-- Dependencies: 261
-- Name: COLUMN asiento_layout.fila; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.asiento_layout.fila IS 'Fila del asiento en el layout (0-indexed)';


--
-- TOC entry 3825 (class 0 OID 0)
-- Dependencies: 261
-- Name: COLUMN asiento_layout.columna; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.asiento_layout.columna IS 'Columna del asiento en el layout (0-indexed)';


--
-- TOC entry 3826 (class 0 OID 0)
-- Dependencies: 261
-- Name: COLUMN asiento_layout.tipo_asiento; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.asiento_layout.tipo_asiento IS 'NORMAL: asiento estándar, VIP: asiento premium, ACONDICIONADO: para personas con discapacidad o tercera edad';


--
-- TOC entry 3827 (class 0 OID 0)
-- Dependencies: 261
-- Name: COLUMN asiento_layout.habilitado; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.asiento_layout.habilitado IS 'Si está habilitado para venta/reserva';


--
-- TOC entry 260 (class 1259 OID 16871)
-- Name: asiento_layout_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.asiento_layout_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.asiento_layout_id_seq OWNER TO postgres;

--
-- TOC entry 3828 (class 0 OID 0)
-- Dependencies: 260
-- Name: asiento_layout_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.asiento_layout_id_seq OWNED BY public.asiento_layout.id;


--
-- TOC entry 245 (class 1259 OID 16644)
-- Name: asignacion_bus_frecuencia; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asignacion_bus_frecuencia (
    id bigint NOT NULL,
    bus_id bigint NOT NULL,
    frecuencia_id bigint NOT NULL,
    fecha_inicio date NOT NULL,
    fecha_fin date,
    estado character varying(32) DEFAULT 'ACTIVA'::character varying NOT NULL,
    observaciones character varying(500),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.asignacion_bus_frecuencia OWNER TO postgres;

--
-- TOC entry 3829 (class 0 OID 0)
-- Dependencies: 245
-- Name: TABLE asignacion_bus_frecuencia; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.asignacion_bus_frecuencia IS 'Asignación de buses a frecuencias específicas';


--
-- TOC entry 3830 (class 0 OID 0)
-- Dependencies: 245
-- Name: COLUMN asignacion_bus_frecuencia.estado; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.asignacion_bus_frecuencia.estado IS 'ACTIVA | SUSPENDIDA | FINALIZADA';


--
-- TOC entry 244 (class 1259 OID 16643)
-- Name: asignacion_bus_frecuencia_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.asignacion_bus_frecuencia_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.asignacion_bus_frecuencia_id_seq OWNER TO postgres;

--
-- TOC entry 3831 (class 0 OID 0)
-- Dependencies: 244
-- Name: asignacion_bus_frecuencia_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.asignacion_bus_frecuencia_id_seq OWNED BY public.asignacion_bus_frecuencia.id;


--
-- TOC entry 233 (class 1259 OID 16533)
-- Name: boleto; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.boleto (
    id bigint NOT NULL,
    codigo character varying(32) NOT NULL,
    reserva_id bigint NOT NULL,
    estado character varying(32) DEFAULT 'EMITIDO'::character varying NOT NULL,
    qr_data character varying(255),
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.boleto OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 16532)
-- Name: boleto_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.boleto_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.boleto_id_seq OWNER TO postgres;

--
-- TOC entry 3832 (class 0 OID 0)
-- Dependencies: 232
-- Name: boleto_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.boleto_id_seq OWNED BY public.boleto.id;


--
-- TOC entry 219 (class 1259 OID 16412)
-- Name: bus; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bus (
    id bigint NOT NULL,
    cooperativa_id bigint NOT NULL,
    numero_interno character varying(50),
    placa character varying(20) NOT NULL,
    chasis_marca character varying(100),
    carroceria_marca character varying(100),
    foto_url character varying(500),
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    capacidad_asientos integer DEFAULT 40,
    estado character varying(32) DEFAULT 'DISPONIBLE'::character varying,
    foto_filename character varying(255)
);


ALTER TABLE public.bus OWNER TO postgres;

--
-- TOC entry 3833 (class 0 OID 0)
-- Dependencies: 219
-- Name: COLUMN bus.estado; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.bus.estado IS 'DISPONIBLE | EN_SERVICIO | MANTENIMIENTO | PARADA';


--
-- TOC entry 3834 (class 0 OID 0)
-- Dependencies: 219
-- Name: COLUMN bus.foto_filename; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.bus.foto_filename IS 'Nombre del archivo almacenado en el sistema de archivos (ej: bus_123_1234567890.jpg)';


--
-- TOC entry 239 (class 1259 OID 16577)
-- Name: bus_asiento_config; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bus_asiento_config (
    id bigint NOT NULL,
    bus_id bigint NOT NULL,
    tipo_asiento character varying(32) NOT NULL,
    cantidad integer NOT NULL,
    precio_base numeric(10,2),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT bus_asiento_config_cantidad_check CHECK ((cantidad >= 0))
);


ALTER TABLE public.bus_asiento_config OWNER TO postgres;

--
-- TOC entry 238 (class 1259 OID 16576)
-- Name: bus_asiento_config_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bus_asiento_config_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bus_asiento_config_id_seq OWNER TO postgres;

--
-- TOC entry 3835 (class 0 OID 0)
-- Dependencies: 238
-- Name: bus_asiento_config_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bus_asiento_config_id_seq OWNED BY public.bus_asiento_config.id;


--
-- TOC entry 218 (class 1259 OID 16411)
-- Name: bus_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bus_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bus_id_seq OWNER TO postgres;

--
-- TOC entry 3836 (class 0 OID 0)
-- Dependencies: 218
-- Name: bus_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bus_id_seq OWNED BY public.bus.id;


--
-- TOC entry 259 (class 1259 OID 16849)
-- Name: calificaciones_viaje; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.calificaciones_viaje (
    id bigint NOT NULL,
    viaje_id bigint NOT NULL,
    cliente_email character varying(100) NOT NULL,
    puntuacion integer NOT NULL,
    comentario text,
    fecha_calificacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    activa boolean DEFAULT true NOT NULL,
    CONSTRAINT calificaciones_viaje_puntuacion_check CHECK (((puntuacion >= 1) AND (puntuacion <= 5)))
);


ALTER TABLE public.calificaciones_viaje OWNER TO postgres;

--
-- TOC entry 3837 (class 0 OID 0)
-- Dependencies: 259
-- Name: TABLE calificaciones_viaje; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.calificaciones_viaje IS 'Almacena las calificaciones y comentarios que los clientes dejan sobre los viajes';


--
-- TOC entry 3838 (class 0 OID 0)
-- Dependencies: 259
-- Name: COLUMN calificaciones_viaje.puntuacion; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.calificaciones_viaje.puntuacion IS 'Calificación de 1 a 5 estrellas';


--
-- TOC entry 3839 (class 0 OID 0)
-- Dependencies: 259
-- Name: COLUMN calificaciones_viaje.comentario; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.calificaciones_viaje.comentario IS 'Comentario opcional del cliente sobre el viaje';


--
-- TOC entry 3840 (class 0 OID 0)
-- Dependencies: 259
-- Name: COLUMN calificaciones_viaje.activa; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.calificaciones_viaje.activa IS 'Indica si la calificación está activa (no eliminada)';


--
-- TOC entry 258 (class 1259 OID 16848)
-- Name: calificaciones_viaje_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.calificaciones_viaje_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.calificaciones_viaje_id_seq OWNER TO postgres;

--
-- TOC entry 3841 (class 0 OID 0)
-- Dependencies: 258
-- Name: calificaciones_viaje_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.calificaciones_viaje_id_seq OWNED BY public.calificaciones_viaje.id;


--
-- TOC entry 253 (class 1259 OID 16758)
-- Name: configuracion_global; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.configuracion_global (
    id bigint NOT NULL,
    nombre_aplicacion character varying(100) DEFAULT 'AndinoBus'::character varying,
    logo_url character varying(500),
    logo_small_url character varying(500),
    favicon_url character varying(500),
    color_primario character varying(7) DEFAULT '#1E40AF'::character varying,
    color_secundario character varying(7) DEFAULT '#3B82F6'::character varying,
    color_acento character varying(7) DEFAULT '#10B981'::character varying,
    facebook_url character varying(200),
    twitter_url character varying(200),
    instagram_url character varying(200),
    youtube_url character varying(200),
    linkedin_url character varying(200),
    email_soporte character varying(100),
    telefono_soporte character varying(20),
    whatsapp_soporte character varying(20),
    direccion_fisica character varying(300),
    horario_atencion character varying(200),
    sitio_web character varying(200),
    terminos_condiciones_url character varying(500),
    politica_privacidad_url character varying(500),
    descripcion text,
    updated_at timestamp without time zone,
    updated_by character varying(100)
);


ALTER TABLE public.configuracion_global OWNER TO postgres;

--
-- TOC entry 252 (class 1259 OID 16757)
-- Name: configuracion_global_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.configuracion_global_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.configuracion_global_id_seq OWNER TO postgres;

--
-- TOC entry 3842 (class 0 OID 0)
-- Dependencies: 252
-- Name: configuracion_global_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.configuracion_global_id_seq OWNED BY public.configuracion_global.id;


--
-- TOC entry 217 (class 1259 OID 16398)
-- Name: cooperativa; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cooperativa (
    id bigint NOT NULL,
    nombre character varying(200) NOT NULL,
    ruc character varying(13),
    logo_url character varying(500),
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.cooperativa OWNER TO postgres;

--
-- TOC entry 216 (class 1259 OID 16397)
-- Name: cooperativa_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cooperativa_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cooperativa_id_seq OWNER TO postgres;

--
-- TOC entry 3843 (class 0 OID 0)
-- Dependencies: 216
-- Name: cooperativa_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cooperativa_id_seq OWNED BY public.cooperativa.id;


--
-- TOC entry 247 (class 1259 OID 16669)
-- Name: dia_parada_bus; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dia_parada_bus (
    id bigint NOT NULL,
    bus_id bigint NOT NULL,
    fecha date NOT NULL,
    motivo character varying(32) NOT NULL,
    observaciones character varying(500),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.dia_parada_bus OWNER TO postgres;

--
-- TOC entry 3844 (class 0 OID 0)
-- Dependencies: 247
-- Name: TABLE dia_parada_bus; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.dia_parada_bus IS 'Días de parada programados para buses (mantenimiento, exceso capacidad, etc)';


--
-- TOC entry 3845 (class 0 OID 0)
-- Dependencies: 247
-- Name: COLUMN dia_parada_bus.motivo; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dia_parada_bus.motivo IS 'MANTENIMIENTO | EXCESO_CAPACIDAD | OTRO';


--
-- TOC entry 246 (class 1259 OID 16668)
-- Name: dia_parada_bus_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.dia_parada_bus_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.dia_parada_bus_id_seq OWNER TO postgres;

--
-- TOC entry 3846 (class 0 OID 0)
-- Dependencies: 246
-- Name: dia_parada_bus_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.dia_parada_bus_id_seq OWNED BY public.dia_parada_bus.id;


--
-- TOC entry 235 (class 1259 OID 16550)
-- Name: embarque_scan_log; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.embarque_scan_log (
    id bigint NOT NULL,
    codigo character varying(32) NOT NULL,
    resultado character varying(16) NOT NULL,
    message character varying(255),
    scanned_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.embarque_scan_log OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 16549)
-- Name: embarque_scan_log_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.embarque_scan_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.embarque_scan_log_id_seq OWNER TO postgres;

--
-- TOC entry 3847 (class 0 OID 0)
-- Dependencies: 234
-- Name: embarque_scan_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.embarque_scan_log_id_seq OWNED BY public.embarque_scan_log.id;


--
-- TOC entry 215 (class 1259 OID 16388)
-- Name: flyway_schema_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.flyway_schema_history (
    installed_rank integer NOT NULL,
    version character varying(50),
    description character varying(200) NOT NULL,
    type character varying(20) NOT NULL,
    script character varying(1000) NOT NULL,
    checksum integer,
    installed_by character varying(100) NOT NULL,
    installed_on timestamp without time zone DEFAULT now() NOT NULL,
    execution_time integer NOT NULL,
    success boolean NOT NULL
);


ALTER TABLE public.flyway_schema_history OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16432)
-- Name: frecuencia; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.frecuencia (
    id bigint NOT NULL,
    cooperativa_id bigint NOT NULL,
    origen character varying(120) NOT NULL,
    destino character varying(120) NOT NULL,
    hora_salida time without time zone NOT NULL,
    duracion_estimada_min integer,
    dias_operacion character varying(32),
    activa boolean DEFAULT true NOT NULL
);


ALTER TABLE public.frecuencia OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 16431)
-- Name: frecuencia_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.frecuencia_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.frecuencia_id_seq OWNER TO postgres;

--
-- TOC entry 3848 (class 0 OID 0)
-- Dependencies: 220
-- Name: frecuencia_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.frecuencia_id_seq OWNED BY public.frecuencia.id;


--
-- TOC entry 255 (class 1259 OID 16771)
-- Name: frecuencia_viaje; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.frecuencia_viaje (
    id bigint NOT NULL,
    bus_id bigint NOT NULL,
    ruta_id bigint NOT NULL,
    hora_salida time without time zone NOT NULL,
    hora_llegada_estimada time without time zone,
    dias_operacion character varying(100) DEFAULT 'LUNES,MARTES,MIERCOLES,JUEVES,VIERNES,SABADO,DOMINGO'::character varying NOT NULL,
    precio_base double precision,
    asientos_disponibles integer,
    observaciones text,
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone
);


ALTER TABLE public.frecuencia_viaje OWNER TO postgres;

--
-- TOC entry 254 (class 1259 OID 16770)
-- Name: frecuencia_viaje_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.frecuencia_viaje_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.frecuencia_viaje_id_seq OWNER TO postgres;

--
-- TOC entry 3849 (class 0 OID 0)
-- Dependencies: 254
-- Name: frecuencia_viaje_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.frecuencia_viaje_id_seq OWNED BY public.frecuencia_viaje.id;


--
-- TOC entry 227 (class 1259 OID 16474)
-- Name: hoja_ruta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hoja_ruta (
    id bigint NOT NULL,
    fecha date NOT NULL,
    cooperativa_id bigint,
    estado character varying(32) DEFAULT 'GENERADA'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.hoja_ruta OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 16473)
-- Name: hoja_ruta_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.hoja_ruta_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.hoja_ruta_id_seq OWNER TO postgres;

--
-- TOC entry 3850 (class 0 OID 0)
-- Dependencies: 226
-- Name: hoja_ruta_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.hoja_ruta_id_seq OWNED BY public.hoja_ruta.id;


--
-- TOC entry 223 (class 1259 OID 16447)
-- Name: parada; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.parada (
    id bigint NOT NULL,
    frecuencia_id bigint NOT NULL,
    ciudad character varying(120) NOT NULL,
    orden integer NOT NULL,
    hora_estimada time without time zone
);


ALTER TABLE public.parada OWNER TO postgres;

--
-- TOC entry 257 (class 1259 OID 16795)
-- Name: parada_frecuencia; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.parada_frecuencia (
    id bigint NOT NULL,
    frecuencia_viaje_id bigint NOT NULL,
    orden integer NOT NULL,
    nombre_parada character varying(200) NOT NULL,
    direccion character varying(500),
    tiempo_llegada time without time zone,
    tiempo_espera_minutos integer DEFAULT 5,
    precio_desde_origen double precision,
    observaciones text,
    permite_abordaje boolean DEFAULT true NOT NULL,
    permite_descenso boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone
);


ALTER TABLE public.parada_frecuencia OWNER TO postgres;

--
-- TOC entry 256 (class 1259 OID 16794)
-- Name: parada_frecuencia_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.parada_frecuencia_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.parada_frecuencia_id_seq OWNER TO postgres;

--
-- TOC entry 3851 (class 0 OID 0)
-- Dependencies: 256
-- Name: parada_frecuencia_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.parada_frecuencia_id_seq OWNED BY public.parada_frecuencia.id;


--
-- TOC entry 222 (class 1259 OID 16446)
-- Name: parada_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.parada_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.parada_id_seq OWNER TO postgres;

--
-- TOC entry 3852 (class 0 OID 0)
-- Dependencies: 222
-- Name: parada_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.parada_id_seq OWNED BY public.parada.id;


--
-- TOC entry 243 (class 1259 OID 16627)
-- Name: parada_intermedia; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.parada_intermedia (
    id bigint NOT NULL,
    frecuencia_id bigint NOT NULL,
    ciudad character varying(120) NOT NULL,
    orden_parada integer NOT NULL,
    minutos_desde_origen integer NOT NULL,
    precio_adicional numeric(10,2),
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.parada_intermedia OWNER TO postgres;

--
-- TOC entry 3853 (class 0 OID 0)
-- Dependencies: 243
-- Name: TABLE parada_intermedia; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.parada_intermedia IS 'Paradas intermedias en frecuencias (ej: Quito-Loja pasa por Latacunga, Riobamba, Cuenca)';


--
-- TOC entry 242 (class 1259 OID 16626)
-- Name: parada_intermedia_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.parada_intermedia_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.parada_intermedia_id_seq OWNER TO postgres;

--
-- TOC entry 3854 (class 0 OID 0)
-- Dependencies: 242
-- Name: parada_intermedia_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.parada_intermedia_id_seq OWNED BY public.parada_intermedia.id;


--
-- TOC entry 231 (class 1259 OID 16516)
-- Name: reserva; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reserva (
    id bigint NOT NULL,
    viaje_id bigint NOT NULL,
    cliente_email character varying(180),
    asientos integer NOT NULL,
    estado character varying(32) DEFAULT 'PENDIENTE'::character varying NOT NULL,
    monto numeric(12,2),
    expires_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    oficinista_id bigint,
    venta_presencial boolean DEFAULT false,
    CONSTRAINT reserva_asientos_check CHECK ((asientos > 0))
);


ALTER TABLE public.reserva OWNER TO postgres;

--
-- TOC entry 3855 (class 0 OID 0)
-- Dependencies: 231
-- Name: COLUMN reserva.venta_presencial; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.reserva.venta_presencial IS 'Indica si el boleto fue vendido por un oficinista en terminal';


--
-- TOC entry 230 (class 1259 OID 16515)
-- Name: reserva_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reserva_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reserva_id_seq OWNER TO postgres;

--
-- TOC entry 3856 (class 0 OID 0)
-- Dependencies: 230
-- Name: reserva_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reserva_id_seq OWNED BY public.reserva.id;


--
-- TOC entry 251 (class 1259 OID 16741)
-- Name: ruta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ruta (
    id bigint NOT NULL,
    nombre character varying(200) NOT NULL,
    origen character varying(100) NOT NULL,
    destino character varying(100) NOT NULL,
    distancia_km double precision,
    duracion_estimada_minutos integer,
    descripcion text,
    aprobada_ant boolean DEFAULT false NOT NULL,
    numero_resolucion_ant character varying(100),
    fecha_aprobacion_ant date,
    vigencia_hasta date,
    observaciones_ant text,
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone
);


ALTER TABLE public.ruta OWNER TO postgres;

--
-- TOC entry 3857 (class 0 OID 0)
-- Dependencies: 251
-- Name: TABLE ruta; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.ruta IS 'Rutas de transporte interprovincial aprobadas y reguladas por la ANT (Agencia Nacional de Tránsito)';


--
-- TOC entry 3858 (class 0 OID 0)
-- Dependencies: 251
-- Name: COLUMN ruta.aprobada_ant; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.ruta.aprobada_ant IS 'Indica si la ruta cuenta con aprobación vigente de la ANT';


--
-- TOC entry 3859 (class 0 OID 0)
-- Dependencies: 251
-- Name: COLUMN ruta.numero_resolucion_ant; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.ruta.numero_resolucion_ant IS 'Número de resolución oficial emitido por la ANT';


--
-- TOC entry 3860 (class 0 OID 0)
-- Dependencies: 251
-- Name: COLUMN ruta.fecha_aprobacion_ant; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.ruta.fecha_aprobacion_ant IS 'Fecha en que la ANT aprobó esta ruta';


--
-- TOC entry 3861 (class 0 OID 0)
-- Dependencies: 251
-- Name: COLUMN ruta.vigencia_hasta; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.ruta.vigencia_hasta IS 'Fecha hasta la cual es válida la aprobación de la ruta';


--
-- TOC entry 3862 (class 0 OID 0)
-- Dependencies: 251
-- Name: COLUMN ruta.observaciones_ant; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.ruta.observaciones_ant IS 'Observaciones adicionales sobre la aprobación, paradas autorizadas, restricciones, etc.';


--
-- TOC entry 250 (class 1259 OID 16740)
-- Name: ruta_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ruta_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ruta_id_seq OWNER TO postgres;

--
-- TOC entry 3863 (class 0 OID 0)
-- Dependencies: 250
-- Name: ruta_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ruta_id_seq OWNED BY public.ruta.id;


--
-- TOC entry 237 (class 1259 OID 16559)
-- Name: user_token; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_token (
    id bigint NOT NULL,
    token character varying(255) NOT NULL,
    user_id bigint NOT NULL,
    expires_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    user_type character varying(20) DEFAULT 'CLIENTE'::character varying
);


ALTER TABLE public.user_token OWNER TO postgres;

--
-- TOC entry 3864 (class 0 OID 0)
-- Dependencies: 237
-- Name: COLUMN user_token.user_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.user_token.user_id IS 'ID de usuario. Puede ser:
- ID positivo de app_user (rol CLIENTE)
- ID positivo de usuario_cooperativa (roles COOPERATIVA)
- -1 para Super Admin (usuario hardcodeado sin tabla)';


--
-- TOC entry 3865 (class 0 OID 0)
-- Dependencies: 237
-- Name: COLUMN user_token.user_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.user_token.user_type IS 'Tipo de usuario: CLIENTE, COOPERATIVA, ADMIN';


--
-- TOC entry 236 (class 1259 OID 16558)
-- Name: user_token_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_token_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.user_token_id_seq OWNER TO postgres;

--
-- TOC entry 3866 (class 0 OID 0)
-- Dependencies: 236
-- Name: user_token_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_token_id_seq OWNED BY public.user_token.id;


--
-- TOC entry 249 (class 1259 OID 16685)
-- Name: usuario_cooperativa; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuario_cooperativa (
    id bigint NOT NULL,
    email character varying(180) NOT NULL,
    password_hash character varying(255) NOT NULL,
    nombres character varying(120) NOT NULL,
    apellidos character varying(120) NOT NULL,
    cedula character varying(20) NOT NULL,
    telefono character varying(20),
    cooperativa_id bigint NOT NULL,
    rol_cooperativa character varying(20) NOT NULL,
    codigo_empleado character varying(20),
    terminal character varying(50),
    licencia_conducir character varying(50),
    fecha_vencimiento_licencia date,
    tipo_licencia character varying(10),
    experiencia_anios integer DEFAULT 0,
    calificacion numeric(3,2) DEFAULT 0.00,
    activo boolean DEFAULT true NOT NULL,
    fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    foto_url character varying(500),
    foto_filename character varying(255),
    CONSTRAINT chk_chofer_campos CHECK ((((rol_cooperativa)::text <> 'CHOFER'::text) OR ((licencia_conducir IS NOT NULL) AND (fecha_vencimiento_licencia IS NOT NULL)))),
    CONSTRAINT chk_oficinista_campos CHECK ((((rol_cooperativa)::text <> 'OFICINISTA'::text) OR (codigo_empleado IS NOT NULL))),
    CONSTRAINT chk_rol_cooperativa CHECK (((rol_cooperativa)::text = ANY ((ARRAY['ADMIN'::character varying, 'OFICINISTA'::character varying, 'CHOFER'::character varying])::text[])))
);


ALTER TABLE public.usuario_cooperativa OWNER TO postgres;

--
-- TOC entry 3867 (class 0 OID 0)
-- Dependencies: 249
-- Name: TABLE usuario_cooperativa; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.usuario_cooperativa IS 'Usuarios del entorno COOPERATIVA (ADMIN, OFICINISTA, CHOFER)';


--
-- TOC entry 3868 (class 0 OID 0)
-- Dependencies: 249
-- Name: COLUMN usuario_cooperativa.rol_cooperativa; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.usuario_cooperativa.rol_cooperativa IS 'Rol dentro de la cooperativa: ADMIN, OFICINISTA, CHOFER';


--
-- TOC entry 3869 (class 0 OID 0)
-- Dependencies: 249
-- Name: COLUMN usuario_cooperativa.codigo_empleado; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.usuario_cooperativa.codigo_empleado IS 'Código único del oficinista dentro de la cooperativa';


--
-- TOC entry 3870 (class 0 OID 0)
-- Dependencies: 249
-- Name: COLUMN usuario_cooperativa.licencia_conducir; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.usuario_cooperativa.licencia_conducir IS 'Número de licencia de conducir del chofer';


--
-- TOC entry 3871 (class 0 OID 0)
-- Dependencies: 249
-- Name: COLUMN usuario_cooperativa.tipo_licencia; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.usuario_cooperativa.tipo_licencia IS 'Tipo de licencia: C (liviana), D (pesada), E (articulado)';


--
-- TOC entry 3872 (class 0 OID 0)
-- Dependencies: 249
-- Name: COLUMN usuario_cooperativa.foto_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.usuario_cooperativa.foto_url IS 'URL pública de la foto de perfil del usuario';


--
-- TOC entry 3873 (class 0 OID 0)
-- Dependencies: 249
-- Name: COLUMN usuario_cooperativa.foto_filename; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.usuario_cooperativa.foto_filename IS 'Nombre del archivo de la foto almacenado en el servidor';


--
-- TOC entry 248 (class 1259 OID 16684)
-- Name: usuario_cooperativa_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuario_cooperativa_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuario_cooperativa_id_seq OWNER TO postgres;

--
-- TOC entry 3874 (class 0 OID 0)
-- Dependencies: 248
-- Name: usuario_cooperativa_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuario_cooperativa_id_seq OWNED BY public.usuario_cooperativa.id;


--
-- TOC entry 229 (class 1259 OID 16490)
-- Name: viaje; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.viaje (
    id bigint NOT NULL,
    hoja_ruta_id bigint,
    frecuencia_id bigint NOT NULL,
    bus_id bigint,
    fecha date NOT NULL,
    hora_salida time without time zone NOT NULL,
    estado character varying(32) DEFAULT 'PROGRAMADO'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    hora_llegada time without time zone,
    chofer_id bigint,
    hora_salida_programada time without time zone NOT NULL,
    hora_salida_real time without time zone,
    hora_llegada_estimada time without time zone,
    hora_llegada_real time without time zone,
    observaciones text,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.viaje OWNER TO postgres;

--
-- TOC entry 3875 (class 0 OID 0)
-- Dependencies: 229
-- Name: TABLE viaje; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.viaje IS 'Viajes programados y realizados con bus, frecuencia y chofer asignados';


--
-- TOC entry 3876 (class 0 OID 0)
-- Dependencies: 229
-- Name: COLUMN viaje.estado; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.viaje.estado IS 'Estado del viaje: PROGRAMADO, EN_TERMINAL, EN_RUTA, COMPLETADO, CANCELADO';


--
-- TOC entry 241 (class 1259 OID 16593)
-- Name: viaje_asiento; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.viaje_asiento (
    id bigint NOT NULL,
    viaje_id bigint NOT NULL,
    numero_asiento character varying(10) NOT NULL,
    tipo_asiento character varying(32) NOT NULL,
    estado character varying(32) DEFAULT 'DISPONIBLE'::character varying NOT NULL,
    reserva_id bigint,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.viaje_asiento OWNER TO postgres;

--
-- TOC entry 240 (class 1259 OID 16592)
-- Name: viaje_asiento_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.viaje_asiento_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.viaje_asiento_id_seq OWNER TO postgres;

--
-- TOC entry 3877 (class 0 OID 0)
-- Dependencies: 240
-- Name: viaje_asiento_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.viaje_asiento_id_seq OWNED BY public.viaje_asiento.id;


--
-- TOC entry 228 (class 1259 OID 16489)
-- Name: viaje_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.viaje_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.viaje_id_seq OWNER TO postgres;

--
-- TOC entry 3878 (class 0 OID 0)
-- Dependencies: 228
-- Name: viaje_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.viaje_id_seq OWNED BY public.viaje.id;


--
-- TOC entry 3392 (class 2604 OID 16463)
-- Name: app_user id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.app_user ALTER COLUMN id SET DEFAULT nextval('public.app_user_id_seq'::regclass);


--
-- TOC entry 3459 (class 2604 OID 16875)
-- Name: asiento_layout id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asiento_layout ALTER COLUMN id SET DEFAULT nextval('public.asiento_layout_id_seq'::regclass);


--
-- TOC entry 3425 (class 2604 OID 16647)
-- Name: asignacion_bus_frecuencia id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asignacion_bus_frecuencia ALTER COLUMN id SET DEFAULT nextval('public.asignacion_bus_frecuencia_id_seq'::regclass);


--
-- TOC entry 3407 (class 2604 OID 16536)
-- Name: boleto id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.boleto ALTER COLUMN id SET DEFAULT nextval('public.boleto_id_seq'::regclass);


--
-- TOC entry 3383 (class 2604 OID 16415)
-- Name: bus id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bus ALTER COLUMN id SET DEFAULT nextval('public.bus_id_seq'::regclass);


--
-- TOC entry 3415 (class 2604 OID 16580)
-- Name: bus_asiento_config id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bus_asiento_config ALTER COLUMN id SET DEFAULT nextval('public.bus_asiento_config_id_seq'::regclass);


--
-- TOC entry 3456 (class 2604 OID 16852)
-- Name: calificaciones_viaje id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calificaciones_viaje ALTER COLUMN id SET DEFAULT nextval('public.calificaciones_viaje_id_seq'::regclass);


--
-- TOC entry 3442 (class 2604 OID 16761)
-- Name: configuracion_global id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.configuracion_global ALTER COLUMN id SET DEFAULT nextval('public.configuracion_global_id_seq'::regclass);


--
-- TOC entry 3379 (class 2604 OID 16401)
-- Name: cooperativa id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cooperativa ALTER COLUMN id SET DEFAULT nextval('public.cooperativa_id_seq'::regclass);


--
-- TOC entry 3429 (class 2604 OID 16672)
-- Name: dia_parada_bus id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dia_parada_bus ALTER COLUMN id SET DEFAULT nextval('public.dia_parada_bus_id_seq'::regclass);


--
-- TOC entry 3410 (class 2604 OID 16553)
-- Name: embarque_scan_log id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.embarque_scan_log ALTER COLUMN id SET DEFAULT nextval('public.embarque_scan_log_id_seq'::regclass);


--
-- TOC entry 3389 (class 2604 OID 16435)
-- Name: frecuencia id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.frecuencia ALTER COLUMN id SET DEFAULT nextval('public.frecuencia_id_seq'::regclass);


--
-- TOC entry 3447 (class 2604 OID 16774)
-- Name: frecuencia_viaje id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.frecuencia_viaje ALTER COLUMN id SET DEFAULT nextval('public.frecuencia_viaje_id_seq'::regclass);


--
-- TOC entry 3396 (class 2604 OID 16477)
-- Name: hoja_ruta id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hoja_ruta ALTER COLUMN id SET DEFAULT nextval('public.hoja_ruta_id_seq'::regclass);


--
-- TOC entry 3391 (class 2604 OID 16450)
-- Name: parada id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada ALTER COLUMN id SET DEFAULT nextval('public.parada_id_seq'::regclass);


--
-- TOC entry 3451 (class 2604 OID 16798)
-- Name: parada_frecuencia id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada_frecuencia ALTER COLUMN id SET DEFAULT nextval('public.parada_frecuencia_id_seq'::regclass);


--
-- TOC entry 3421 (class 2604 OID 16630)
-- Name: parada_intermedia id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada_intermedia ALTER COLUMN id SET DEFAULT nextval('public.parada_intermedia_id_seq'::regclass);


--
-- TOC entry 3403 (class 2604 OID 16519)
-- Name: reserva id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reserva ALTER COLUMN id SET DEFAULT nextval('public.reserva_id_seq'::regclass);


--
-- TOC entry 3438 (class 2604 OID 16744)
-- Name: ruta id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ruta ALTER COLUMN id SET DEFAULT nextval('public.ruta_id_seq'::regclass);


--
-- TOC entry 3412 (class 2604 OID 16562)
-- Name: user_token id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_token ALTER COLUMN id SET DEFAULT nextval('public.user_token_id_seq'::regclass);


--
-- TOC entry 3431 (class 2604 OID 16688)
-- Name: usuario_cooperativa id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_cooperativa ALTER COLUMN id SET DEFAULT nextval('public.usuario_cooperativa_id_seq'::regclass);


--
-- TOC entry 3399 (class 2604 OID 16493)
-- Name: viaje id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje ALTER COLUMN id SET DEFAULT nextval('public.viaje_id_seq'::regclass);


--
-- TOC entry 3417 (class 2604 OID 16596)
-- Name: viaje_asiento id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje_asiento ALTER COLUMN id SET DEFAULT nextval('public.viaje_asiento_id_seq'::regclass);


--
-- TOC entry 3779 (class 0 OID 16460)
-- Dependencies: 225
-- Data for Name: app_user; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.app_user (id, email, password_hash, nombres, apellidos, rol, activo, created_at) FROM stdin;
1	admin@example.com	\N	Admin	Demo	ADMIN	t	2025-11-28 07:22:59.366157
2	cliente@example.com	\N	Cliente	Demo	CLIENTE	t	2025-11-28 07:22:59.366157
7	js1@gmail.com	$2a$10$y/cFwTTWcoJOkOHt1DIr9u5ns2gchqstMBpGQpHT2ryHS9fGeX.DO	Jefferson	Mini	CLIENTE	t	2025-11-28 08:47:16.504584
\.


--
-- TOC entry 3815 (class 0 OID 16872)
-- Dependencies: 261
-- Data for Name: asiento_layout; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asiento_layout (id, bus_id, numero_asiento, fila, columna, tipo_asiento, habilitado, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 3799 (class 0 OID 16644)
-- Dependencies: 245
-- Data for Name: asignacion_bus_frecuencia; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asignacion_bus_frecuencia (id, bus_id, frecuencia_id, fecha_inicio, fecha_fin, estado, observaciones, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 3787 (class 0 OID 16533)
-- Dependencies: 233
-- Data for Name: boleto; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.boleto (id, codigo, reserva_id, estado, qr_data, created_at) FROM stdin;
\.


--
-- TOC entry 3773 (class 0 OID 16412)
-- Dependencies: 219
-- Data for Name: bus; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bus (id, cooperativa_id, numero_interno, placa, chasis_marca, carroceria_marca, foto_url, activo, created_at, updated_at, capacidad_asientos, estado, foto_filename) FROM stdin;
1	1	101	ABC-1234	Volvo	Marcopolo	\N	t	2025-11-28 07:22:59.948657	2025-11-28 07:22:59.948657	40	DISPONIBLE	\N
2	2	102	DEF-5678	Mercedes-Benz	Irizar	\N	t	2025-11-28 07:22:59.948657	2025-11-28 07:22:59.948657	40	DISPONIBLE	\N
\.


--
-- TOC entry 3793 (class 0 OID 16577)
-- Dependencies: 239
-- Data for Name: bus_asiento_config; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bus_asiento_config (id, bus_id, tipo_asiento, cantidad, precio_base, created_at) FROM stdin;
1	1	Normal	32	15.00	2025-11-28 07:22:59.948657
2	1	VIP	8	25.00	2025-11-28 07:22:59.948657
3	2	Semi-cama	28	22.00	2025-11-28 07:22:59.948657
4	2	Cama	12	35.00	2025-11-28 07:22:59.948657
\.


--
-- TOC entry 3813 (class 0 OID 16849)
-- Dependencies: 259
-- Data for Name: calificaciones_viaje; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.calificaciones_viaje (id, viaje_id, cliente_email, puntuacion, comentario, fecha_calificacion, activa) FROM stdin;
\.


--
-- TOC entry 3807 (class 0 OID 16758)
-- Dependencies: 253
-- Data for Name: configuracion_global; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.configuracion_global (id, nombre_aplicacion, logo_url, logo_small_url, favicon_url, color_primario, color_secundario, color_acento, facebook_url, twitter_url, instagram_url, youtube_url, linkedin_url, email_soporte, telefono_soporte, whatsapp_soporte, direccion_fisica, horario_atencion, sitio_web, terminos_condiciones_url, politica_privacidad_url, descripcion, updated_at, updated_by) FROM stdin;
1	AndinoBus	\N	\N	\N	#1E40AF	#3B82F6	#10B981	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	Sistema de gestión y venta de boletos para cooperativas de transporte interprovincial	\N	\N
\.


--
-- TOC entry 3771 (class 0 OID 16398)
-- Dependencies: 217
-- Data for Name: cooperativa; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cooperativa (id, nombre, ruc, logo_url, activo, created_at, updated_at) FROM stdin;
1	Cooperativa Loja	1790123456001	\N	t	2025-11-28 07:22:59.948657	2025-11-28 07:22:59.948657
2	Cooperativa Panamericana	1790234567001	\N	t	2025-11-28 07:22:59.948657	2025-11-28 07:22:59.948657
3	Cooperativa Viajeros	1790345678001	\N	t	2025-11-28 07:22:59.948657	2025-11-28 07:22:59.948657
\.


--
-- TOC entry 3801 (class 0 OID 16669)
-- Dependencies: 247
-- Data for Name: dia_parada_bus; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dia_parada_bus (id, bus_id, fecha, motivo, observaciones, created_at) FROM stdin;
\.


--
-- TOC entry 3789 (class 0 OID 16550)
-- Dependencies: 235
-- Data for Name: embarque_scan_log; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.embarque_scan_log (id, codigo, resultado, message, scanned_at) FROM stdin;
\.


--
-- TOC entry 3769 (class 0 OID 16388)
-- Dependencies: 215
-- Data for Name: flyway_schema_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.flyway_schema_history (installed_rank, version, description, type, script, checksum, installed_by, installed_on, execution_time, success) FROM stdin;
1	1	init catalogos	SQL	V1__init_catalogos.sql	-962335344	postgres	2025-11-28 07:22:58.971462	171	t
2	2	usuarios ventas operacion embarque	SQL	V2__usuarios_ventas_operacion_embarque.sql	-1687657983	postgres	2025-11-28 07:22:59.325632	356	t
3	3	user tokens	SQL	V3__user_tokens.sql	-973834769	postgres	2025-11-28 07:22:59.775584	106	t
4	4	asientos configuration	SQL	V4__asientos_configuration.sql	33518169	postgres	2025-11-28 07:22:59.932098	98	t
5	5	change numero asiento to varchar	SQL	V5__change_numero_asiento_to_varchar.sql	-1107952770	postgres	2025-11-28 07:23:00.076144	82	t
6	5.1	add hora llegada to viaje	SQL	V5_1__add_hora_llegada_to_viaje.sql	-2126473974	postgres	2025-11-28 07:23:00.208585	20	t
7	6	insert viajes and asientos	SQL	V6__insert_viajes_and_asientos.sql	-1674727427	postgres	2025-11-28 07:23:00.29461	79	t
8	7	gestion cooperativa	SQL	V7__gestion_cooperativa.sql	-1922194703	postgres	2025-11-28 07:23:00.462078	409	t
9	8	reestructuracion roles usuario cooperativa	SQL	V8__reestructuracion_roles_usuario_cooperativa.sql	-829556735	postgres	2025-11-28 07:23:00.987198	280	t
10	9	viaje add updated at and fix hora salida programada	SQL	V9__viaje_add_updated_at_and_fix_hora_salida_programada.sql	-50335563	postgres	2025-11-28 07:23:01.31288	38	t
11	10	remove user token fk constraint	SQL	V10__remove_user_token_fk_constraint.sql	-132011033	postgres	2025-11-28 07:23:01.388369	17	t
12	11	fix usuario cooperativa passwords	SQL	V11__fix_usuario_cooperativa_passwords.sql	-524190690	postgres	2025-11-28 07:23:01.435456	14	t
13	12	add user type to user token	SQL	V12__add_user_type_to_user_token.sql	-1689068218	postgres	2025-11-28 07:23:01.47707	20	t
14	13	create rutas and configuracion global	SQL	V13__create_rutas_and_configuracion_global.sql	-417977706	postgres	2025-11-28 07:23:01.526232	77	t
15	14	create frecuencias and paradas	SQL	V14__create_frecuencias_and_paradas.sql	-1343423771	postgres	2025-11-28 07:23:01.637015	118	t
16	15	ruta fix distancia km type	SQL	V15__ruta_fix_distancia_km_type.sql	975874353	postgres	2025-11-28 07:23:01.788989	74	t
17	16	create frecuencia viaje and parada frecuencia	SQL	V16__create_frecuencia_viaje_and_parada_frecuencia.sql	-1353501566	postgres	2025-11-28 07:23:01.893869	67	t
18	17	frecuencia viaje fix precio base type	SQL	V17__frecuencia_viaje_fix_precio_base_type.sql	635136849	postgres	2025-11-28 07:23:02.090547	59	t
19	18	parada frecuencia fix precio desde origen type	SQL	V18__parada_frecuencia_fix_precio_desde_origen_type.sql	-1755472055	postgres	2025-11-28 07:23:02.200878	75	t
20	19	create calificaciones viaje	SQL	V19__create_calificaciones_viaje.sql	786992207	postgres	2025-11-28 07:23:02.322559	108	t
21	20	create asiento layout	SQL	V20__create_asiento_layout.sql	774616067	postgres	2025-11-28 07:23:02.475974	113	t
22	21	add foto to usuario cooperativa	SQL	V21__add_foto_to_usuario_cooperativa.sql	1391905020	postgres	2025-11-28 07:23:02.638306	33	t
23	22	add foto filename to bus	SQL	V22__add_foto_filename_to_bus.sql	-2123780531	postgres	2025-11-28 07:23:02.71838	19	t
\.


--
-- TOC entry 3775 (class 0 OID 16432)
-- Dependencies: 221
-- Data for Name: frecuencia; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.frecuencia (id, cooperativa_id, origen, destino, hora_salida, duracion_estimada_min, dias_operacion, activa) FROM stdin;
1	1	Quito	Guayaquil	08:00:00	480	LUN,MAR,MIE,JUE,VIE,SAB,DOM	t
2	2	Quito	Cuenca	14:00:00	540	LUN,MAR,MIE,JUE,VIE,SAB,DOM	t
3	1	Guayaquil	Loja	18:00:00	420	LUN,MAR,MIE,JUE,VIE,SAB,DOM	t
4	3	Cuenca	Quito	06:30:00	540	LUN,MAR,MIE,JUE,VIE,SAB,DOM	t
\.


--
-- TOC entry 3809 (class 0 OID 16771)
-- Dependencies: 255
-- Data for Name: frecuencia_viaje; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.frecuencia_viaje (id, bus_id, ruta_id, hora_salida, hora_llegada_estimada, dias_operacion, precio_base, asientos_disponibles, observaciones, activo, created_at, updated_at) FROM stdin;
1	1	1	06:00:00	14:00:00	LUNES,MARTES,MIERCOLES,JUEVES,VIERNES,SABADO,DOMINGO	15	40	Servicio diario con aire acondicionado	t	2025-11-28 07:23:01.651107	\N
\.


--
-- TOC entry 3781 (class 0 OID 16474)
-- Dependencies: 227
-- Data for Name: hoja_ruta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hoja_ruta (id, fecha, cooperativa_id, estado, created_at) FROM stdin;
\.


--
-- TOC entry 3777 (class 0 OID 16447)
-- Dependencies: 223
-- Data for Name: parada; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.parada (id, frecuencia_id, ciudad, orden, hora_estimada) FROM stdin;
\.


--
-- TOC entry 3811 (class 0 OID 16795)
-- Dependencies: 257
-- Data for Name: parada_frecuencia; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.parada_frecuencia (id, frecuencia_viaje_id, orden, nombre_parada, direccion, tiempo_llegada, tiempo_espera_minutos, precio_desde_origen, observaciones, permite_abordaje, permite_descenso, created_at, updated_at) FROM stdin;
1	1	1	Terminal Inicio	Dirección inicio	06:00:00	10	0	\N	t	f	2025-11-28 07:23:01.651107	\N
2	1	2	Parada 1	Sector 1	07:00:00	5	3	\N	t	t	2025-11-28 07:23:01.651107	\N
3	1	3	Parada 2	Sector 2	08:00:00	10	5.5	\N	t	t	2025-11-28 07:23:01.651107	\N
4	1	4	Parada Final	Terminal final	14:00:00	0	15	\N	t	t	2025-11-28 07:23:01.651107	\N
\.


--
-- TOC entry 3797 (class 0 OID 16627)
-- Dependencies: 243
-- Data for Name: parada_intermedia; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.parada_intermedia (id, frecuencia_id, ciudad, orden_parada, minutos_desde_origen, precio_adicional, activo, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 3785 (class 0 OID 16516)
-- Dependencies: 231
-- Data for Name: reserva; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reserva (id, viaje_id, cliente_email, asientos, estado, monto, expires_at, created_at, oficinista_id, venta_presencial) FROM stdin;
\.


--
-- TOC entry 3805 (class 0 OID 16741)
-- Dependencies: 251
-- Data for Name: ruta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ruta (id, nombre, origen, destino, distancia_km, duracion_estimada_minutos, descripcion, aprobada_ant, numero_resolucion_ant, fecha_aprobacion_ant, vigencia_hasta, observaciones_ant, activo, created_at, updated_at) FROM stdin;
1	Quito - Guayaquil Vía Alóag	Quito	Guayaquil	420.5	480	Ruta interprovincial principal que conecta Quito con Guayaquil a través de la vía Alóag	t	ANT-2023-001-RES	2023-01-15	2025-01-15	Ruta aprobada con paradas autorizadas en: Machachi, Latacunga, Ambato, Riobamba, Guaranda, Babahoyo	t	2025-11-28 07:23:01.542909	\N
2	Quito - Cuenca Vía Panamericana	Quito	Cuenca	440.8	540	Ruta interprovincial que une la capital con Cuenca por la Panamericana Sur	t	ANT-2023-002-RES	2023-02-10	2025-02-10	Ruta aprobada con paradas autorizadas en: Machachi, Latacunga, Ambato, Riobamba, Alausí, Cañar, Azogues	t	2025-11-28 07:23:01.542909	\N
3	Guayaquil - Machala	Guayaquil	Machala	195.3	240	Ruta costera que conecta las principales ciudades del sur del país	t	ANT-2023-003-RES	2023-03-05	2025-03-05	Ruta aprobada con paradas autorizadas en: Naranjal, La Troncal, El Guabo	t	2025-11-28 07:23:01.542909	\N
4	Quito - Esmeraldas	Quito	Esmeraldas	318.7	360	Ruta que conecta la capital con la provincia de Esmeraldas	t	ANT-2023-004-RES	2023-04-12	2025-04-12	Ruta aprobada con paradas autorizadas en: Calacalí, Nanegalito, San Miguel de los Bancos, Pedro Vicente Maldonado, La Independencia	t	2025-11-28 07:23:01.542909	\N
5	Quito - Guayaquil Express	Quito	Guayaquil	420	480	Ruta directa Quito → Guayaquil	t	RES-2025-001	2025-11-28	2026-11-28	Aprobada automáticamente para pruebas	t	2025-11-28 10:07:26.750727	\N
6	Quito - Cuenca Andina	Quito	Cuenca	450	520	Ruta serrana con paradas autorizadas	t	RES-2025-002	2025-11-28	2026-11-28	Ruta operativa 2025	t	2025-11-28 10:07:26.750727	\N
7	Guayaquil - Loja Sur	Guayaquil	Loja	490	560	Ruta sur vía El Oro	t	RES-2025-003	2025-11-28	2026-11-28	Vigente para operaciones de prueba	t	2025-11-28 10:07:26.750727	\N
8	Ambato - Riobamba Corto Recorrido	Ambato	Riobamba	80	90	Ruta corta interprovincial	t	RES-2025-004	2025-11-28	2026-11-28	Ruta con alta demanda	t	2025-11-28 10:07:26.750727	\N
9	Ambato - Quito Sierra	Ambato	Quito	150	180	Ruta Ambato → Quito vía Panamericana	t	RES-2025-005	2025-11-28	2026-11-28	Aprobada para servicio continuo	t	2025-11-28 10:07:26.750727	\N
\.


--
-- TOC entry 3791 (class 0 OID 16559)
-- Dependencies: 237
-- Data for Name: user_token; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_token (id, token, user_id, expires_at, created_at, user_type) FROM stdin;
1	token-d51f29e7-d2c9-48a3-bde5-69597c3054bd	3	2025-12-28 07:24:54.908648	2025-11-28 07:24:54.908648	CLIENTE
2	token-ed58c41e-16c7-45d0-aced-e20f119f78e8	4	2025-12-28 07:40:47.372722	2025-11-28 07:40:47.372722	CLIENTE
3	token-8b5168b8-79a2-4015-8f78-d9ff0e79c15e	5	2025-12-28 07:42:26.713502	2025-11-28 07:42:26.713502	CLIENTE
4	token-0c8d3701-5227-4388-a4b6-ecfd605da468	6	2025-12-28 08:41:10.210365	2025-11-28 08:41:10.210365	CLIENTE
5	token-d08160e8-2936-40f8-b566-d451a14952ab	7	2025-12-28 08:47:16.513688	2025-11-28 08:47:16.513688	CLIENTE
6	token-ddd371b8-3c0e-45cd-bbaf-20087cb24491	7	2025-12-28 08:47:27.342156	2025-11-28 08:47:27.342156	CLIENTE
7	token-c04dc947-0c83-4694-8f29-fa984c5f4707	7	2025-12-28 08:49:32.800216	2025-11-28 08:49:32.800216	CLIENTE
8	token-68e17264-6f34-4092-854a-50e53423a0dd	7	2025-12-28 08:49:57.744767	2025-11-28 08:49:57.744767	CLIENTE
9	token-1f0f0910-d5d6-481c-99a2-697e22c82c47	7	2025-12-28 08:55:08.906725	2025-11-28 08:55:08.906725	CLIENTE
10	token-39234431-fc5b-4d88-8fb8-2c2ebfdb6bbb	7	2025-12-28 08:55:22.671288	2025-11-28 08:55:22.671288	CLIENTE
11	token-278a3ec2-73dd-4e96-9705-cd8d12de459c	7	2025-12-28 08:55:41.076971	2025-11-28 08:55:41.076971	CLIENTE
12	token-fd75e756-463f-4ed2-bf21-46578736dfc0	7	2025-12-28 08:56:06.980071	2025-11-28 08:56:06.980071	CLIENTE
13	token-beed210c-e156-4258-a077-3b33e1df87cb	7	2025-12-28 08:58:59.21773	2025-11-28 08:58:59.21773	CLIENTE
14	token-7ee41d36-40a7-4a7c-853f-e510901ff3ce	7	2025-12-28 09:02:31.817454	2025-11-28 09:02:31.817454	CLIENTE
15	token-e4f7b9cd-2689-456f-98fa-a5ec89e414ca	7	2025-12-28 09:03:19.815804	2025-11-28 09:03:19.815804	CLIENTE
16	token-657666f6-90a3-4e85-b42d-aea4d689ffe7	7	2025-12-28 09:05:59.784819	2025-11-28 09:05:59.784819	CLIENTE
17	token-b1deafed-8910-4592-b72f-a2dccdd058c1	7	2025-12-28 09:06:52.861	2025-11-28 09:06:52.861	CLIENTE
18	token-f1aea58e-69d6-4bdb-8da2-b3efe45bb186	7	2025-12-28 09:10:31.537906	2025-11-28 09:10:31.537906	CLIENTE
19	token-3f581f3b-1ba6-4cd2-991b-24dab55b5664	7	2025-12-28 09:11:03.507288	2025-11-28 09:11:03.507288	CLIENTE
20	token-076865a0-7fb5-427b-a20c-df9545e752b6	7	2025-12-28 09:19:16.797145	2025-11-28 09:19:16.797145	CLIENTE
21	token-a42e2f4e-38dd-48a5-8c20-16c983cd54cb	7	2025-12-28 09:55:39.309465	2025-11-28 09:55:39.309465	CLIENTE
\.


--
-- TOC entry 3803 (class 0 OID 16685)
-- Dependencies: 249
-- Data for Name: usuario_cooperativa; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuario_cooperativa (id, email, password_hash, nombres, apellidos, cedula, telefono, cooperativa_id, rol_cooperativa, codigo_empleado, terminal, licencia_conducir, fecha_vencimiento_licencia, tipo_licencia, experiencia_anios, calificacion, activo, fecha_registro, created_at, updated_at, foto_url, foto_filename) FROM stdin;
1	admin@andinobus.com	$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdx/H5D0i	Administrador	Cooperativa 1	1234567890	0999999999	1	ADMIN	\N	\N	\N	\N	\N	0	0.00	t	2025-11-28 07:23:01.012227	2025-11-28 07:23:01.012227	2025-11-28 07:23:01.012227	\N	\N
2	oficinista@andinobus.com	$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdx/H5D0i	Juan	Pérez	0987654321	0988888888	1	OFICINISTA	OF-001	Terminal Quitumbe	\N	\N	\N	0	0.00	t	2025-11-28 07:23:01.012227	2025-11-28 07:23:01.012227	2025-11-28 07:23:01.012227	\N	\N
3	chofer@andinobus.com	$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdx/H5D0i	Carlos	Ramírez	1122334455	0977777777	1	CHOFER	\N	\N	EC-LC-123456	2027-12-31	D	5	4.75	t	2025-11-28 07:23:01.012227	2025-11-28 07:23:01.012227	2025-11-28 07:23:01.012227	\N	\N
\.


--
-- TOC entry 3783 (class 0 OID 16490)
-- Dependencies: 229
-- Data for Name: viaje; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.viaje (id, hoja_ruta_id, frecuencia_id, bus_id, fecha, hora_salida, estado, created_at, hora_llegada, chofer_id, hora_salida_programada, hora_salida_real, hora_llegada_estimada, hora_llegada_real, observaciones, updated_at) FROM stdin;
1	\N	1	1	2025-11-28	08:00:00	PROGRAMADO	2025-11-28 07:23:00.319412	12:00:00	\N	08:00:00	\N	\N	\N	\N	2025-11-28 07:23:01.331317
2	\N	2	2	2025-11-28	09:00:00	PROGRAMADO	2025-11-28 07:23:00.319412	13:00:00	\N	09:00:00	\N	\N	\N	\N	2025-11-28 07:23:01.331317
3	\N	3	1	2025-11-29	07:00:00	PROGRAMADO	2025-11-28 07:23:00.319412	14:00:00	\N	07:00:00	\N	\N	\N	\N	2025-11-28 07:23:01.331317
\.


--
-- TOC entry 3795 (class 0 OID 16593)
-- Dependencies: 241
-- Data for Name: viaje_asiento; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.viaje_asiento (id, viaje_id, numero_asiento, tipo_asiento, estado, reserva_id, created_at, updated_at) FROM stdin;
1	1	1A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
2	1	1B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
3	1	1C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
4	1	1D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
5	1	2A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
6	1	2B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
7	1	2C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
8	1	2D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
9	1	3A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
10	1	3B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
11	1	3C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
12	1	3D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
13	1	4A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
14	1	4B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
15	1	4C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
16	1	4D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
17	1	5A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
18	1	5B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
19	1	5C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
20	1	5D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
21	1	6A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
22	1	6B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
23	1	6C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
24	1	6D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
25	1	7A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
26	1	7B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
27	1	7C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
28	1	7D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
29	1	8A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
30	1	8B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
31	1	8C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
32	1	8D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
33	1	9A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
34	1	9B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
35	1	9C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
36	1	9D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
37	1	10A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
38	1	10B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
39	1	10C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
40	1	10D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
41	2	1A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
42	2	1B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
43	2	1C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
44	2	1D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
45	2	2A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
46	2	2B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
47	2	2C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
48	2	2D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
49	2	3A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
50	2	3B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
51	2	3C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
52	2	3D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
53	2	4A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
54	2	4B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
55	2	4C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
56	2	4D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
57	2	5A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
58	2	5B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
59	2	5C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
60	2	5D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
61	2	6A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
62	2	6B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
63	2	6C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
64	2	6D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
65	2	7A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
66	2	7B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
67	2	7C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
68	2	7D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
69	2	8A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
70	2	8B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
71	2	8C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
72	2	8D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
73	2	9A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
74	2	9B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
75	2	9C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
76	2	9D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
77	2	10A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
78	2	10B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
79	2	10C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
80	2	10D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
81	3	1A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
82	3	1B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
83	3	1C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
84	3	1D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
85	3	2A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
86	3	2B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
87	3	2C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
88	3	2D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
89	3	3A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
90	3	3B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
91	3	3C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
92	3	3D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
93	3	4A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
94	3	4B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
95	3	4C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
96	3	4D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
97	3	5A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
98	3	5B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
99	3	5C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
100	3	5D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
101	3	6A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
102	3	6B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
103	3	6C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
104	3	6D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
105	3	7A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
106	3	7B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
107	3	7C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
108	3	7D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
109	3	8A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
110	3	8B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
111	3	8C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
112	3	8D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
113	3	9A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
114	3	9B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
115	3	9C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
116	3	9D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
117	3	10A	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
118	3	10B	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
119	3	10C	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
120	3	10D	NORMAL	DISPONIBLE	\N	2025-11-28 07:23:00.319412	2025-11-28 07:23:00.319412
\.


--
-- TOC entry 3879 (class 0 OID 0)
-- Dependencies: 224
-- Name: app_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.app_user_id_seq', 7, true);


--
-- TOC entry 3880 (class 0 OID 0)
-- Dependencies: 260
-- Name: asiento_layout_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.asiento_layout_id_seq', 1, false);


--
-- TOC entry 3881 (class 0 OID 0)
-- Dependencies: 244
-- Name: asignacion_bus_frecuencia_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.asignacion_bus_frecuencia_id_seq', 1, false);


--
-- TOC entry 3882 (class 0 OID 0)
-- Dependencies: 232
-- Name: boleto_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.boleto_id_seq', 1, false);


--
-- TOC entry 3883 (class 0 OID 0)
-- Dependencies: 238
-- Name: bus_asiento_config_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bus_asiento_config_id_seq', 4, true);


--
-- TOC entry 3884 (class 0 OID 0)
-- Dependencies: 218
-- Name: bus_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bus_id_seq', 2, true);


--
-- TOC entry 3885 (class 0 OID 0)
-- Dependencies: 258
-- Name: calificaciones_viaje_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.calificaciones_viaje_id_seq', 1, false);


--
-- TOC entry 3886 (class 0 OID 0)
-- Dependencies: 252
-- Name: configuracion_global_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.configuracion_global_id_seq', 1, true);


--
-- TOC entry 3887 (class 0 OID 0)
-- Dependencies: 216
-- Name: cooperativa_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cooperativa_id_seq', 3, true);


--
-- TOC entry 3888 (class 0 OID 0)
-- Dependencies: 246
-- Name: dia_parada_bus_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.dia_parada_bus_id_seq', 1, false);


--
-- TOC entry 3889 (class 0 OID 0)
-- Dependencies: 234
-- Name: embarque_scan_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.embarque_scan_log_id_seq', 1, false);


--
-- TOC entry 3890 (class 0 OID 0)
-- Dependencies: 220
-- Name: frecuencia_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.frecuencia_id_seq', 4, true);


--
-- TOC entry 3891 (class 0 OID 0)
-- Dependencies: 254
-- Name: frecuencia_viaje_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.frecuencia_viaje_id_seq', 1, true);


--
-- TOC entry 3892 (class 0 OID 0)
-- Dependencies: 226
-- Name: hoja_ruta_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.hoja_ruta_id_seq', 1, false);


--
-- TOC entry 3893 (class 0 OID 0)
-- Dependencies: 256
-- Name: parada_frecuencia_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.parada_frecuencia_id_seq', 4, true);


--
-- TOC entry 3894 (class 0 OID 0)
-- Dependencies: 222
-- Name: parada_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.parada_id_seq', 1, false);


--
-- TOC entry 3895 (class 0 OID 0)
-- Dependencies: 242
-- Name: parada_intermedia_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.parada_intermedia_id_seq', 1, false);


--
-- TOC entry 3896 (class 0 OID 0)
-- Dependencies: 230
-- Name: reserva_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reserva_id_seq', 1, false);


--
-- TOC entry 3897 (class 0 OID 0)
-- Dependencies: 250
-- Name: ruta_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ruta_id_seq', 9, true);


--
-- TOC entry 3898 (class 0 OID 0)
-- Dependencies: 236
-- Name: user_token_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_token_id_seq', 21, true);


--
-- TOC entry 3899 (class 0 OID 0)
-- Dependencies: 248
-- Name: usuario_cooperativa_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuario_cooperativa_id_seq', 3, true);


--
-- TOC entry 3900 (class 0 OID 0)
-- Dependencies: 240
-- Name: viaje_asiento_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.viaje_asiento_id_seq', 120, true);


--
-- TOC entry 3901 (class 0 OID 0)
-- Dependencies: 228
-- Name: viaje_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.viaje_id_seq', 3, true);


--
-- TOC entry 3493 (class 2606 OID 16472)
-- Name: app_user app_user_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.app_user
    ADD CONSTRAINT app_user_email_key UNIQUE (email);


--
-- TOC entry 3495 (class 2606 OID 16470)
-- Name: app_user app_user_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.app_user
    ADD CONSTRAINT app_user_pkey PRIMARY KEY (id);


--
-- TOC entry 3594 (class 2606 OID 16884)
-- Name: asiento_layout asiento_layout_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asiento_layout
    ADD CONSTRAINT asiento_layout_pkey PRIMARY KEY (id);


--
-- TOC entry 3544 (class 2606 OID 16654)
-- Name: asignacion_bus_frecuencia asignacion_bus_frecuencia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asignacion_bus_frecuencia
    ADD CONSTRAINT asignacion_bus_frecuencia_pkey PRIMARY KEY (id);


--
-- TOC entry 3514 (class 2606 OID 16542)
-- Name: boleto boleto_codigo_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.boleto
    ADD CONSTRAINT boleto_codigo_key UNIQUE (codigo);


--
-- TOC entry 3516 (class 2606 OID 16540)
-- Name: boleto boleto_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.boleto
    ADD CONSTRAINT boleto_pkey PRIMARY KEY (id);


--
-- TOC entry 3531 (class 2606 OID 16584)
-- Name: bus_asiento_config bus_asiento_config_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bus_asiento_config
    ADD CONSTRAINT bus_asiento_config_pkey PRIMARY KEY (id);


--
-- TOC entry 3481 (class 2606 OID 16422)
-- Name: bus bus_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bus
    ADD CONSTRAINT bus_pkey PRIMARY KEY (id);


--
-- TOC entry 3586 (class 2606 OID 16859)
-- Name: calificaciones_viaje calificaciones_viaje_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calificaciones_viaje
    ADD CONSTRAINT calificaciones_viaje_pkey PRIMARY KEY (id);


--
-- TOC entry 3571 (class 2606 OID 16769)
-- Name: configuracion_global configuracion_global_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.configuracion_global
    ADD CONSTRAINT configuracion_global_pkey PRIMARY KEY (id);


--
-- TOC entry 3477 (class 2606 OID 16408)
-- Name: cooperativa cooperativa_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cooperativa
    ADD CONSTRAINT cooperativa_pkey PRIMARY KEY (id);


--
-- TOC entry 3549 (class 2606 OID 16677)
-- Name: dia_parada_bus dia_parada_bus_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dia_parada_bus
    ADD CONSTRAINT dia_parada_bus_pkey PRIMARY KEY (id);


--
-- TOC entry 3519 (class 2606 OID 16556)
-- Name: embarque_scan_log embarque_scan_log_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.embarque_scan_log
    ADD CONSTRAINT embarque_scan_log_pkey PRIMARY KEY (id);


--
-- TOC entry 3474 (class 2606 OID 16395)
-- Name: flyway_schema_history flyway_schema_history_pk; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.flyway_schema_history
    ADD CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank);


--
-- TOC entry 3486 (class 2606 OID 16438)
-- Name: frecuencia frecuencia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.frecuencia
    ADD CONSTRAINT frecuencia_pkey PRIMARY KEY (id);


--
-- TOC entry 3573 (class 2606 OID 16781)
-- Name: frecuencia_viaje frecuencia_viaje_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.frecuencia_viaje
    ADD CONSTRAINT frecuencia_viaje_pkey PRIMARY KEY (id);


--
-- TOC entry 3497 (class 2606 OID 16481)
-- Name: hoja_ruta hoja_ruta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hoja_ruta
    ADD CONSTRAINT hoja_ruta_pkey PRIMARY KEY (id);


--
-- TOC entry 3582 (class 2606 OID 16806)
-- Name: parada_frecuencia parada_frecuencia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada_frecuencia
    ADD CONSTRAINT parada_frecuencia_pkey PRIMARY KEY (id);


--
-- TOC entry 3542 (class 2606 OID 16635)
-- Name: parada_intermedia parada_intermedia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada_intermedia
    ADD CONSTRAINT parada_intermedia_pkey PRIMARY KEY (id);


--
-- TOC entry 3491 (class 2606 OID 16452)
-- Name: parada parada_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada
    ADD CONSTRAINT parada_pkey PRIMARY KEY (id);


--
-- TOC entry 3512 (class 2606 OID 16524)
-- Name: reserva reserva_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reserva
    ADD CONSTRAINT reserva_pkey PRIMARY KEY (id);


--
-- TOC entry 3567 (class 2606 OID 16751)
-- Name: ruta ruta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ruta
    ADD CONSTRAINT ruta_pkey PRIMARY KEY (id);


--
-- TOC entry 3556 (class 2606 OID 16707)
-- Name: usuario_cooperativa uk_cooperativa_codigo_empleado; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_cooperativa
    ADD CONSTRAINT uk_cooperativa_codigo_empleado UNIQUE (cooperativa_id, codigo_empleado);


--
-- TOC entry 3579 (class 2606 OID 16793)
-- Name: frecuencia_viaje uk_frecuencia_bus_ruta_hora; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.frecuencia_viaje
    ADD CONSTRAINT uk_frecuencia_bus_ruta_hora UNIQUE (bus_id, ruta_id, hora_salida);


--
-- TOC entry 3584 (class 2606 OID 16813)
-- Name: parada_frecuencia uk_parada_frecuencia_orden; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada_frecuencia
    ADD CONSTRAINT uk_parada_frecuencia_orden UNIQUE (frecuencia_viaje_id, orden);


--
-- TOC entry 3592 (class 2606 OID 16861)
-- Name: calificaciones_viaje unique_calificacion_por_cliente; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calificaciones_viaje
    ADD CONSTRAINT unique_calificacion_por_cliente UNIQUE (viaje_id, cliente_email);


--
-- TOC entry 3599 (class 2606 OID 16888)
-- Name: asiento_layout uq_bus_fila_columna; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asiento_layout
    ADD CONSTRAINT uq_bus_fila_columna UNIQUE (bus_id, fila, columna);


--
-- TOC entry 3601 (class 2606 OID 16886)
-- Name: asiento_layout uq_bus_numero_asiento; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asiento_layout
    ADD CONSTRAINT uq_bus_numero_asiento UNIQUE (bus_id, numero_asiento);


--
-- TOC entry 3569 (class 2606 OID 16753)
-- Name: ruta uq_ruta_nombre; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ruta
    ADD CONSTRAINT uq_ruta_nombre UNIQUE (nombre);


--
-- TOC entry 3527 (class 2606 OID 16565)
-- Name: user_token user_token_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_token
    ADD CONSTRAINT user_token_pkey PRIMARY KEY (id);


--
-- TOC entry 3529 (class 2606 OID 16567)
-- Name: user_token user_token_token_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_token
    ADD CONSTRAINT user_token_token_key UNIQUE (token);


--
-- TOC entry 3558 (class 2606 OID 16705)
-- Name: usuario_cooperativa usuario_cooperativa_cedula_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_cooperativa
    ADD CONSTRAINT usuario_cooperativa_cedula_key UNIQUE (cedula);


--
-- TOC entry 3560 (class 2606 OID 16703)
-- Name: usuario_cooperativa usuario_cooperativa_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_cooperativa
    ADD CONSTRAINT usuario_cooperativa_email_key UNIQUE (email);


--
-- TOC entry 3562 (class 2606 OID 16701)
-- Name: usuario_cooperativa usuario_cooperativa_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_cooperativa
    ADD CONSTRAINT usuario_cooperativa_pkey PRIMARY KEY (id);


--
-- TOC entry 3538 (class 2606 OID 16601)
-- Name: viaje_asiento viaje_asiento_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje_asiento
    ADD CONSTRAINT viaje_asiento_pkey PRIMARY KEY (id);


--
-- TOC entry 3507 (class 2606 OID 16497)
-- Name: viaje viaje_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje
    ADD CONSTRAINT viaje_pkey PRIMARY KEY (id);


--
-- TOC entry 3475 (class 1259 OID 16396)
-- Name: flyway_schema_history_s_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX flyway_schema_history_s_idx ON public.flyway_schema_history USING btree (success);


--
-- TOC entry 3545 (class 1259 OID 16665)
-- Name: idx_asignacion_bus; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_asignacion_bus ON public.asignacion_bus_frecuencia USING btree (bus_id);


--
-- TOC entry 3546 (class 1259 OID 16667)
-- Name: idx_asignacion_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_asignacion_estado ON public.asignacion_bus_frecuencia USING btree (estado);


--
-- TOC entry 3547 (class 1259 OID 16666)
-- Name: idx_asignacion_frecuencia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_asignacion_frecuencia ON public.asignacion_bus_frecuencia USING btree (frecuencia_id);


--
-- TOC entry 3587 (class 1259 OID 16870)
-- Name: idx_calificaciones_activa; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_calificaciones_activa ON public.calificaciones_viaje USING btree (activa);


--
-- TOC entry 3588 (class 1259 OID 16868)
-- Name: idx_calificaciones_cliente_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_calificaciones_cliente_email ON public.calificaciones_viaje USING btree (cliente_email);


--
-- TOC entry 3589 (class 1259 OID 16869)
-- Name: idx_calificaciones_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_calificaciones_fecha ON public.calificaciones_viaje USING btree (fecha_calificacion DESC);


--
-- TOC entry 3590 (class 1259 OID 16867)
-- Name: idx_calificaciones_viaje_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_calificaciones_viaje_id ON public.calificaciones_viaje USING btree (viaje_id);


--
-- TOC entry 3574 (class 1259 OID 16816)
-- Name: idx_frecuencia_viaje_activo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_frecuencia_viaje_activo ON public.frecuencia_viaje USING btree (activo);


--
-- TOC entry 3575 (class 1259 OID 16814)
-- Name: idx_frecuencia_viaje_bus; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_frecuencia_viaje_bus ON public.frecuencia_viaje USING btree (bus_id);


--
-- TOC entry 3576 (class 1259 OID 16817)
-- Name: idx_frecuencia_viaje_hora_salida; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_frecuencia_viaje_hora_salida ON public.frecuencia_viaje USING btree (hora_salida);


--
-- TOC entry 3577 (class 1259 OID 16815)
-- Name: idx_frecuencia_viaje_ruta; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_frecuencia_viaje_ruta ON public.frecuencia_viaje USING btree (ruta_id);


--
-- TOC entry 3550 (class 1259 OID 16683)
-- Name: idx_parada_bus_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_parada_bus_fecha ON public.dia_parada_bus USING btree (bus_id, fecha);


--
-- TOC entry 3539 (class 1259 OID 16641)
-- Name: idx_parada_frecuencia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_parada_frecuencia ON public.parada_intermedia USING btree (frecuencia_id);


--
-- TOC entry 3580 (class 1259 OID 16818)
-- Name: idx_parada_frecuencia_viaje; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_parada_frecuencia_viaje ON public.parada_frecuencia USING btree (frecuencia_viaje_id);


--
-- TOC entry 3540 (class 1259 OID 16642)
-- Name: idx_parada_orden; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_parada_orden ON public.parada_intermedia USING btree (frecuencia_id, orden_parada);


--
-- TOC entry 3563 (class 1259 OID 16754)
-- Name: idx_ruta_activo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ruta_activo ON public.ruta USING btree (activo);


--
-- TOC entry 3564 (class 1259 OID 16755)
-- Name: idx_ruta_aprobada_ant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ruta_aprobada_ant ON public.ruta USING btree (aprobada_ant);


--
-- TOC entry 3565 (class 1259 OID 16756)
-- Name: idx_ruta_origen_destino; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ruta_origen_destino ON public.ruta USING btree (origen, destino);


--
-- TOC entry 3521 (class 1259 OID 16739)
-- Name: idx_user_token_user_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_user_token_user_type ON public.user_token USING btree (user_type);


--
-- TOC entry 3551 (class 1259 OID 16716)
-- Name: idx_usuario_cooperativa_activo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usuario_cooperativa_activo ON public.usuario_cooperativa USING btree (activo);


--
-- TOC entry 3552 (class 1259 OID 16713)
-- Name: idx_usuario_cooperativa_cooperativa_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usuario_cooperativa_cooperativa_id ON public.usuario_cooperativa USING btree (cooperativa_id);


--
-- TOC entry 3553 (class 1259 OID 16715)
-- Name: idx_usuario_cooperativa_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usuario_cooperativa_email ON public.usuario_cooperativa USING btree (email);


--
-- TOC entry 3554 (class 1259 OID 16714)
-- Name: idx_usuario_cooperativa_rol; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usuario_cooperativa_rol ON public.usuario_cooperativa USING btree (rol_cooperativa);


--
-- TOC entry 3500 (class 1259 OID 16724)
-- Name: idx_viaje_bus_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_viaje_bus_id ON public.viaje USING btree (bus_id);


--
-- TOC entry 3501 (class 1259 OID 16725)
-- Name: idx_viaje_chofer_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_viaje_chofer_id ON public.viaje USING btree (chofer_id);


--
-- TOC entry 3502 (class 1259 OID 16726)
-- Name: idx_viaje_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_viaje_estado ON public.viaje USING btree (estado);


--
-- TOC entry 3503 (class 1259 OID 16727)
-- Name: idx_viaje_fecha_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_viaje_fecha_estado ON public.viaje USING btree (fecha, estado);


--
-- TOC entry 3595 (class 1259 OID 16894)
-- Name: ix_asiento_layout_bus; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_asiento_layout_bus ON public.asiento_layout USING btree (bus_id);


--
-- TOC entry 3596 (class 1259 OID 16895)
-- Name: ix_asiento_layout_habilitado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_asiento_layout_habilitado ON public.asiento_layout USING btree (habilitado);


--
-- TOC entry 3597 (class 1259 OID 16896)
-- Name: ix_asiento_layout_tipo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_asiento_layout_tipo ON public.asiento_layout USING btree (tipo_asiento);


--
-- TOC entry 3517 (class 1259 OID 16548)
-- Name: ix_boleto_reserva; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_boleto_reserva ON public.boleto USING btree (reserva_id);


--
-- TOC entry 3482 (class 1259 OID 16430)
-- Name: ix_bus_activo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bus_activo ON public.bus USING btree (activo);


--
-- TOC entry 3532 (class 1259 OID 16590)
-- Name: ix_bus_asiento_bus; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bus_asiento_bus ON public.bus_asiento_config USING btree (bus_id);


--
-- TOC entry 3483 (class 1259 OID 16429)
-- Name: ix_bus_cooperativa; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bus_cooperativa ON public.bus USING btree (cooperativa_id);


--
-- TOC entry 3478 (class 1259 OID 16410)
-- Name: ix_cooperativa_activo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cooperativa_activo ON public.cooperativa USING btree (activo);


--
-- TOC entry 3520 (class 1259 OID 16557)
-- Name: ix_embarque_codigo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_embarque_codigo ON public.embarque_scan_log USING btree (codigo);


--
-- TOC entry 3487 (class 1259 OID 16444)
-- Name: ix_frecuencia_cooperativa; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_frecuencia_cooperativa ON public.frecuencia USING btree (cooperativa_id);


--
-- TOC entry 3488 (class 1259 OID 16445)
-- Name: ix_frecuencia_origen_destino; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_frecuencia_origen_destino ON public.frecuencia USING btree (origen, destino);


--
-- TOC entry 3498 (class 1259 OID 16488)
-- Name: ix_hoja_ruta_coop; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_hoja_ruta_coop ON public.hoja_ruta USING btree (cooperativa_id);


--
-- TOC entry 3499 (class 1259 OID 16487)
-- Name: ix_hoja_ruta_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_hoja_ruta_fecha ON public.hoja_ruta USING btree (fecha);


--
-- TOC entry 3489 (class 1259 OID 16458)
-- Name: ix_parada_frecuencia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_parada_frecuencia ON public.parada USING btree (frecuencia_id);


--
-- TOC entry 3508 (class 1259 OID 16531)
-- Name: ix_reserva_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_reserva_estado ON public.reserva USING btree (estado);


--
-- TOC entry 3509 (class 1259 OID 16734)
-- Name: ix_reserva_oficinista; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_reserva_oficinista ON public.reserva USING btree (oficinista_id);


--
-- TOC entry 3510 (class 1259 OID 16530)
-- Name: ix_reserva_viaje; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_reserva_viaje ON public.reserva USING btree (viaje_id);


--
-- TOC entry 3522 (class 1259 OID 16575)
-- Name: ix_user_token_expires; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_user_token_expires ON public.user_token USING btree (expires_at);


--
-- TOC entry 3523 (class 1259 OID 16573)
-- Name: ix_user_token_token; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_user_token_token ON public.user_token USING btree (token);


--
-- TOC entry 3524 (class 1259 OID 16574)
-- Name: ix_user_token_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_user_token_user ON public.user_token USING btree (user_id);


--
-- TOC entry 3525 (class 1259 OID 16737)
-- Name: ix_user_token_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_user_token_user_id ON public.user_token USING btree (user_id);


--
-- TOC entry 3534 (class 1259 OID 16613)
-- Name: ix_viaje_asiento_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_viaje_asiento_estado ON public.viaje_asiento USING btree (estado);


--
-- TOC entry 3535 (class 1259 OID 16612)
-- Name: ix_viaje_asiento_viaje; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_viaje_asiento_viaje ON public.viaje_asiento USING btree (viaje_id);


--
-- TOC entry 3504 (class 1259 OID 16513)
-- Name: ix_viaje_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_viaje_fecha ON public.viaje USING btree (fecha);


--
-- TOC entry 3505 (class 1259 OID 16514)
-- Name: ix_viaje_frecuencia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_viaje_frecuencia ON public.viaje USING btree (frecuencia_id);


--
-- TOC entry 3533 (class 1259 OID 16591)
-- Name: uq_bus_asiento_tipo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_bus_asiento_tipo ON public.bus_asiento_config USING btree (bus_id, tipo_asiento);


--
-- TOC entry 3484 (class 1259 OID 16428)
-- Name: uq_bus_placa; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_bus_placa ON public.bus USING btree (placa);


--
-- TOC entry 3479 (class 1259 OID 16409)
-- Name: uq_cooperativa_ruc; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_cooperativa_ruc ON public.cooperativa USING btree (ruc) WHERE (ruc IS NOT NULL);


--
-- TOC entry 3536 (class 1259 OID 16623)
-- Name: uq_viaje_asiento_numero; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_viaje_asiento_numero ON public.viaje_asiento USING btree (viaje_id, numero_asiento);


--
-- TOC entry 3625 (class 2606 OID 16889)
-- Name: asiento_layout asiento_layout_bus_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asiento_layout
    ADD CONSTRAINT asiento_layout_bus_id_fkey FOREIGN KEY (bus_id) REFERENCES public.bus(id) ON DELETE CASCADE;


--
-- TOC entry 3612 (class 2606 OID 16543)
-- Name: boleto boleto_reserva_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.boleto
    ADD CONSTRAINT boleto_reserva_id_fkey FOREIGN KEY (reserva_id) REFERENCES public.reserva(id) ON DELETE CASCADE;


--
-- TOC entry 3613 (class 2606 OID 16585)
-- Name: bus_asiento_config bus_asiento_config_bus_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bus_asiento_config
    ADD CONSTRAINT bus_asiento_config_bus_id_fkey FOREIGN KEY (bus_id) REFERENCES public.bus(id) ON DELETE CASCADE;


--
-- TOC entry 3602 (class 2606 OID 16423)
-- Name: bus bus_cooperativa_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bus
    ADD CONSTRAINT bus_cooperativa_id_fkey FOREIGN KEY (cooperativa_id) REFERENCES public.cooperativa(id);


--
-- TOC entry 3617 (class 2606 OID 16655)
-- Name: asignacion_bus_frecuencia fk_asignacion_bus; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asignacion_bus_frecuencia
    ADD CONSTRAINT fk_asignacion_bus FOREIGN KEY (bus_id) REFERENCES public.bus(id) ON DELETE CASCADE;


--
-- TOC entry 3618 (class 2606 OID 16660)
-- Name: asignacion_bus_frecuencia fk_asignacion_frecuencia; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asignacion_bus_frecuencia
    ADD CONSTRAINT fk_asignacion_frecuencia FOREIGN KEY (frecuencia_id) REFERENCES public.frecuencia(id) ON DELETE CASCADE;


--
-- TOC entry 3624 (class 2606 OID 16862)
-- Name: calificaciones_viaje fk_calificacion_viaje; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calificaciones_viaje
    ADD CONSTRAINT fk_calificacion_viaje FOREIGN KEY (viaje_id) REFERENCES public.viaje(id) ON DELETE CASCADE;


--
-- TOC entry 3619 (class 2606 OID 16678)
-- Name: dia_parada_bus fk_parada_bus; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dia_parada_bus
    ADD CONSTRAINT fk_parada_bus FOREIGN KEY (bus_id) REFERENCES public.bus(id) ON DELETE CASCADE;


--
-- TOC entry 3616 (class 2606 OID 16636)
-- Name: parada_intermedia fk_parada_frecuencia; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada_intermedia
    ADD CONSTRAINT fk_parada_frecuencia FOREIGN KEY (frecuencia_id) REFERENCES public.frecuencia(id) ON DELETE CASCADE;


--
-- TOC entry 3603 (class 2606 OID 16439)
-- Name: frecuencia frecuencia_cooperativa_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.frecuencia
    ADD CONSTRAINT frecuencia_cooperativa_id_fkey FOREIGN KEY (cooperativa_id) REFERENCES public.cooperativa(id);


--
-- TOC entry 3621 (class 2606 OID 16782)
-- Name: frecuencia_viaje frecuencia_viaje_bus_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.frecuencia_viaje
    ADD CONSTRAINT frecuencia_viaje_bus_id_fkey FOREIGN KEY (bus_id) REFERENCES public.bus(id);


--
-- TOC entry 3622 (class 2606 OID 16787)
-- Name: frecuencia_viaje frecuencia_viaje_ruta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.frecuencia_viaje
    ADD CONSTRAINT frecuencia_viaje_ruta_id_fkey FOREIGN KEY (ruta_id) REFERENCES public.ruta(id);


--
-- TOC entry 3605 (class 2606 OID 16482)
-- Name: hoja_ruta hoja_ruta_cooperativa_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hoja_ruta
    ADD CONSTRAINT hoja_ruta_cooperativa_id_fkey FOREIGN KEY (cooperativa_id) REFERENCES public.cooperativa(id);


--
-- TOC entry 3623 (class 2606 OID 16807)
-- Name: parada_frecuencia parada_frecuencia_frecuencia_viaje_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada_frecuencia
    ADD CONSTRAINT parada_frecuencia_frecuencia_viaje_id_fkey FOREIGN KEY (frecuencia_viaje_id) REFERENCES public.frecuencia_viaje(id) ON DELETE CASCADE;


--
-- TOC entry 3604 (class 2606 OID 16453)
-- Name: parada parada_frecuencia_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parada
    ADD CONSTRAINT parada_frecuencia_id_fkey FOREIGN KEY (frecuencia_id) REFERENCES public.frecuencia(id) ON DELETE CASCADE;


--
-- TOC entry 3610 (class 2606 OID 16728)
-- Name: reserva reserva_oficinista_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reserva
    ADD CONSTRAINT reserva_oficinista_id_fkey FOREIGN KEY (oficinista_id) REFERENCES public.usuario_cooperativa(id) ON DELETE SET NULL;


--
-- TOC entry 3611 (class 2606 OID 16525)
-- Name: reserva reserva_viaje_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reserva
    ADD CONSTRAINT reserva_viaje_id_fkey FOREIGN KEY (viaje_id) REFERENCES public.viaje(id) ON DELETE CASCADE;


--
-- TOC entry 3620 (class 2606 OID 16708)
-- Name: usuario_cooperativa usuario_cooperativa_cooperativa_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_cooperativa
    ADD CONSTRAINT usuario_cooperativa_cooperativa_id_fkey FOREIGN KEY (cooperativa_id) REFERENCES public.cooperativa(id) ON DELETE CASCADE;


--
-- TOC entry 3614 (class 2606 OID 16607)
-- Name: viaje_asiento viaje_asiento_reserva_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje_asiento
    ADD CONSTRAINT viaje_asiento_reserva_id_fkey FOREIGN KEY (reserva_id) REFERENCES public.reserva(id) ON DELETE SET NULL;


--
-- TOC entry 3615 (class 2606 OID 16602)
-- Name: viaje_asiento viaje_asiento_viaje_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje_asiento
    ADD CONSTRAINT viaje_asiento_viaje_id_fkey FOREIGN KEY (viaje_id) REFERENCES public.viaje(id) ON DELETE CASCADE;


--
-- TOC entry 3606 (class 2606 OID 16508)
-- Name: viaje viaje_bus_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje
    ADD CONSTRAINT viaje_bus_id_fkey FOREIGN KEY (bus_id) REFERENCES public.bus(id) ON DELETE SET NULL;


--
-- TOC entry 3607 (class 2606 OID 16717)
-- Name: viaje viaje_chofer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje
    ADD CONSTRAINT viaje_chofer_id_fkey FOREIGN KEY (chofer_id) REFERENCES public.usuario_cooperativa(id) ON DELETE RESTRICT;


--
-- TOC entry 3608 (class 2606 OID 16503)
-- Name: viaje viaje_frecuencia_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje
    ADD CONSTRAINT viaje_frecuencia_id_fkey FOREIGN KEY (frecuencia_id) REFERENCES public.frecuencia(id) ON DELETE RESTRICT;


--
-- TOC entry 3609 (class 2606 OID 16498)
-- Name: viaje viaje_hoja_ruta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.viaje
    ADD CONSTRAINT viaje_hoja_ruta_id_fkey FOREIGN KEY (hoja_ruta_id) REFERENCES public.hoja_ruta(id) ON DELETE SET NULL;


-- Completed on 2025-11-28 10:54:29

--
-- PostgreSQL database dump complete
--

