---
name: Verificar escritura de comentario
description: Comprueba altas, respuestas y bajas de comentarios contra RN-003, RN-004, RN-006, RN-007 y D-003/D-004/D-005. Úsala al tocar los endpoints POST o DELETE de api/comments.php.
---

# Verificar escritura de comentario

## Cuándo

- Se modifica `createComment()` o `deleteComment()` en `api/comments.php`.
- Hay que demostrar que una regla de escritura se cumple.

## Cuándo no

- Consulta y orden (`getComments()`): eso es RN-001 / D-001.
- Frontend o estilos: no violan estas reglas.
- Alcance: se decide en `AGENTS.md` §2.

## Reglas

| ID | Qué se comprueba |
|---|---|
| RN-003 · CA-002 · D-003 | `trim`, no vacío, máximo 500 caracteres Unicode |
| RN-004 · RN-006 · D-004 | respuesta solo a un principal existente, un nivel |
| RN-007 · D-002 | no se borra un principal con respuestas |
| D-005 | éxito informado solo después de persistir |

## Procedimiento

1. Leer `createComment()` y `deleteComment()`; confirmar que la tabla real es `id, author, content, created_at, parent_id`.
2. **Alta:** `trim` antes de medir; `mb_strlen`, nunca `strlen`; vacío → 400; 500 caracteres OK, 501 → 400; `author` ≤ 100 con `mb_strlen`; un solo `INSERT`; `success` después de `execute`.
3. **Respuesta:** `parent_id` numérico, existente y con `parent_id` nulo. Si no, 400/404. Nunca insertar antes de validar.
4. **Baja:** `SELECT COUNT(*) WHERE parent_id = ?` antes del `DELETE`; si hay hijos → 409 sin borrar. La FK `ON DELETE RESTRICT` es la red, no la única defensa.
5. **Persistencia:** confirmar en la base, no en la respuesta: `SELECT id, parent_id, CHAR_LENGTH(content) FROM comments ORDER BY id DESC LIMIT 5`.
6. **Informe:** casos ejecutados, código HTTP obtenido y regla de cada uno.

## Casos mínimos

| Caso | Esperado |
|---|---|
| 500 caracteres con acentos o emoji | 200 |
| 501 caracteres | 400 |
| Solo espacios | 400 |
| Responder a una respuesta | 400 |
| Responder a un principal | 200 con `parent_id` |
| Borrar principal con respuestas | 409, no borra |
| Borrar una respuesta | 200 |

## Checklist

- [ ] Corridos los casos de rechazo, no solo el camino feliz.
- [ ] Cada resultado anotado con su ID de regla.
- [ ] Base consultada después de los casos de éxito **y** de rechazo.

## Errores que ya pasaron

- `strlen` con límite de 1000 bytes en vez de `mb_strlen` con 500 caracteres.
- `DELETE` sin verificar respuestas.
- Validar el padre sin comprobar que fuera principal.

## Referencias

`api/comments.php` (`createComment`, `deleteComment`) · `sql/schema.sql` · `AGENTS.md` §2.
