Listo. Trabajé solo dentro del alcance del contrato y no toqué nada del servidor.
Archivos tocados
- js/app.js — botón Eliminar en cada tarjeta (comentarios principales y respuestas), confirmación previa, llamada a la baja existente DELETE api/comments.php?id=…, baja de la tarjeta de la lista y recálculo del contador sin recargar; si el servidor rechaza, muestra el mensaje y deja el comentario.
- css/style.css — fila .comment-actions y ajuste de .btn-delete reutilizando las variables de color existentes (sin librerías).
- index.html — sin cambios: no hizo falta.
Cómo probé el criterio de listo
Usé Edge headless vía CDP contra el XAMPP local (http://localhost/_worktrees/comentarios-ui/index.html), con filas propias creadas por la API. Resultado: 14/14 comprobaciones OK.
- Botón "Eliminar" presente en cada comentario (10 tarjetas → 10 botones).
- El aviso de confirmación aparece antes de borrar.
- Cancelar: el comentario sigue y el contador no cambia.
- Aceptar en un comentario sin respuestas: desaparece de la lista sin recargar (10 → 9) y el contador pasa a (9), con mensaje de éxito.
- Comentario con respuestas: aparece "No se puede eliminar un comentario con respuestas", el comentario y su respuesta siguen en su lugar.
- Sin errores en la consola del navegador.
- Verificado además contra la API: el borrado persiste en el servidor.
Datos de prueba: creé y borré mis filas id 8 (principal borrada desde la UI), 9 y 10 (principal con respuesta y su respuesta, limpiadas al terminar). No toqué las filas de worker-baja ni las existentes.
Commit
Rama feature/f002-baja-ui, commit 4e3007b:
feat(f002): boton Eliminar con confirmacion en la lista (CA-004, CA-006)
CONTRATO.md quedó sin versionar (no es mío para commitear). No encontré nada que el contrato prohíba: la dirección de baja y el formato de respuesta se usaron tal cual existen.