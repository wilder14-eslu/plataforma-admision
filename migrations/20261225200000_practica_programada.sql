/*
Descripción breve : Guarda las prácticas que cada alumno programa por curso, fecha y hora
Input             : Tablas y función de las dos migraciones anteriores
Output            : 1 tabla con reglas de acceso por alumno y límite de filas
Creado por        : Alex Espinoza
Fec Creación      : 25/12/2026
Fec Actualización : 25/12/2026
Responsable       : Alex Espinoza
Motivo            : Práctica diaria con el bot
*/

-- No lleva columna de "hecha": al terminar se guarda en simulacro con id_cliente = id_practica.
create table public.practica_programada (
    id_practica     uuid not null,
    id_usuario      text not null default auth.uid() references public.perfil on delete cascade,
    tipo            text not null check (tipo in ('UNASAM', 'BECA18')),
    cursos          text[] not null check (cardinality(cursos) between 1 and 14 and char_length(array_to_string(cursos, '')) <= 400),
    tema            text check (char_length(tema) <= 80),
    fecha           date not null,
    hora            time not null,                           -- hora local del alumno
    cantidad        smallint not null check (cantidad between 1 and 20),
    primary key (id_usuario, id_practica)
);

alter table public.practica_programada enable row level security;
create policy ver_propio    on public.practica_programada for select to authenticated using ((select auth.uid()) = id_usuario);
create policy crear_propio  on public.practica_programada for insert to authenticated with check ((select auth.uid()) = id_usuario);
create policy borrar_propio on public.practica_programada for delete to authenticated using ((select auth.uid()) = id_usuario);
grant select, insert, delete on public.practica_programada to authenticated;

create trigger tr_limite before insert on public.practica_programada for each row execute function public.fne_limitar_filas(400);
