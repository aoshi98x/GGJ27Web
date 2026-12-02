-- ==============================================================================
-- SCHEMA SUPABASE: GGJ27 BOGOTÁ - CODEVCO
-- 1) ESTUDIANTES UNIVERSIDAD SERGIO ARBOLEDA (public.inscripciones_sergio_arboleda)
-- 2) REGISTRO GENERAL EXTERNOS (public.inscripciones_generales)
-- ARQUITECTURA DE ALTA SEGURIDAD / ZERO DATA LEAK + ROLES ADMIN Y COLABORADOR
-- ==============================================================================

-- ==============================================================================
-- TABLA 1: ESTUDIANTES UNIVERSIDAD SERGIO ARBOLEDA
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.inscripciones_sergio_arboleda (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    nombres TEXT NOT NULL,
    apellidos TEXT NOT NULL,
    edad INTEGER NOT NULL,
    es_mayor_edad BOOLEAN NOT NULL,
    autorizacion_padres BOOLEAN DEFAULT false NOT NULL,
    email TEXT NOT NULL,
    telefono TEXT NOT NULL,
    programa TEXT NOT NULL,
    otro_programa TEXT,
    areas_tecnicas TEXT[] NOT NULL DEFAULT '{}',
    otro_rol TEXT,
    participo_antes BOOLEAN NOT NULL,
    experiencia_detalle TEXT,
    acepta_terminos BOOLEAN NOT NULL,
    acepta_comunicaciones_sponsors BOOLEAN DEFAULT false NOT NULL,
    estado TEXT DEFAULT 'pendiente' NOT NULL,

    CONSTRAINT uq_inscripcion_email UNIQUE (email),
    CONSTRAINT uq_inscripcion_telefono UNIQUE (telefono)
);

CREATE INDEX IF NOT EXISTS idx_inscripciones_email ON public.inscripciones_sergio_arboleda(lower(email));
CREATE INDEX IF NOT EXISTS idx_inscripciones_telefono ON public.inscripciones_sergio_arboleda(telefono);
CREATE INDEX IF NOT EXISTS idx_inscripciones_programa ON public.inscripciones_sergio_arboleda(programa);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON TABLE public.inscripciones_sergio_arboleda FROM anon;
GRANT INSERT ON TABLE public.inscripciones_sergio_arboleda TO anon, authenticated;

ALTER TABLE public.inscripciones_sergio_arboleda ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir verificacion de duplicados" ON public.inscripciones_sergio_arboleda;
DROP POLICY IF EXISTS "Permitir registro publico anonimo" ON public.inscripciones_sergio_arboleda;
DROP POLICY IF EXISTS "Permitir registro publico anónimo" ON public.inscripciones_sergio_arboleda;
DROP POLICY IF EXISTS "Permitir unicamente insercion ciega" ON public.inscripciones_sergio_arboleda;

CREATE POLICY "Permitir unicamente insercion ciega"
ON public.inscripciones_sergio_arboleda
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.check_inscripcion_duplicada(p_email TEXT, p_telefono TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_email_exists BOOLEAN := false;
    v_phone_exists BOOLEAN := false;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM public.inscripciones_sergio_arboleda 
        WHERE lower(email) = lower(trim(p_email))
    ) INTO v_email_exists;

    SELECT EXISTS (
        SELECT 1 FROM public.inscripciones_sergio_arboleda 
        WHERE telefono = trim(p_telefono)
    ) INTO v_phone_exists;

    IF v_email_exists AND v_phone_exists THEN
        RETURN jsonb_build_object('duplicado', true, 'motivo', 'email_y_telefono');
    ELSIF v_email_exists THEN
        RETURN jsonb_build_object('duplicado', true, 'motivo', 'email');
    ELSIF v_phone_exists THEN
        RETURN jsonb_build_object('duplicado', true, 'motivo', 'telefono');
    ELSE
        RETURN jsonb_build_object('duplicado', false, 'motivo', null);
    END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_inscripcion_duplicada(TEXT, TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_inscripciones_admin(p_secret TEXT)
RETURNS SETOF public.inscripciones_sergio_arboleda
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF p_secret IS NULL OR (p_secret <> 'Admin.2027*+' AND p_secret <> 'Colab.2027*+') THEN
        RAISE EXCEPTION 'Acceso no autorizado: credenciales inválidas';
    END IF;

    RETURN QUERY
    SELECT * FROM public.inscripciones_sergio_arboleda
    ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_inscripciones_admin(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.save_inscripcion_admin(
    p_secret TEXT,
    p_id UUID,
    p_nombres TEXT,
    p_apellidos TEXT,
    p_edad INTEGER,
    p_es_mayor_edad BOOLEAN,
    p_autorizacion_padres BOOLEAN,
    p_email TEXT,
    p_telefono TEXT,
    p_programa TEXT,
    p_otro_programa TEXT,
    p_areas_tecnicas TEXT[],
    p_otro_rol TEXT,
    p_participo_antes BOOLEAN,
    p_experiencia_detalle TEXT,
    p_acepta_terminos BOOLEAN,
    p_acepta_comunicaciones_sponsors BOOLEAN,
    p_estado TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_record_id UUID;
BEGIN
    IF p_secret IS NULL OR p_secret <> 'Admin.2027*+' THEN
        RAISE EXCEPTION 'Acceso no autorizado: requiere permisos de Administrador';
    END IF;

    IF p_id IS NOT NULL THEN
        UPDATE public.inscripciones_sergio_arboleda
        SET
            nombres = p_nombres,
            apellidos = p_apellidos,
            edad = p_edad,
            es_mayor_edad = p_es_mayor_edad,
            autorizacion_padres = p_autorizacion_padres,
            email = lower(trim(p_email)),
            telefono = trim(p_telefono),
            programa = p_programa,
            otro_programa = p_otro_programa,
            areas_tecnicas = p_areas_tecnicas,
            otro_rol = p_otro_rol,
            participo_antes = p_participo_antes,
            experiencia_detalle = p_experiencia_detalle,
            acepta_terminos = p_acepta_terminos,
            acepta_comunicaciones_sponsors = p_acepta_comunicaciones_sponsors,
            estado = COALESCE(p_estado, 'confirmado')
        WHERE id = p_id
        RETURNING id INTO v_record_id;

        RETURN jsonb_build_object('success', true, 'action', 'update', 'id', v_record_id);
    ELSE
        INSERT INTO public.inscripciones_sergio_arboleda (
            nombres, apellidos, edad, es_mayor_edad, autorizacion_padres,
            email, telefono, programa, otro_programa, areas_tecnicas,
            otro_rol, participo_antes, experiencia_detalle, acepta_terminos,
            acepta_comunicaciones_sponsors, estado
        ) VALUES (
            p_nombres, p_apellidos, p_edad, p_es_mayor_edad, p_autorizacion_padres,
            lower(trim(p_email)), trim(p_telefono), p_programa, p_otro_programa, p_areas_tecnicas,
            p_otro_rol, p_participo_antes, p_experiencia_detalle, p_acepta_terminos,
            p_acepta_comunicaciones_sponsors, COALESCE(p_estado, 'confirmado')
        )
        RETURNING id INTO v_record_id;

        RETURN jsonb_build_object('success', true, 'action', 'create', 'id', v_record_id);
    END IF;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Ya existe un participante registrado con este correo o teléfono.';
END;
$$;

GRANT EXECUTE ON FUNCTION public.save_inscripcion_admin TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.delete_inscripcion_admin(p_secret TEXT, p_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF p_secret IS NULL OR p_secret <> 'Admin.2027*+' THEN
        RAISE EXCEPTION 'Acceso no autorizado: requiere permisos de Administrador';
    END IF;

    DELETE FROM public.inscripciones_sergio_arboleda
    WHERE id = p_id;

    RETURN jsonb_build_object('success', true, 'deleted_id', p_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_inscripcion_admin(TEXT, UUID) TO anon, authenticated;


-- ==============================================================================
-- TABLA 2: REGISTRO GENERAL (PERSONAS EXTERNAS A LA UNIVERSIDAD SERGIO ARBOLEDA)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.inscripciones_generales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    nombres TEXT NOT NULL,
    apellidos TEXT NOT NULL,
    edad INTEGER NOT NULL,
    es_mayor_edad BOOLEAN NOT NULL,
    autorizacion_padres BOOLEAN DEFAULT false NOT NULL,
    email TEXT NOT NULL,
    telefono TEXT NOT NULL,
    ocupacion TEXT NOT NULL, -- 'estudiante' | 'empleado' | 'independiente'
    institucion TEXT,        -- Si es estudiante
    carrera TEXT,            -- Si es estudiante
    cargo TEXT,              -- Si es empleado
    ocupacion_detalle TEXT,  -- Si es independiente
    areas_tecnicas TEXT[] NOT NULL DEFAULT '{}',
    otro_rol TEXT,
    participo_antes BOOLEAN NOT NULL,
    experiencia_detalle TEXT,
    acepta_terminos BOOLEAN NOT NULL,
    acepta_comunicaciones_sponsors BOOLEAN DEFAULT false NOT NULL,
    estado TEXT DEFAULT 'pendiente' NOT NULL,

    CONSTRAINT uq_inscripcion_general_email UNIQUE (email),
    CONSTRAINT uq_inscripcion_general_telefono UNIQUE (telefono)
);

CREATE INDEX IF NOT EXISTS idx_inscripciones_gen_email ON public.inscripciones_generales(lower(email));
CREATE INDEX IF NOT EXISTS idx_inscripciones_gen_telefono ON public.inscripciones_generales(telefono);
CREATE INDEX IF NOT EXISTS idx_inscripciones_gen_ocupacion ON public.inscripciones_generales(ocupacion);

-- Permisos estrictos: anon SOLO puede insertar a ciegas
REVOKE ALL ON TABLE public.inscripciones_generales FROM anon;
GRANT INSERT ON TABLE public.inscripciones_generales TO anon, authenticated;

ALTER TABLE public.inscripciones_generales ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir unicamente insercion ciega general" ON public.inscripciones_generales;

CREATE POLICY "Permitir unicamente insercion ciega general"
ON public.inscripciones_generales
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- RPC: Verificar duplicados de registro general
CREATE OR REPLACE FUNCTION public.check_inscripcion_general_duplicada(p_email TEXT, p_telefono TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_email_exists BOOLEAN := false;
    v_phone_exists BOOLEAN := false;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM public.inscripciones_generales 
        WHERE lower(email) = lower(trim(p_email))
    ) INTO v_email_exists;

    SELECT EXISTS (
        SELECT 1 FROM public.inscripciones_generales 
        WHERE telefono = trim(p_telefono)
    ) INTO v_phone_exists;

    IF v_email_exists AND v_phone_exists THEN
        RETURN jsonb_build_object('duplicado', true, 'motivo', 'email_y_telefono');
    ELSIF v_email_exists THEN
        RETURN jsonb_build_object('duplicado', true, 'motivo', 'email');
    ELSIF v_phone_exists THEN
        RETURN jsonb_build_object('duplicado', true, 'motivo', 'telefono');
    ELSE
        RETURN jsonb_build_object('duplicado', false, 'motivo', null);
    END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_inscripcion_general_duplicada(TEXT, TEXT) TO anon, authenticated;

-- RPC: Listar inscripciones generales (Admin o Colaborador)
CREATE OR REPLACE FUNCTION public.get_inscripciones_generales_admin(p_secret TEXT)
RETURNS SETOF public.inscripciones_generales
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF p_secret IS NULL OR (p_secret <> 'Admin.2027*+' AND p_secret <> 'Colab.2027*+') THEN
        RAISE EXCEPTION 'Acceso no autorizado: credenciales inválidas';
    END IF;

    RETURN QUERY
    SELECT * FROM public.inscripciones_generales
    ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_inscripciones_generales_admin(TEXT) TO anon, authenticated;

-- RPC: Guardar (Crear o Editar) inscripción general - SOLO ADMIN
CREATE OR REPLACE FUNCTION public.save_inscripcion_general_admin(
    p_secret TEXT,
    p_id UUID,
    p_nombres TEXT,
    p_apellidos TEXT,
    p_edad INTEGER,
    p_es_mayor_edad BOOLEAN,
    p_autorizacion_padres BOOLEAN,
    p_email TEXT,
    p_telefono TEXT,
    p_ocupacion TEXT,
    p_institucion TEXT,
    p_carrera TEXT,
    p_cargo TEXT,
    p_ocupacion_detalle TEXT,
    p_areas_tecnicas TEXT[],
    p_otro_rol TEXT,
    p_participo_antes BOOLEAN,
    p_experiencia_detalle TEXT,
    p_acepta_terminos BOOLEAN,
    p_acepta_comunicaciones_sponsors BOOLEAN,
    p_estado TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_record_id UUID;
BEGIN
    IF p_secret IS NULL OR p_secret <> 'Admin.2027*+' THEN
        RAISE EXCEPTION 'Acceso no autorizado: requiere permisos de Administrador';
    END IF;

    IF p_id IS NOT NULL THEN
        UPDATE public.inscripciones_generales
        SET
            nombres = p_nombres,
            apellidos = p_apellidos,
            edad = p_edad,
            es_mayor_edad = p_es_mayor_edad,
            autorizacion_padres = p_autorizacion_padres,
            email = lower(trim(p_email)),
            telefono = trim(p_telefono),
            ocupacion = p_ocupacion,
            institucion = p_institucion,
            carrera = p_carrera,
            cargo = p_cargo,
            ocupacion_detalle = p_ocupacion_detalle,
            areas_tecnicas = p_areas_tecnicas,
            otro_rol = p_otro_rol,
            participo_antes = p_participo_antes,
            experiencia_detalle = p_experiencia_detalle,
            acepta_terminos = p_acepta_terminos,
            acepta_comunicaciones_sponsors = p_acepta_comunicaciones_sponsors,
            estado = COALESCE(p_estado, 'confirmado')
        WHERE id = p_id
        RETURNING id INTO v_record_id;

        RETURN jsonb_build_object('success', true, 'action', 'update', 'id', v_record_id);
    ELSE
        INSERT INTO public.inscripciones_generales (
            nombres, apellidos, edad, es_mayor_edad, autorizacion_padres,
            email, telefono, ocupacion, institucion, carrera, cargo, ocupacion_detalle,
            areas_tecnicas, otro_rol, participo_antes, experiencia_detalle,
            acepta_terminos, acepta_comunicaciones_sponsors, estado
        ) VALUES (
            p_nombres, p_apellidos, p_edad, p_es_mayor_edad, p_autorizacion_padres,
            lower(trim(p_email)), trim(p_telefono), p_ocupacion, p_institucion, p_carrera, p_cargo, p_ocupacion_detalle,
            p_areas_tecnicas, p_otro_rol, p_participo_antes, p_experiencia_detalle,
            p_acepta_terminos, p_acepta_comunicaciones_sponsors, COALESCE(p_estado, 'confirmado')
        )
        RETURNING id INTO v_record_id;

        RETURN jsonb_build_object('success', true, 'action', 'create', 'id', v_record_id);
    END IF;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Ya existe un participante registrado con este correo o teléfono.';
END;
$$;

GRANT EXECUTE ON FUNCTION public.save_inscripcion_general_admin TO anon, authenticated;

-- RPC: Eliminar inscripción general - SOLO ADMIN
CREATE OR REPLACE FUNCTION public.delete_inscripcion_general_admin(p_secret TEXT, p_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF p_secret IS NULL OR p_secret <> 'Admin.2027*+' THEN
        RAISE EXCEPTION 'Acceso no autorizado: requiere permisos de Administrador';
    END IF;

    DELETE FROM public.inscripciones_generales
    WHERE id = p_id;

    RETURN jsonb_build_object('success', true, 'deleted_id', p_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_inscripcion_general_admin(TEXT, UUID) TO anon, authenticated;
