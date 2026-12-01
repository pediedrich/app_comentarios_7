---
name: Eliminar comentarios
description: Verifica la baja de comentarios como decisión de moderación, sin borrado del autor ni ventana de tiempo, y bloquea los comentarios que tienen respuestas. Úsala al modificar deleteComment o la forma de solicitar una baja.
---

# Eliminar comentarios

## Cuándo aplicar

- Se modifica `deleteComment()` en `api/comments.php`.
- Cambia la forma en que se solicita o se confirma una baja.
- Hay que auditar que una eliminación no rompe un hilo de respuestas.

## Pasos

1. Leer `deleteComment()` y confirmar en la base la restricción de borrado sobre la relación con el comentario padre.
2. **Identificador.** Rechazar un `id` ausente o no numérico con 400; si no existe, responder 404 sin borrar nada.
3. **Decisión de moderación.** Rige: «La eliminación es una decisión de moderación y no corresponde al borrado propio del autor ni está limitada a una ventana de cinco minutos». Rige: «Un comentario puede eliminarse sin una ventana de tiempo limitada después de su publicación». No agregar control por autor, tiempo transcurrido ni autenticación: la decisión proviene del proceso de moderación de la plataforma.
4. **Comentarios con respuestas.** Rige: «Un comentario no puede ser eliminado si tiene respuestas». Contar los hijos con `SELECT COUNT(*) FROM comments WHERE parent_id = ?` antes de borrar. Si hay, responder 409 con mensaje explícito y no ejecutar el `DELETE`. La restricción de la base es la última red, no la única defensa.
5. **Baja.** Si no hay respuestas, ejecutar el `DELETE` e informar éxito solo después de confirmar la escritura.
6. **Resultado.** Rige: «Una vez eliminado, el comentario ya no debe mostrarse en la lista de comentarios». Confirmar con una consulta de solo lectura que el registro desapareció y que no quedaron respuestas huérfanas.

## Criterio de salida

- Ejecutados: borrar una respuesta, borrar un principal sin respuestas, borrar un principal con respuestas (409, sin cambios), `id` inexistente (404) e `id` inválido (400).
- Verificado en la base que el comentario rechazado sigue y el aceptado ya no aparece.
- Sin implementación de borrado propio, ventana de cinco minutos ni autenticación.

## Cuándo NO aplicar

- Creación de comentarios o respuestas: corresponde a otra skill.
- Lectura, orden o render de la lista de comentarios.
- Cambios de alcance, roles o permisos de moderación: no forman parte de esta versión.
