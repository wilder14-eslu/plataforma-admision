/*
Descripción breve : Crea las tablas de alumnos de la plataforma de admisión (PostgreSQL 17, Amplify Gen 3)
Input             : Ninguno
Output            : 8 tablas con reglas de acceso por alumno
Creado por        : Alex Espinoza
Fec Creación      : 25/12/2026
Fec Actualización : 25/12/2026
Responsable       : Alex Espinoza
Motivo            : Versión inicial, con el usuario de Amplify (auth.uid())
*/

-- El correo y la contraseña viven en el esquema auth, que administra Amplify.
-- Si se elimina la cuenta, se elimina en cascada todo lo del alumno.
create table public.perfil (
    id_usuario      text primary key default auth.uid() references auth."user"(id) on delete cascade,
    nombre          text not null check (char_length(btrim(nombre)) between 1 and 80),
    meta            text not null check (meta in ('UNASAM', 'BECA18', 'AMBOS')),
    carrera         text check (char_length(carrera) <= 80),
    beca            jsonb not null default '{}' check (pg_column_size(beca) <= 1000),  -- datos de la calculadora
    fec_creacion    timestamptz not null default now()
);

-- Una fila por simulacro. Las respuestas van en arreglos: ocupan mucho menos
-- que una fila por pregunta. En la misma posición va la misma pregunta.
create table public.simulacro (
    id_simulacro    bigint generated always as identity primary key,
    id_usuario      text not null default auth.uid() references public.perfil on delete cascade,
    id_cliente      uuid not null,                           -- evita duplicados al reenviar sin conexión
    tipo            text not null check (tipo in ('UNASAM', 'BECA18')),
    modo            text not null check (modo in ('SIMULACRO', 'PRACTICA')),
    preguntas       smallint[] not null,
    marcadas        smallint[] not null,                     -- 0 a 4 = A a E, -1 = en blanco
    segundos        smallint[] not null,
    buenas          smallint not null check (buenas >= 0),
    malas           smallint not null check (malas >= 0),
    -- UNASAM: +4 buena, -0.5 mala. Beca 18: +2 buena, sin descuento.
    puntaje         numeric(5,1) generated always as (
                        case tipo when 'UNASAM' then buenas * 4 - malas * 0.5 else buenas * 2 end) stored,
    fec_fin         timestamptz not null default now() check (fec_fin <= now() + interval '1 day'),
    unique (id_usuario, id_cliente),
    check (cardinality(preguntas) between 1 and 400),
    check (cardinality(preguntas) = cardinality(marcadas) and cardinality(preguntas) = cardinality(segundos)),
    check (buenas + malas <= cardinality(preguntas))
);
create index ix_simulacro_usuario on public.simulacro (id_usuario, fec_fin desc);

create table public.plan_estudio (
    id_usuario      text not null default auth.uid() references public.perfil on delete cascade,
    tipo            text not null check (tipo in ('UNASAM', 'BECA18')),
    fec_inicio      date not null,
    fec_examen      date,
    dias            smallint[] not null check (dias <@ array[0,1,2,3,4,5,6]::smallint[]),  -- 0 = domingo
    minutos_dia     smallint not null check (minutos_dia between 10 and 480),
    simulacro       text not null check (simulacro in ('CORTO', 'COMPLETO')),
    primary key (id_usuario, tipo)
);

create table public.sesion_plan (
    id_usuario      text not null default auth.uid(),
    tipo            text not null,
    fecha           date not null,
    primary key (id_usuario, tipo, fecha),
    foreign key (id_usuario, tipo) references public.plan_estudio on delete cascade
);

create table public.favorito (
    id_usuario      text not null default auth.uid() references public.perfil on delete cascade,
    id_pregunta     smallint not null,
    primary key (id_usuario, id_pregunta)
);

create table public.nota (
    id_nota         bigint generated always as identity primary key,
    id_usuario      text not null default auth.uid() references public.perfil on delete cascade,
    recurso         text not null check (char_length(recurso) <= 120),
    pagina          smallint check (pagina > 0),
    texto           text not null check (char_length(btrim(texto)) between 1 and 2000),
    fec_creacion    timestamptz not null default now()
);
create index ix_nota_usuario on public.nota (id_usuario, recurso);

create table public.lectura (
    id_usuario      text not null default auth.uid() references public.perfil on delete cascade,
    recurso         text not null check (char_length(recurso) <= 120),
    pagina          smallint not null check (pagina > 0),
    primary key (id_usuario, recurso)
);

create table public.reporte_error (
    id_reporte      bigint generated always as identity primary key,
    id_usuario      text not null default auth.uid() references public.perfil on delete cascade,
    id_pregunta     smallint not null,
    detalle         text not null check (char_length(btrim(detalle)) between 1 and 500),
    atendido        boolean not null default false,
    fec_creacion    timestamptz not null default now()
);
create index ix_reporte_usuario on public.reporte_error (id_usuario);

-- Reglas de acceso: cada alumno lee y escribe solo sus filas.
do $$
declare v_tabla text;
begin
    foreach v_tabla in array array['perfil','simulacro','plan_estudio','sesion_plan',
                                   'favorito','nota','lectura','reporte_error'] loop
        execute format('alter table public.%I enable row level security', v_tabla);
        execute format('create policy ver_propio on public.%I for select to authenticated using ((select auth.uid()) = id_usuario)', v_tabla);
        execute format('create policy crear_propio on public.%I for insert to authenticated with check ((select auth.uid()) = id_usuario)', v_tabla);
        execute format('grant select, insert on public.%I to authenticated', v_tabla);
        -- Un simulacro o un reporte ya enviado no se edita.
        if v_tabla not in ('simulacro', 'reporte_error') then
            execute format('create policy editar_propio on public.%I for update to authenticated using ((select auth.uid()) = id_usuario) with check ((select auth.uid()) = id_usuario)', v_tabla);
            execute format('grant update on public.%I to authenticated', v_tabla);
        end if;
        if v_tabla <> 'reporte_error' then
            execute format('create policy borrar_propio on public.%I for delete to authenticated using ((select auth.uid()) = id_usuario)', v_tabla);
            execute format('grant delete on public.%I to authenticated', v_tabla);
        end if;
    end loop;
end $$;
