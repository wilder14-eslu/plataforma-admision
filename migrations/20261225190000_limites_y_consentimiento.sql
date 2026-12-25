/*
Descripción breve : Registra el consentimiento y limita las filas por alumno
Input             : Tablas de 20261225180000_tablas_iniciales.sql
Output            : 2 columnas en perfil, 1 función y 6 triggers
Creado por        : Alex Espinoza
Fec Creación      : 25/12/2026
Fec Actualización : 25/12/2026
Responsable       : Alex Espinoza
Motivo            : Una sola cuenta no debe poder llenar la base de 1 GB (Amplify pausa el servicio al llegar al límite)
*/

alter table public.perfil
    add column consentimiento      text not null default '2026-12-25' check (char_length(consentimiento) <= 20),  -- versión aceptada
    add column fec_consentimiento  timestamptz not null default now();

-- Cuenta las filas del alumno antes de insertar. Parámetro: máximo por alumno.
create function public.fne_limitar_filas()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
    v_total bigint;
begin
    execute format('select count(*) from public.%I where id_usuario = $1', tg_table_name) into v_total using new.id_usuario;
    if v_total >= tg_argv[0]::int then
        raise exception 'Llegaste al máximo de registros de este tipo' using errcode = 'P0001';
    end if;
    return new;
end $$;
revoke all on function public.fne_limitar_filas() from public;

create trigger tr_limite before insert on public.simulacro     for each row execute function public.fne_limitar_filas(1500);
create trigger tr_limite before insert on public.nota          for each row execute function public.fne_limitar_filas(300);
create trigger tr_limite before insert on public.reporte_error for each row execute function public.fne_limitar_filas(100);
create trigger tr_limite before insert on public.lectura       for each row execute function public.fne_limitar_filas(200);
create trigger tr_limite before insert on public.sesion_plan   for each row execute function public.fne_limitar_filas(1500);

alter table public.favorito add check (id_pregunta between 1 and 20000);
create trigger tr_limite before insert on public.favorito      for each row execute function public.fne_limitar_filas(1000);
