Trabajo terminado
Archivos tocados
- api/comments.php → únicamente deleteComment() (18 líneas agregadas, 5 quitadas).
- CONTRATO.md quedó sin trackear, no lo commiteé.
No toqué index.html, js/app.js, css/style.css, sql/schema.sql, migraciones ni nada de autenticación/roles.
Qué encontré y qué corregí
La base ya traía el bloqueo por respuestas, el 404 y el 409. El hueco real estaba en la validación del id: usaba is_numeric() + casteo, así que ?id=11.9 se convertía en 11 y borraba el comentario 11. Lo cambié a entero positivo estricto (ctype_digit, rechaza 11.9, 1e3, +1, -1, arrays, 0). Agregué además captura del error 1451 de la FK como red de seguridad: si aparece una respuesta entre el conteo y el DELETE, devuelve 409 en vez de un 500.
Cómo probé el criterio de listo
Contra la API real (http://localhost/_worktrees/comentarios-baja/api/comments.php) con Apache y MySQL de XAMPP, creando filas propias con author = 'worker-baja'.
Caso	Resultado
id ausente	400 {"success":false,"error":"ID inválido"}
id=abc	400
id=11.9	400, y el comentario 11 siguió existiendo
id=1e3	400
id=0	400
id=999999 inexistente	404 El comentario no existe
id=12 con respuesta 13	409 No se puede eliminar un comentario con respuestas
id=11 sin respuestas	200 {"success":true}
Borrar respuesta 17 y luego su principal 16	200 y 200
Verificación en la base con mysql:
- El comentario 11 ya no existe y el GET no lo devuelve.
- Los comentarios 12 y 13 siguen presentes y el GET los devuelve.
- Los casos rechazados (14, 15) también siguen intactos.
php -l api/comments.php sin errores. El formato de respuesta no cambió: misma URL DELETE ...?id= y mismo {success:true} / {success:false,error}.
IDs usados
- 7 — alta de prueba inicial (queda).
- 11 — principal sin respuestas (borrado, caso aceptado).
- 12 — principal con respuesta (queda).
- 13 — respuesta a 12 (queda).
- 14 — principal para id inválido (queda).
- 15 — principal para id inexistente (queda).
- 16 y 17 — prueba extra de borrado de respuesta y luego del principal (ambos borrados).
Commit
- Rama: feature/f002-baja-reglas
- Commit: 33b44be — F-002/RN-007/D-002: validar id entero y bloquear baja con respuestas
No me encontré con ningún caso que el contrato prohíba tocar, así que no hubo que detenerse.