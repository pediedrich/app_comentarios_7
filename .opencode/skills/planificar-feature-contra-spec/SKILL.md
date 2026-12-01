---
name: Planificar feature contra la spec
description: Convierte requirement.md y design.md en un plan ejecutable con IDs, sin inventar alcance ni tecnologías. Úsala antes de codificar una feature que ya tiene spec escrita.
---

# Planificar feature contra la spec

## Cuándo

- Hay que implementar o ampliar una feature y existe `specs/.../requirement.md` + `design.md`.
- Se necesita el plan antes de tocar código.

## Cuándo no

- No hay spec: primero se escribe la spec, no el plan.
- El plan ya está aprobado: se ejecuta, no se replanifica.
- Se pide código directo sobre algo ya planificado.

## Reglas

| ID | Qué se aplica |
|---|---|
| design.md §1 | Ante discrepancia, `design.md` prevalece sobre `requirement.md` |
| F-001 · F-002 · AGENTS.md §2 | Solo entran las features y módulos del alcance |
| AGENTS.md §2 | No nombrar tecnologías que `design.md` no defina |
| design.md §5 | Las dudas técnicas no se resuelven: se consultan |
| RN-001…007 · CA-001…006 · D-001…005 | Cada fila del plan cita el ID que la justifica |

## Procedimiento

1. Leer `requirement.md` y `design.md` completos. Ante discrepancia, gana `design.md`.
2. Anotar lo que la spec **no** define. No elegir stack ni librerías por cuenta propia: queda como duda.
3. Tabla de huecos: código actual vs spec, una fila por hueco con su ID.
4. Tabla de decisiones: qué se decide, decisión y justificación con ID.
5. Modelo de datos y endpoints: cada campo, restricción y respuesta con la regla que lo exige.
6. Pasos en orden: paso, archivo y regla aplicada.
7. Criterios de prueba: caso, resultado esperado y regla. Agregar un criterio EARS con ID propio (evento + rechazo + verificación).
8. Cerrar con las dudas abiertas, sin resolverlas.

## Checklist

- [ ] Cada hueco, decisión y paso cita al menos un ID.
- [ ] Ninguna tecnología aparece si `design.md` no la define.
- [ ] Las dudas quedaron listadas para consultar, no decididas.
- [ ] Los criterios de prueba cubren los rechazos, no solo el camino feliz.

## Errores que ya pasaron

- Planificar con tecnologías inventadas por el modelo.
- Resolver dudas de diseño sin consultar.
- Proponer features fuera de F-001 / F-002.

## Referencias

`specs/001-publicar-comentarios/requirement.md` · `specs/001-publicar-comentarios/design.md` · `AGENTS.md` §2 · ejemplo: `plan_ejecucion.md`.
