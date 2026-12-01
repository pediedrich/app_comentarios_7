---
name: Crear comentarios
description: Verifica la creación de comentarios nuevos y de respuestas, incluidas las validaciones de texto, el nivel único de anidación y la persistencia. Úsala al modificar el alta en api/comments.php o el formulario de publicación.
---

# Crear comentarios

## Cuándo aplicar

- Se modifica `createComment()` en `api/comments.php`.
- Cambia el formulario de publicación o el de respuesta, o lo que envían al backend.
- Hay que verificar que un comentario nuevo o una respuesta se guardan y se muestran bien.

## Pasos

1. Leer `createComment()` y confirmar en la base las columnas `id, author, content, created_at, parent_id`.
2. **Texto nuevo.** Rige: «El campo de texto del comentario no puede enviarse vacío y tendrá un límite máximo de 500 caracteres». Rige: «El backend es la autoridad de validación. Recorta espacios al inicio y al final, rechaza el texto si queda vacío y limita el contenido a 500 caracteres Unicode. La validación del frontend, si existe, es solo una ayuda de interfaz». Recortar antes de medir y usar `mb_strlen`, nunca `strlen`: 500 caracteres con acentos o emoji se aceptan, 501 se rechazan, solo espacios se rechaza, el nombre hasta 100 caracteres.
3. **Respuestas (replicar un comentario).** Rige: «Los usuarios pueden responder directamente a un comentario existente (un nivel de anidación)». Rige: «Una respuesta siempre pertenece a un comentario». Rige: «Un comentario principal no tiene comentario padre (`parent_id` nulo); una respuesta referencia al comentario principal. Al crear una respuesta, el backend verifica que el comentario referenciado sea principal y rechaza responder a otra respuesta». Comprobar que el destino existe y es principal **antes** de insertar. Un `parent_id` nulo o vacío equivale a comentario principal.
4. **Persistencia atómica.** Rige: «Cada solicitud de alta se trata como una unidad atómica: el sistema informa éxito solo después de confirmar la persistencia; ante un fallo no debe quedar una publicación parcial». Un solo `INSERT`, éxito recién después de `execute()`, y un cuerpo JSON inválido rechazado sin aviso de PHP.
5. **Resultado visible.** Rige: «Los comentarios deben mostrarse ordenados cronológicamente (del más reciente al más antiguo) debajo del comentario anterior». Rige: «Ordenar por fecha de creación descendente y, cuando dos registros tengan la misma fecha, por identificador descendente». Confirmar `ORDER BY created_at DESC, id DESC` y que la respuesta aparece debajo de su principal.
6. **Comprobación en la base.** `SELECT id, parent_id, CHAR_LENGTH(content) FROM comments ORDER BY id DESC LIMIT 5`. Un caso rechazado no debe dejar fila nueva.

## Criterio de salida

- Ejecutados: publicar un principal, responder a un principal, 500 caracteres con acentos o emoji, 501 caracteres, solo espacios, responder a una respuesta, padre inexistente y JSON inválido, con el código HTTP real obtenido.
- Los rechazos no insertan; los éxitos aparecen en la consulta a la base con el `parent_id` esperado.
- Cada comprobación se explica con la regla escrita en texto completo.

## Cuándo NO aplicar

- Eliminación o moderación de comentarios: corresponde a otra skill.
- Cambios exclusivos de estilos o del render visual.
- Agregar votos, reacciones, autenticación o anidación recursiva: fuera del alcance de esta versión.
