---
name: Inspeccionar el esquema real
description: Lee columnas, tipos, índices y claves foráneas de la base antes de planificar o auditar, y los contrasta con la spec. Úsala antes de proponer una migración o cuando una regla depende de lo que la base garantiza.
---

# Inspeccionar el esquema real

## Cuándo aplicar

- Antes de proponer una migración o un cambio de modelo de datos.
- Al auditar una entrega contra la spec.
- Cuando una regla parece depender de la base y hay que saber si en verdad depende.

## Pasos

1. Leer la arquitectura de la spec: «El sistema se organiza en módulos para crear comentarios principales, responder a ellos, moderar su eliminación y consultar los resultados. El backend aplica las reglas de negocio antes de persistir y devolver los comentarios. La consulta presenta primero los más recientes y usa el identificador como desempate estable».
2. Listar tablas: `SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE()`.
3. Leer columnas de `information_schema.columns`: nombre, tipo, si admite nulos y clave, ordenadas por posición.
4. Leer índices de `information_schema.statistics` y claves foráneas de `information_schema.key_column_usage`, incluida la regla de borrado de cada relación.
5. Contar filas y tomar una muestra de cinco para comprobar que el esquema se usa como se cree.
6. Contrastar con la spec en una tabla: requisito con texto completo, estado real, tipo de brecha (columna faltante, tabla o relación faltante, tipo distinto, validación faltante, sin brecha), estado (bloquea, requiere ajuste, no bloquea) y acción propuesta.
7. Separar lo que garantiza la base de lo que garantiza el backend. Rige: «El backend es la autoridad de validación. Recorta espacios al inicio y al final, rechaza el texto si queda vacío y limita el contenido a 500 caracteres Unicode. La validación del frontend, si existe, es solo una ayuda de interfaz». Rige: «Al crear una respuesta, el backend verifica que el comentario referenciado sea principal y rechaza responder a otra respuesta». Que la API valide algo no significa que la base lo valide.
8. Reportar cada conclusión con la consulta que la prueba.

## Criterio de salida

- Columnas, índices y relaciones leídos del esquema real, no copiados del archivo de creación.
- Matriz de brechas con tipo y estado para cada requisito contrastado.
- Diferencia explícita entre las restricciones de la base y las validaciones del backend.
- Ninguna conclusión apoyada en una suposición.

## Cuándo NO aplicar

- No ejecuta escrituras ni migraciones: es solo lectura.
- No reemplaza la prueba por la API: la base puede aceptar lo que el backend rechaza.
- No decide alcance ni features nuevas.
