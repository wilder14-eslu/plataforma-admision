/*
Descripción breve : Registra cada consulta al tutor con IA y aplica los topes de uso
Input             : Tabla perfil de 20261225180000_tablas_iniciales.sql
Output            : 2 tablas y 1 función con su trigger
Creado por        : Alex Espinoza
Fec Creación      : 25/12/2026
Fec Actualización : 25/12/2026
Responsable       : Alex Espinoza
Motivo            : El tutor gasta créditos de AWS: sin fila registrada no hay respuesta, y la base decide si queda cupo
*/

-- No guarda la pregunta ni la respuesta, solo que hubo una consulta y el permiso con que se hizo.
create table public.consulta_tutor (
    id_consulta     bigint generated always as identity primary key,
    id_usuario      text not null default auth.uid() references public.perfil on delete cascade,
    fec_consulta    timestamptz not null default now(),
    aviso           text not null check (char_length(aviso) between 1 and 20),  -- versión del aviso aceptado
    permiso         text not null check (permiso in ('MAYOR', 'APODERADO'))     -- mayor de edad, o menor con permiso de su madre, padre o tutor
);
create index ix_consulta_tutor_usuario on public.consulta_tutor (id_usuario, fec_consulta);

alter table public.consulta_tutor enable row level security;
create policy ver_propio   on public.consulta_tutor for select to authenticated using ((select auth.uid()) = id_usuario);
create policy crear_propio on public.consulta_tutor for insert to authenticated with check ((select auth.uid()) = id_usuario);
grant select on public.consulta_tutor to authenticated;
-- Solo estas columnas: la fecha y el alumno los pone la base.
grant insert (aviso, permiso) on public.consulta_tutor to authenticated;

-- Total del mes entre todos, sin datos de nadie. Va aparte: así borrar un perfil no libera cupo.
create table public.uso_tutor (
    mes     date primary key,
    total   integer not null check (total >= 0)
);
alter table public.uso_tutor enable row level security;  -- sin políticas ni permisos: solo la usa el trigger

-- Topes: 15 por alumno al día y 2500 al mes entre todos (menos de US$ 10 en el peor caso).
create function public.fne_cupo_tutor()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
    v_hoy   timestamptz := date_trunc('day', now() at time zone 'America/Lima') at time zone 'America/Lima';
    v_mes   date := date_trunc('month', now() at time zone 'America/Lima')::date;
    v_total integer;
begin
    perform pg_advisory_xact_lock(20261225);  -- evita pasar el tope con consultas simultáneas
    if (select count(*) from public.consulta_tutor where id_usuario = new.id_usuario and fec_consulta >= v_hoy) >= 15 then
        raise exception 'TOPE_DIA' using errcode = 'P0001';
    end if;
    insert into public.uso_tutor as u (mes, total) values (v_mes, 1)
        on conflict (mes) do update set total = u.total + 1 returning total into v_total;
    if v_total > 2500 then
        raise exception 'TOPE_MES' using errcode = 'P0001';
    end if;
    return new;
end $$;
revoke all on function public.fne_cupo_tutor() from public;
create trigger tr_cupo before insert on public.consulta_tutor for each row execute function public.fne_cupo_tutor();
