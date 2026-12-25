/*
Descripción breve : Vincula el WhatsApp de cada alumno y guarda en qué ejercicio va con el bot
Input             : Tablas de 20261225180000_tablas_iniciales.sql y 20261225200000_practica_programada.sql
Output            : 3 tablas con reglas de acceso
Creado por        : Alex Espinoza
Fec Creación      : 25/12/2026
Fec Actualización : 25/12/2026
Responsable       : Alex Espinoza
Motivo            : Práctica diaria por WhatsApp
*/

-- El alumno pide un código en la web y lo envía desde su celular: así el número queda comprobado sin escribirlo.
create table public.vinculo_whatsapp (
    id_usuario      text primary key default auth.uid() references public.perfil on delete cascade,
    codigo          text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
    fec_codigo      timestamptz not null default now(),  -- el código sirve 30 minutos
    aviso           text not null check (char_length(aviso) between 1 and 20),
    permiso         text not null check (permiso in ('MAYOR', 'APODERADO')),
    numero          text unique check (char_length(numero) <= 64),  -- lo escribe solo el servidor
    fec_vinculo     timestamptz
);
alter table public.vinculo_whatsapp enable row level security;
create policy ver_propio    on public.vinculo_whatsapp for select to authenticated using ((select auth.uid()) = id_usuario);
create policy crear_propio  on public.vinculo_whatsapp for insert to authenticated with check ((select auth.uid()) = id_usuario);
create policy borrar_propio on public.vinculo_whatsapp for delete to authenticated using ((select auth.uid()) = id_usuario);
grant select, delete on public.vinculo_whatsapp to authenticated;
grant insert (aviso, permiso) on public.vinculo_whatsapp to authenticated;

-- Práctica en curso por WhatsApp. Solo la usa el servidor.
create table public.sesion_whatsapp (
    id_usuario      text primary key references public.vinculo_whatsapp on delete cascade,
    estado          jsonb not null check (pg_column_size(estado) <= 8000),
    fec_estado      timestamptz not null default now()
);
alter table public.sesion_whatsapp enable row level security;

-- Meta puede reenviar un mismo mensaje. Se guarda solo su identificador para no responder dos veces.
create table public.mensaje_whatsapp (
    id_mensaje      text primary key check (char_length(id_mensaje) <= 200),
    fec_mensaje     timestamptz not null default now()
);
create index ix_mensaje_whatsapp_fecha on public.mensaje_whatsapp (fec_mensaje);
alter table public.mensaje_whatsapp enable row level security;

grant select, insert, update, delete on public.vinculo_whatsapp, public.sesion_whatsapp, public.mensaje_whatsapp to service_role;
grant select on public.perfil, public.practica_programada to service_role;
grant select, insert on public.simulacro to service_role;
