-- Norte Estudio · base de datos del acceso para clientes
-- Pegar completo en Supabase > SQL Editor y ejecutar una sola vez.
--
-- Reglas que impone la base (no el navegador):
--   * Cada cliente solo puede leer su propio perfil y sus propias obras.
--   * Solo un perfil marcado como administrador puede ver a todos los
--     clientes y cargar, editar o borrar obras.
--   * Nadie puede marcarse a sí mismo como administrador desde el sitio.

-- ---------- Tablas ----------
create table public.perfiles (
  id        uuid primary key references auth.users (id) on delete cascade,
  nombre    text not null default '',
  correo    text not null default '',
  es_admin  boolean not null default false
);

create table public.obras (
  id               bigint generated always as identity primary key,
  cliente_id       uuid not null references public.perfiles (id) on delete cascade,
  nombre           text not null check (char_length(nombre) between 2 and 120),
  etapa            text not null default 'Anteproyecto'
                   check (etapa in ('Anteproyecto', 'Proyecto', 'Permisos', 'Obra', 'Terminaciones', 'Entregada')),
  notas            text not null default '' check (char_length(notas) <= 2000),
  proxima_entrega  date,
  actualizado      timestamptz not null default now()
);

create index obras_cliente_id_idx on public.obras (cliente_id);

-- ---------- ¿Quien pide es administrador? ----------
create function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.es_admin from public.perfiles p where p.id = auth.uid()), false);
$$;

-- ---------- Perfil automático al crear una cuenta ----------
create function public.crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre, correo)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nombre', ''), coalesce(new.email, ''));
  return new;
end;
$$;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil();

-- ---------- Seguridad por fila ----------
alter table public.perfiles enable row level security;
alter table public.obras    enable row level security;

create policy "Ver mi perfil o, si soy admin, todos"
  on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or (select public.es_admin()));

create policy "Ver mis obras o, si soy admin, todas"
  on public.obras for select to authenticated
  using (cliente_id = (select auth.uid()) or (select public.es_admin()));

create policy "Solo admin carga obras"
  on public.obras for insert to authenticated
  with check ((select public.es_admin()));

create policy "Solo admin edita obras"
  on public.obras for update to authenticated
  using ((select public.es_admin()))
  with check ((select public.es_admin()));

create policy "Solo admin borra obras"
  on public.obras for delete to authenticated
  using ((select public.es_admin()));

-- ---------- Permisos de la API ----------
-- Los visitantes sin sesión no ven nada. Los usuarios con sesión pasan
-- por las reglas de arriba. Nadie puede cambiar perfiles desde el sitio.
revoke all on public.perfiles from anon, authenticated;
revoke all on public.obras    from anon, authenticated;
grant select                          on public.perfiles to authenticated;
grant select, insert, update, delete  on public.obras    to authenticated;

revoke execute on function public.es_admin()     from public, anon;
grant  execute on function public.es_admin()     to authenticated;
