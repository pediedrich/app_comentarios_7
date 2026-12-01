# plan_ejecucion.md — Responder a un comentario

<!-- Alumno: Diedrich Pablo Enrique -->
<!-- Documentos de referencia: specs/001-publicar-comentarios/requirement.md y specs/001-publicar-comentarios/design.md -->
<!-- Reglas de trabajo: AGENTS.md (raíz) -->
<!-- Estado: plan acordado en Plan Mode. No ejecutado. -->

## 0. Alcance del cambio

Responder a un comentario **no es una feature nueva**: ya está previsto en F-001 a través de
**CA-003**, **RN-004**, **RN-006** y **D-004**. Este plan completa esa parte de F-001.

**Regla que acota alcance (AGENTS.md, sección 2):** "Solo se implementan los features F-001
(Crear Comentarios) y F-002 (Eliminar Comentarios); no se implementan votos, notificaciones en
tiempo real, reacciones, likes".

Queda explícitamente fuera de este plan: votos/likes, notificaciones en tiempo real,
autenticación, roles, edición de comentarios, borrado propio del autor y anidación recursiva
(AGENTS.md sección 2 y `design.md` sección 4).

**Stack:** no se propone tecnología nueva. Se trabaja sobre los archivos existentes del repo
(PHP + MySQL + HTML/CSS/JS vanilla).

**Regla aplicada (AGENTS.md, sección 2):** "No nombrar tecnologías específicas en el plan de
implementación si design.md no las define". Por eso el plan se limita a los archivos que ya
existen y no introduce librerías, frameworks ni bundlers.

## 1. Huecos detectados entre la spec y el código actual

| Hueco en el código actual | Regla incumplida |
|---|---|
| La tabla `comments` no tiene `parent_id`: no hay forma de asociar una respuesta a un comentario | RN-004, RN-006, CA-003, D-004 |
| `POST` no verifica que el padre exista ni que sea principal | D-004 ("el backend verifica que el comentario referenciado sea principal y rechaza responder a otra respuesta") |
| `GET` ordena solo por `created_at DESC` | D-001 ("ordenar por fecha de creación descendente y, cuando dos registros tengan la misma fecha, por identificador descendente") y RN-001 |
| `POST` permite 1000 caracteres y usa `strlen` (bytes) | RN-003, CA-002, D-003 ("500 caracteres Unicode") |
| `POST` no maneja un body JSON inválido (warning en PHP 8) | D-003 ("el backend es la autoridad de validación") |
| `DELETE` borra cualquier comentario, tenga o no respuestas | RN-007, D-002 |

## 2. Decisiones acordadas

| Nº | Punto | Decisión | Justificación |
|---|---|---|---|
| 1 | Forma de `GET` | Lista plana con `parent_id`; el frontend agrupa | Conserva D-001 y no cambia el contrato del endpoint |
| 2 | UI de respuesta | Formulario inline por comentario principal | Un solo nivel de anidación visible, sin cambiar el formulario de alta |
| 3 | Alcance de correcciones | Se corrigen RN-003 y RN-007 en este mismo cambio | Agregar respuestas sin bloquear el borrado del padre dejaría RN-007 incumplida |
| 4 | Migración de esquema | Se actualiza `sql/schema.sql` y se agrega `sql/migration-002-respuestas.sql` | `CREATE TABLE IF NOT EXISTS` no aplica cambios en bases ya creadas |
| 5 | Contador y límite | El contador suma principales + respuestas; las respuestas también usan 500 caracteres | RN-003 no distingue tipos de comentario |

## 3. Modelo de datos

- `comments.parent_id INT NULL`.
  - Comentario principal: `parent_id` nulo.
  - Respuesta: `parent_id` con el id de un comentario principal.
  - Una respuesta nunca referencia a otra respuesta.
- `FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE RESTRICT`
  como red de seguridad en la base para RN-007; la validación de negocio igual se hace en PHP.
- Índice `idx_comments_parent (parent_id)` para el agrupado y el chequeo de RN-007.
- `author VARCHAR(100) NOT NULL` y `content TEXT NOT NULL` sin cambios.
- `created_at` sigue siendo la base del orden; el desempate es por `id`.

**Reglas aplicadas:** RN-004, RN-006, CA-003, D-004, RN-001, D-001, RN-007.

## 4. Contrato de la API (`api/comments.php`)

### 4.1 GET

- Devuelve `id, author, content, created_at, parent_id`.
- Orden: `created_at DESC, id DESC`.

**Reglas aplicadas:** RN-001, D-001.

### 4.2 POST (alta de principal o de respuesta)

1. Body JSON inválido o no-array → `400`.
2. `parent_id` es opcional. Si viene:
   - debe ser numérico;
   - el padre debe existir;
   - el padre debe tener `parent_id` nulo (ser principal).
   Si falla cualquiera → `400`/`404` con mensaje explícito.
3. `trim` de `author` y `content`.
4. `content` vacío después del `trim` → `400`.
5. `mb_strlen($content) > 500` → `400`.
6. `mb_strlen($author) > 100` → `400`.
7. Un único `INSERT (author, content, parent_id, created_at)`; se responde `success: true`
   solo después de confirmar la persistencia.

**Reglas aplicadas:** RN-003, CA-002, D-003, RN-006, D-004, CA-001, CA-003, D-005.

### 4.3 DELETE (moderación)

- `id` inválido → `400`.
- `id` inexistente → `404`.
- Si el comentario tiene respuestas (`SELECT COUNT(*) ... WHERE parent_id = ?` > 0) → `409`
  con `'No se puede eliminar un comentario con respuestas'` y **sin borrar**.
- Si no tiene respuestas → `DELETE`.

**Reglas aplicadas:** RN-007, D-002. Sin autenticación, porque `design.md` sección 4 excluye
auth y roles de la v1 y la sección 5 asume que la decisión de moderación llega desde el proceso
de moderación de la plataforma.

## 5. Frontend (`js/app.js`, `index.html`, `css/style.css`)

- `loadComments` agrupa la lista plana: principales en el orden recibido, y bajo cada principal
  sus respuestas, también de más reciente a más antiguo. Una respuesta huérfana no rompe el render.
- Tarjeta de principal: botón **Responder** que despliega un formulario inline con nombre y texto,
  más Publicar / Cancelar. Solo un formulario abierto a la vez.
- Tarjeta de respuesta: indentación visual y **sin** botón Responder.
- `POST` envía `parent_id` cuando corresponde al alta de una respuesta.
- `maxlength` y contador de caracteres como ayuda de UI, en principales y respuestas.
- Los errores del backend se muestran con `showMessage`, sin reinterpretarlos en el cliente.
- Contador del encabezado: total de principales + respuestas.
- Se mantienen `escapeHtml`, `formatDate` y `showMessage` tal como están.
- Estilos nuevos con las variables CSS existentes; indentación y borde izquierdo para el hilo.
  Sin librerías ni frameworks.

**Reglas aplicadas:** RN-001, RN-003, RN-004, D-003, D-004; alcance según AGENTS.md sección 2.

## 6. Pasos de ejecución (en orden)

| Paso | Qué se hace | Archivo | Regla aplicada |
|---|---|---|---|
| 1 | Agregar `parent_id`, índice y FK en el esquema de instalación nueva | `sql/schema.sql` | RN-006, RN-004, D-004 |
| 2 | Crear el `ALTER TABLE` para la base ya existente | `sql/migration-002-respuestas.sql` | RN-006, D-004 |
| 3 | Incluir `parent_id` y desempate `id DESC` en la consulta | `api/comments.php` | RN-001, D-001 |
| 4 | Guardia de JSON, `parent_id` opcional y validación de padre principal | `api/comments.php` | RN-006, D-004 |
| 5 | `trim`, rechazo de vacío y límite de 500 caracteres Unicode | `api/comments.php` | RN-003, CA-002, D-003 |
| 6 | Persistencia única e informe de éxito posterior a la escritura | `api/comments.php` | CA-001, CA-003, D-005 |
| 7 | Bloqueo de baja de comentarios con respuestas; `404`/`409` | `api/comments.php` | RN-007, D-002 |
| 8 | Render agrupado principal → respuestas, reciente primero | `js/app.js` | RN-001 |
| 9 | Formulario de respuesta inline solo en principales | `js/app.js`, `index.html` | RN-004, D-004 |
| 10 | Contador total, `maxlength` y estilos del hilo | `js/app.js`, `css/style.css` | RN-003 |
| 11 | Ejecutar la verificación manual de la sección 7 | — | CA-002, CA-003, RN-007 |

## 7. Criterios de prueba

No existe infraestructura de tests en el repo, por lo que la verificación es manual contra MySQL
local. No se agregan archivos de test ni dependencias.

| # | Caso | Resultado esperado | Regla |
|---|---|---|---|
| 1 | Responder a un comentario principal existente | Se crea con `parent_id` correcto | CA-003, RN-004 |
| 2 | Intentar responder a una respuesta | `400`, no se inserta | RN-004, D-004 |
| 3 | `parent_id` inexistente | `400`/`404`, no se inserta | RN-006 |
| 4 | Texto vacío o solo espacios | `400` | RN-003, CA-002 |
| 5 | 500 caracteres aceptados; 501 rechazados | `200` / `400` | RN-003, D-003 |
| 6 | Acentos y emoji cuentan como caracteres, no bytes | Mismo límite que texto simple | D-003 |
| 7 | Listado con fechas iguales | Orden estable por `id DESC` | RN-001, D-001 |
| 8 | Respuestas bajo su principal, recientes primero | Orden correcto | RN-001 |
| 9 | Borrar principal con respuestas | `409`, no borra | RN-007 |
| 10 | Borrar una respuesta | `200` | RN-007 |
| 11 | Body JSON malformado | `400` sin warning de PHP | D-003 |
| 12 | Falla el insert | `success: false`, sin registro parcial | D-005 |
| 13 | Comentario eliminado | Ya no aparece en la lista | CA-006 |

### 7.1 Criterio de evaluación verificable (EARS)

**ID del criterio:** F-RES-001 (origen: F-001/CA-001, RN-004, RN-006, D-004).

- **Requisito (evento):** CUANDO un usuario envía una respuesta indicando el comentario al que
  responde, EL SISTEMA DEBERÁ guardarla asociada a ese comentario principal y mostrarla debajo de él.
- **Requisito de rechazo (no deseado):** SI el comentario indicado es una respuesta o no existe,
  ENTONCES EL SISTEMA DEBERÁ rechazar el alta sin guardar nada.
- **Verificación:**
  - Crear un principal y responderlo: la respuesta aparece bajo ese principal con su referencia al padre.
  - Intentar responder a una respuesta: se rechaza y no se crea.
  - Texto vacío o de más de 500 caracteres: se rechaza.
- **Resultado:** pasa en la iteración 2.

**Reglas aplicadas:** RN-004, RN-006, CA-003 y D-004 para el vínculo con el padre; RN-003 y D-003
para el texto.

## 8. Riesgos

- `schema.sql` usa `CREATE TABLE IF NOT EXISTS`: en bases ya creadas no aplica el cambio. Por eso
  el archivo de migración del paso 2.
- `maxlength` del navegador cuenta unidades UTF-16; con emoji puede diferir de `mb_strlen`.
  No es un defecto: el backend es la autoridad (D-003).
- El endpoint `DELETE` queda sin autenticación: es consecuencia de `design.md` secciones 4 y 5,
  no se resuelve en este cambio.
- Si una respuesta quedara huérfana por una manipulación directa de la base, el frontend no la
  muestra; el backend no la considera principal porque su `parent_id` no es nulo.

## 9. Supuestos

1. `author` sigue siendo obligatorio también en respuestas.
2. Borrar una respuesta está permitido; RN-007 solo bloquea principales con respuestas.
3. Códigos: `400` validación, `404` id inexistente, `409` regla RN-007. El cuerpo de error
   mantiene `success: false` + `error`, como el resto de la API.
4. `content` sigue siendo `TEXT`; el límite de 500 lo controla el backend.
5. No se agregan endpoints nuevos, archivos de test ni dependencias.
6. Los 3 comentarios de ejemplo de `schema.sql` quedan como principales, sin respuestas inventadas.

## 10. Fuera de alcance

- Votos, "me gusta" u otras reacciones.
- Notificaciones en tiempo real.
- Autenticación de usuarios y gestión de roles (incluido el rol de moderador).
- Edición de comentarios.
- Borrado propio del autor y ventana de cinco minutos.
- Anidación recursiva de respuestas.

**Regla aplicada:** AGENTS.md sección 2 ("No agregar funcionalidades fuera de las features
definidas en requirement.md", "No incorporar edición propia, autenticación de usuarios ni borrado
propio del autor") y `design.md` sección 4.
