# Plan de orquestación — Semana 9

<!-- Alumno: Diedrich Pablo Enrique -->
<!-- Tarea real: cerrar la eliminación de comentarios (F-002) con dos frentes independientes. -->

## 1. Tarea y IDs

Cerrar F-002: llevar la eliminación de comentarios a la interfaz y verificar que la baja
respete la decisión de moderación, sin borrado propio, sin ventana de tiempo y sin borrar
comentarios que tengan respuestas.

| ID | Tipo | Qué exige |
|---|---|---|
| F-002 | funcional | Eliminar comentarios |
| CA-004 | funcional | La eliminación es una decisión de moderación |
| CA-006 | funcional | El comentario eliminado ya no se muestra en la lista |
| RN-007 | funcional | No se elimina un comentario si tiene respuestas |
| D-002 | no funcional | Sin borrado propio ni ventana de cinco minutos; no se agrega autenticación |

## 2. Prueba de independencia

| Pregunta | Respuesta |
|---|---|
| ¿B necesita leer el resultado a medio hacer de A? | No. B prueba contra la dirección de baja que ya existe. |
| ¿Comparten un archivo o un contrato crítico? | No. Escriben en archivos distintos; la dirección de baja se congela antes de arrancar. |
| ¿Cada uno tiene una salida verificable por separado? | Sí. A se prueba en el navegador; B se prueba con la API y una consulta de solo lectura. |

**Justificación.** A toca `index.html`, `js/app.js` y `css/style.css`: botón, confirmación y
actualización de la lista. B toca `api/comments.php`: identificador, rechazo por respuestas y
baja efectiva. No se pisan porque uno escribe en la pantalla y el otro en el servidor. La
dirección de baja y el formato de la respuesta quedan congelados: los dos los reciben como
dato, ninguno los redefine.

## 3. Workers

### Worker A — «Pantalla de baja»

| Campo | Valor |
|---|---|
| Rama | `feature/f002-baja-ui` |
| Worktree | `C:\xampp\htdocs\_worktrees\comentarios-ui` |
| Alcance | `index.html`, `js/app.js`, `css/style.css` |
| IDs | CA-004, CA-006 |
| Contrato | `CONTRATO.md` en su worktree |
| Criterio de listo | Publicar y borrar desde la pantalla; el comentario desaparece sin recargar. Con respuestas, aviso y el comentario sigue. |
| Detenerse si | Necesita tocar `api/comments.php`, cambiar la dirección de baja o el formato de la respuesta, o aparece una regla de permisos nueva. |

### Worker B — «Baja segura»

| Campo | Valor |
|---|---|
| Rama | `feature/f002-baja-reglas` |
| Worktree | `C:\xampp\htdocs\_worktrees\comentarios-baja` |
| Alcance | `api/comments.php` (`deleteComment()`) |
| IDs | F-002, RN-007, D-002, CA-004 |
| Contrato | `CONTRATO.md` en su worktree |
| Criterio de listo | Los cuatro casos de baja dan el resultado esperado y la base lo confirma. |
| Detenerse si | Necesita tocar la pantalla, el esquema o cambiar el formato de la respuesta, o entra autenticación/roles. |

## 4. Ramas y worktrees

Comandos ejecutados (desde la raíz del repo):

```powershell
New-Item -ItemType Directory -Force "C:\xampp\htdocs\_worktrees"
git worktree add -b feature/f002-baja-ui "C:\xampp\htdocs\_worktrees\comentarios-ui" HEAD
git worktree add -b feature/f002-baja-reglas "C:\xampp\htdocs\_worktrees\comentarios-baja" HEAD
```

Estado verificado:

```text
C:/xampp/htdocs/Sprint-de-Vibe-Coding-Fallido  499a050 [main]
C:/xampp/htdocs/_worktrees/comentarios-baja    499a050 [feature/f002-baja-reglas]
C:/xampp/htdocs/_worktrees/comentarios-ui      499a050 [feature/f002-baja-ui]
```

## 5. Contratos

Cada worker tiene un `CONTRATO.md` en la raíz de su worktree, con seis partes: alcance,
entregables, qué no puede tocar, criterio de listo, cuándo detenerse y datos de prueba.

Regla común: **la dirección de baja y el formato de la respuesta no se tocan**. Si un worker
cree que necesita cambiarlos, se detiene y consulta.

## 6. Punto de integración y gate

Se integra en una rama propia, no directo en `main`:

```powershell
git switch -c integracion/f002 main
git merge --no-ff feature/f002-baja-reglas
git merge --no-ff feature/f002-baja-ui
```

Orden: primero el servidor (B), después la pantalla (A). Así, cuando A se prueba, la baja ya
funciona.

**Quién revisa.** El responsable de `main`, que no trabajó en ninguno de los dos worktrees.
Los workers no aprueban su propio trabajo: entregan rama, contrato cumplido y evidencia.

**Si los criterios chocan.** Se frena el merge. Ante cualquier duda gana la spec, y `design.md`
prevalece sobre `requirement.md`. Si el choque obliga a cambiar la dirección de baja o el
formato de la respuesta, es un cambio de contrato: se actualizan los dos `CONTRATO.md`, se
avisa a ambos workers y se rehace la rama afectada. No se resuelve sobre la rama de
integración. Si el choque no se puede resolver dentro del alcance, se escala y se registra
como desvío.

### Gate de integración

No se pasa a `main` hasta que todo esto dé bien:

- [ ] `git status` limpio en la rama de integración.
- [ ] Los archivos tocados son solo los del alcance: `index.html`, `js/app.js`,
      `css/style.css`, `api/comments.php`.
- [ ] La dirección de baja y el formato de la respuesta no cambiaron.
- [ ] Baja de una respuesta: se borra y desaparece de la lista.
- [ ] Baja de un principal sin respuestas: se borra y desaparece.
- [ ] Baja de un principal con respuestas: aviso en pantalla, 409 en la API y sigue en la base.
- [ ] `id` inexistente: aviso, sin borrar nada.
- [ ] Cancelar la confirmación: no pasa nada.
- [ ] Alta y respuesta siguen funcionando (regresión de F-001).
- [ ] Sin errores en la consola del navegador ni en el log de PHP.

Si falla un punto: se corrige en la rama del worker que corresponda, se vuelve a integrar y se
repite el gate completo. No se arregla "en caliente" sobre la rama de integración.

### Prueba de humo (5 minutos)

1. Publicar un comentario principal.
2. Responderlo.
3. Borrar la respuesta: desaparece.
4. Intentar borrar el principal: aparece el aviso y el comentario sigue.
5. Borrar un principal sin respuestas: desaparece.
6. Recargar: el orden y el contador coinciden con lo que se ve.

## 7. Riesgos y notas

- **Base compartida.** Los dos worktrees usan la misma base. Cada worker usa filas propias y
  anota los `id`; no se borran datos del otro.
- **Punto de partida.** Las ramas nacen del commit `499a050`. Los cambios sin commitear de la
  raíz (skills y `AGENTS.md` de esta semana) no viajan a los worktrees. No afectan esta tarea.
- **XAMPP.** Cada worktree se puede abrir desde el navegador en
  `http://localhost/_worktrees/comentarios-ui/` y `http://localhost/_worktrees/comentarios-baja/`.
- **Sin solapamiento de archivos**: el único riesgo de conflicto sería que A tocara
  `api/comments.php`, y eso está prohibido por contrato.
- **Botón visible en comentarios con respuestas.** Decisión: se muestra siempre y el servidor
  rechaza. Si la pantalla lo ocultara, la regla de no borrar con respuestas quedaría sin
  ejercitarse desde la interfaz.
- **Mensaje de error.** La pantalla muestra el texto que manda el servidor; no lo reescribe.
  Así, si el mensaje cambia, la interfaz no queda desactualizada.
- **Baja de respuestas.** Se permite. Solo se bloquea el comentario principal que tiene
  respuestas; una respuesta se puede borrar aunque esté dentro de un hilo.

## 8. Estado

- [x] Tarea elegida y justificada.
- [x] Prueba de independencia respondida.
- [x] Ramas y worktrees creados.
- [x] Contratos escritos en cada worktree.
- [ ] Ejecución de los workers.
- [ ] Gate de integración.
