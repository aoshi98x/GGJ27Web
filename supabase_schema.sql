-- ==============================================================================
-- SCHEMA SUPABASE: GGJ27 BOGOTÁ - CODEVCO (ESTUDIANTES UNIVERSIDAD SERGIO ARBOLEDA)
-- ARQUITECTURA DE ALTA SEGURIDAD / ZERO DATA LEAK
-- ==============================================================================

-- 1. Crear tabla de inscripciones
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

    -- Restricciones de unicidad para evitar duplicados en la base de datos
    CONSTRAINT uq_inscripcion_email UNIQUE (email),
    CONSTRAINT uq_inscripcion_telefono UNIQUE (telefono)
);

-- 2. Índices para acelerar búsquedas
CREATE INDEX IF NOT EXISTS idx_inscripciones_email ON public.inscripciones_sergio_arboleda(lower(email));
CREATE INDEX IF NOT EXISTS idx_inscripciones_telefono ON public.inscripciones_sergio_arboleda(telefono);
CREATE INDEX IF NOT EXISTS idx_inscripciones_programa ON public.inscripciones_sergio_arboleda(programa);

-- 3. PERMISOS ESTRICTOS:
-- El rol anon SOLO PUEDE INSERTAR. NO PUEDE LEER (SELECT), NI MODIFICAR (UPDATE), NI BORRAR (DELETE).
GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON TABLE public.inscripciones_sergio_arboleda FROM anon;
GRANT INSERT ON TABLE public.inscripciones_sergio_arboleda TO anon, authenticated;

-- 4. Habilitar Row Level Security (RLS)
ALTER TABLE public.inscripciones_sergio_arboleda ENABLE ROW LEVEL SECURITY;

-- 5. Eliminar cualquier política previa de lectura pública
DROP POLICY IF EXISTS "Permitir verificacion de duplicados" ON public.inscripciones_sergio_arboleda;
DROP POLICY IF EXISTS "Permitir registro publico anonimo" ON public.inscripciones_sergio_arboleda;
DROP POLICY IF EXISTS "Permitir registro publico anónimo" ON public.inscripciones_sergio_arboleda;

-- 6. Política RLS: Solo inserción a ciegas (Write-only)
CREATE POLICY "Permitir unicamente insercion ciega"
ON public.inscripciones_sergio_arboleda
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- 7. FUNCIÓN RPC SEGURA PARA VALIDAR DUPLICADOS (Sin exponer datos de nadie)
-- Retorna un booleano o código: { existe: true/false, motivo: 'email' | 'telefono' | null }
-- Corre como SECURITY DEFINER (con privilegios de servidor) sin dar permisos directos a la tabla.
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

-- Otorgar permiso de ejecución de la función segura al rol público
GRANT EXECUTE ON FUNCTION public.check_inscripcion_duplicada(TEXT, TEXT) TO anon, authenticated;
