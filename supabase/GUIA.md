# Guía: conectar el acceso para clientes con Supabase

Supabase es el servicio gratuito que guarda los clientes, las obras y las contraseñas. El sitio sigue en GitHub Pages; solo le pide los datos a Supabase.

Se hace una sola vez y lleva unos 15 minutos.

## 1. Crear el proyecto

1. Entrá a [supabase.com](https://supabase.com) y creá una cuenta gratis.
2. Tocá **New project**. Nombre: `norte-estudio`. Región: la más cercana (por ejemplo São Paulo).
3. Te pide una contraseña para la base: inventá una, guardala en un lugar seguro y **no la pegues en ningún lado del sitio ni del chat**.

## 2. Crear las tablas y las reglas

1. En el menú de la izquierda, entrá a **SQL Editor** y tocá **New query**.
2. Copiá todo el contenido de `supabase/esquema.sql`, pegalo y tocá **Run**.
3. Tiene que decir *Success*.

## 3. Ajustar el ingreso por correo

En **Authentication > Sign In / Providers > Email**:

- Desactivá **Confirm email**. Los clientes de prueba tienen correos inventados y no podrían confirmarlos.
- Dejá activado **Allow new users to sign up**: el panel lo usa para crear clientes.

## 4. Crear tu usuario de administrador

1. En **Authentication > Users**, tocá **Add user > Create new user**.
2. Poné tu correo y una contraseña, y marcá **Auto Confirm User**.
3. Volvé a **SQL Editor**, pegá esto cambiando el correo por el tuyo y tocá **Run**:

   ```sql
   update public.perfiles set es_admin = true where correo = 'tu-correo@ejemplo.com';
   ```

## 5. Conectar el sitio

En **Project Settings > API Keys** vas a ver dos datos:

- **Project URL** (algo como `https://abcdefghijk.supabase.co`).
- **Publishable key** (empieza con `sb_publishable_`).

Esos dos son públicos por diseño: pueden ir en el sitio sin problema. Pasáselos a Claude en el chat o pegalos al principio de `js/main.js`.

**Nunca** compartas ni pegues la **secret key** (o `service_role`) ni la contraseña de la base: esas sí dan control total.

## Qué protege y qué no

- Cada cliente ve solo sus obras. Solo vos podés crear, editar o borrar. Esto lo controla la base, no el navegador, así que no se puede saltear tocando el código de la página.
- Como el registro está abierto (lo usa el panel), alguien que sepa cómo podría crearse una cuenta, pero no vería nada: entra sin obras y sin permisos.
- Por ahora los clientes no pueden cambiar su contraseña ni recuperarla: se la das vos al crearlos.
- Es un sitio de práctica: cargá solo clientes y obras inventados.
