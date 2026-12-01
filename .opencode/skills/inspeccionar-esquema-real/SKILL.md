---
name: Inspeccionar el esquema real
description: Lee columnas, tipos, índices y claves foráneas reales antes de planificar o auditar, y los contrasta con la spec. Úsala antes de proponer una migración o cuando una regla depende de la base.
---

# Inspeccionar el esquema real

## Cuándo

- Antes de proponer una migración o un cambio de modelo.
- Al auditar una entrega contra la spec.
- Cuando una regla de negocio depende de lo que la base garantiza.

## Cuándo no

- No sirve para escribir: es solo lectura, no ejecuta migraciones.
- No reemplaza la prueba por API: la base puede aceptar lo que el backend debería rechazar.
- No decide alcance.

## Reglas

| ID | Qué se aplica |
|---|---|
| Todas las RN / D | Se contrastan las que toquen el esquema inspeccionado |
| AGENTS.md §2 | No se agregan columnas ni tablas fuera del alcance |

## Procedimiento

1. **Tablas:** `SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE()`.
2. **Columnas:** de `information_schema.columns`, con `column_name`, `column_type`, `is_nullable`, `column_key`, ordenadas por `ordinal_position`.
3. **Índices:** de `information_schema.statistics`, con `index_name`, `column_name`, `non_unique`.
4. **Claves foráneas:** de `information_schema.key_column_usage` donde `referenced_table_name IS NOT NULL`; mirar también la regla de borrado.
5. **Datos:** `COUNT(*)` y una muestra de 5 filas, para confirmar que el esquema se usa como se cree.
6. **Contrastar con la spec**, una fila por requisito:

| Campo | Valores |
|---|---|
| Requisito | ID y texto corto |
| Estado real | columna / tabla / restricción que lo soporta |
| Tipo de brecha | a faltante · b relación faltante · c tipo distinto · d validación faltante · e sin brecha |
| Estado | bloquea · requiere ajuste · no bloquea |
| Acción | migración, columna, validación o ninguna |

7. **Reportar** con la consulta que lo prueba, no con una suposición.

## Checklist

- [ ] Columnas, índices y FK leídos del esquema real, no de `schema.sql`.
- [ ] Cada brecha tiene tipo (a–e) y estado.
- [ ] Distinguido lo que garantiza la base de lo que solo garantiza el backend.

## Errores que ya pasaron

- Suponer que `parent_id` no existía sin consultar.
- Confundir "la API lo valida" con "la base lo garantiza": el límite de 500 y el nivel único viven en PHP.

## Referencias

MCP `mysql_comentarios` (solo lectura) · `sql/schema.sql` · `specs/001-publicar-comentarios/design.md`.
