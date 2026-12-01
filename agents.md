# Registro de configuración y despliegue — App de Comentarios

<!-- Alumno: Diedrich Pablo Enrique -->
<!-- Herramienta usada: se completa en la sección 1. -->

## 1. Herramienta y modo de trabajo

- Herramienta: OpenCode (model:Big Pickle)
- Modo para planificar: Build
- Modo para ejecutar: Build
- En qué momento cambiaste de modo y por qué: Hasta el momento cambie de modo, todo fue construido con el mismo modo.

## 2. agents.md destilado   

### Reglas
- Los comentarios se muestran ordenados cronológicamente, del más reciente al más antiguo (origen: RN-001)
- El campo de texto del comentario no puede enviarse vacío y tiene un límite máximo de 500 caracteres (origen: RN-003)
- Los usuarios pueden responder directamente a un comentario existente con un nivel de anidación (origen: RN-004)
- Toda respuesta pertenece siempre a un comentario (origen: RN-006)
- La eliminación es una decisión de moderación y no corresponde al borrado propio del autor ni está limitada a una ventana de cinco minutos (origen: D-002)
- Permitir la eliminación solo si el comentario no tiene respuestas (origen: RN-007)
- El backend es la autoridad de validación del texto: recorta espacios iniciales y finales, rechaza texto vacío y limita el contenido a 500 caracteres Unicode (origen: D-003)
- Una respuesta siempre referencia al comentario principal y no puede responder a otra respuesta (origen: D-004)
- Toda solicitud de alta se persiste como una unidad atómica: solo se informa éxito después de confirmar la persistencia (origen: D-005)

### Regla que acota alcance

- Solo se implementan los features F-001 (Crear Comentarios) y F-002 (Eliminar Comentarios); no se implementan votos, notificaciones en tiempo real, reacciones, likes, (origen: F-001, F-002, sección 4 de design.md)
- Las reglas de creación, respuesta y consulta se aplican a los módulos de comentarios principales, respuestas y consulta/orden. La eliminación se aplica exclusivamente al módulo de moderación (origen: sección 3 de design.md)
- Las reglas técnicas anteriores no deben extenderse a módulos ajenos a comentarios, respuestas, consulta ni moderación.

### Lo que le pediste al agente que NO haga

- No agregar funcionalidades fuera de las features definidas en requirement.md (origen: F-001, F-002)
- No incorporar edición propia, autenticación de usuarios ni borrado propio del autor, ya que quedan fuera del alcance técnico vigente (origen: D-002, sección 4 de design.md)
- No nombrar tecnologías específicas en el plan de implementación si design.md no las define (origen: design.md, sección 1)
- No resolver las dudas técnicas pendientes sin consultar primero (origen: design.md, sección 5)

## 3. Prompt de Plan Mode

<!-- Tu encargo, con referencias explícitas a los documentos y al formato esperado. -->
```
Leer app_comentarios/specs/001-publicar-comentarios/requirement.md y app_comentarios/specs/001-publicar-comentarios/design.md.
Como design.md prevalece sobre requirement.md ante cualquier discrepancia,
con base en los criterios de aceptación vigentes, las reglas de negocio RN-001/007
y las decisiones D-001/005,
generar un plan de implementación con: stack tecnológico propuesto, modelo de datos,
endpoints de API, pasos de andamiaje y criterios de prueba. Entregar el plan en markdown
con referencias explícitas a cada ID de requisito y decisión.
```

## 4. Revisión del plan

<!-- Tus correcciones. Para cada una: qué pediste cambiar, por qué y qué cambió. -->
### Corrección 1
- Pedí cambiar: eliminar del alcance operativo cualquier edición propia o borrado propio del autor, y dejar la eliminación bajo decisión de moderación.
- Motivo: atento al alcance del contrato de la primer etapa.-
- Resultado: se adoptó D-002 como decisión vigente y se dejó RN-007 como única restricción de borrado asociada a respuestas.

### Corrección 2
- Pedí cambiar: idem a la corrección 1.
- Motivo: idem.
- Resultado: sin cambios pendientes por ahora.

### Corrección 3
- Pedí cambiar: idem a la corrección 1.
- Motivo: idem.
- Resultado: sin cambios pendientes por ahora.

## 5. Ejecución del andamiaje

<!-- Qué archivos o módulos quedaron tras ejecutar el plan revisado. Estructura, no lógica. -->
### Documentos
- `specs/001-publicar-comentarios/requirement.md` — requisitos, features y criterios de aceptación.
- `specs/001-publicar-comentarios/design.md` — arquitectura general, ADR, módulos, fuera de alcance y supuestos.
- `plan_ejecucion.md` — plan aprobado para agregar respuestas, con pasos, reglas citadas y criterios de prueba.
- `AGENTS.md` — este registro de configuración y despliegue.

### Código y datos
- `index.html` — formulario de alta y contenedor de la lista de comentarios.
- `api/comments.php` — API REST; agrupa el módulo de comentarios principales, el de respuestas, el de moderación y el de consulta y orden.
- `js/app.js` — render de la lista, formulario de respuesta inline y llamadas a la API.
- `css/style.css` — estilos nativos, incluido el hilo de respuestas.
- `sql/schema.sql` — creación de la base y de la tabla `comments` con `parent_id`.
- `sql/migration-002-respuestas.sql` — migración de `parent_id` para bases ya creadas.
- `config.php` — credenciales de la base.

### Módulos del diseño y dónde quedaron
- Módulo de comentarios principales → `createComment()` en `api/comments.php`, cuando la solicitud no envía `parent_id`.
- Módulo de respuestas → `createComment()` en `api/comments.php`, cuando la solicitud envía `parent_id` y el destino es un comentario principal.
- Módulo de moderación → `deleteComment()` en `api/comments.php`, con bloqueo de la baja si el comentario tiene respuestas.
- Módulo de consulta y orden → `getComments()` en `api/comments.php` y `loadComments()` en `js/app.js`.

### Desvíos entre el plan revisado y lo que se generó

- La primera etapa no había generado código ejecutable; la implementación de F-001 se hizo después, a partir de `plan_ejecucion.md`.
- Se corrigieron en el mismo cambio dos incumplimientos previos del código: el límite de texto (1000 bytes → 500 caracteres Unicode, RN-003, D-003) y la baja de comentarios con respuestas (RN-007, D-002).
- Se agregó `sql/migration-002-respuestas.sql`, no previsto en el diseño: `schema.sql` usa `CREATE TABLE IF NOT EXISTS` y no modifica bases ya creadas.
- No se implementó interfaz de borrado: la eliminación queda como operación de moderación sobre la API, sin autenticación, según `design.md` secciones 4 y 5.
- La verificación manual quedó pendiente de ejecución con MySQL en marcha; la validación estática de PHP y JS no reportó errores.

## 6. Contraste con el sprint de la Semana 1

<!-- Volvé a tu experiencia de la Semana 1 y nombrá problemas concretos. -->
- Problema que pasó en la Semana 1: Codigo creado por conocimiento propio y lenguaje a eleccion del modelo
- Regla que lo habría evitado: No alucinar. Siempre preguntarme ante alguna duda o falta de contexto.
- Evidencia de que hoy funciona: Contexto amplio y limitaciones/reglas.

## 7. Conclusión

<!-- Dos o tres frases. ¿Qué cambia concretamente en tu próxima tarea con el agente? -->
- En la próxima tarea, partiré de los documentos ya definidos (requirement.md y design.md) para pedir al agente un plan de implementación con stack, modelo de datos y endpoints, en lugar de empezar desde cero.
- Cualquier duda o ajuste se consultará juntos y se irá completando punto a punto según avancemos.