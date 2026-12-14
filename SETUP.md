# Plataforma de eventos: puesta en marcha

Rama: `platform`. El sitio actual (`/[nombre]`, Andrea & Steven) sigue funcionando sin Supabase.
Todo lo nuevo se enciende cuando existen las variables de entorno de Supabase.

## 1. Crear el proyecto en Supabase
1. En supabase.com crea un proyecto (región cercana, p. ej. East US).
2. Abre **SQL Editor**, pega todo `supabase/migrations/0001_init.sql` y ejecútalo.
   Crea las tablas, las reglas de acceso (RLS), las funciones públicas y el evento `andreasteven` (tipo boda, sin dueño todavía).

## 2. Crear tu usuario del panel
1. **Authentication → Users → Add user**: tu correo y una contraseña (la eliges tú).
2. **Authentication → URL Configuration**: en *Redirect URLs* agrega `https://TU-DOMINIO/panel/auth/callback` (y `http://localhost:3000/panel/auth/callback` si pruebas local). Solo hace falta para entrar con link por correo.
3. Asigna el evento de Andrea y Steven a tu usuario (SQL Editor):
   ```sql
   update public.events set owner_id = (select id from auth.users where email = 'TU_CORREO')
   where username = 'andreasteven';
   ```

## 3. Variables de entorno (Vercel → Settings → Environment Variables, y `.env.local`)
| Variable | Dónde está |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → service_role (secreta, solo en Vercel; hoy el código no la usa, queda reservada) |

Después haz *Redeploy*.

## 4. Cómo se usa
- Panel: `/panel` (login con correo y contraseña, o link por correo).
- Crear evento: primero se elige el **tipo** y las etiquetas se adaptan (Los novios, Festejado/a, Quinceañera, Empresa…).
- Cada invitado tiene un link `/@usuario/CÓDIGO` (código de 8 caracteres; en la base cada invitado tiene además su UUID). El nombre sale de la lista, con tildes.
- Lista de invitados: copiar link, botón de WhatsApp (mensaje prellenado según su idioma; si el teléfono tiene 8 dígitos se le antepone 506), abierto/sin abrir, última visita, calendario.
- Importar: Excel o CSV con columnas `nombre`, `idioma` (es/en) y `telefono` (opcional).
- Una "visita" se cuenta cuando el invitado abre la invitación en su navegador (no cuando WhatsApp genera la vista previa del link).

## 5. Tipos de evento y textos
- Tipos: boda, cumpleanos, quince, bautizo, baby_shower, graduacion, corporativo, otro (`lib/tipos.ts`).
- `anfitriones` es texto libre: `Andrea & Steven`, `Sofía`, `Acme`. Con `&`, `y`, `and` o comas se trata como plural ("tienen algo que contarte"); si no, singular ("tiene…", "Te espero").
- `titulo` (opcional) reemplaza la frase grande de la tarjeta ("Nos casamos", "¡Vamos a celebrar!"…).
- Textos por tipo en `lib/i18n.ts`, objeto `DICT` (es/en): hoy hay **boda**, **cumpleanos** y **otro** (neutro). Quince, bautizo, baby shower, graduación y corporativo usan el neutro hasta que agregues su entrada: copia la de `cumpleanos`, cambia los textos y añade el tipo en `clave()`.
- Monograma: iniciales de `anfitriones` ("A & S", o solo "S" si es una persona).

## 6. Colores del sobre y el sello
- Se eligen en el panel (Olivo/Arena/Burdeos/Azul/Terracota; Dorado/Plata/Oro rosa/Bronce; o cualquier color) y se guardan en `color_sobre` / `color_sello`. Vacío = foto original.
- Se aplican en la invitación recoloreando las fotos en el navegador (`lib/recolor.ts`: color destino × luminancia de cada píxel). `color_acento` existe en la base pero **todavía no se aplica** a los textos dorados (pendiente).

## Qué no se pudo probar sin un Supabase real
Se probó con servidores simulados: rutas públicas, registro de visitas, recoloreado, y el panel con sesión simulada. **No** se probó: login real, link por correo, escritura en la base (crear evento, agregar, importar, borrar), ni que las políticas RLS se comporten como se espera. Prueba todo eso la primera vez que conectes Supabase.

## Notas
- `xlsx` (0.18.5) corre solo en tu navegador para leer tu propio archivo; tiene avisos de seguridad en npm que aplican a archivos no confiables.
- Dominio: al comprar `saveourdate.io`, pon `NEXT_PUBLIC_SITE_URL=https://saveourdate.io` en Vercel.
- `/@usuario/CÓDIGO` funciona por una reescritura en `middleware.ts` (la carpeta `@` de Next es un slot, no una ruta).
- `app/page.tsx` (raíz) sigue siendo la invitación de Andrea y Steven: la landing nueva la reemplazará.
