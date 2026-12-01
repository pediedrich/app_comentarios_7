---
name: Planificar una feature contra la spec
description: Convierte la spec del proyecto en un plan ejecutable con decisiones justificadas, pasos por archivo y criterios de prueba. Úsala antes de codificar una feature que ya tiene requirement y design escritos.
---

# Planificar una feature contra la spec

## Cuándo aplicar

- Hay una spec escrita y todavía no hay plan de implementación.
- Hay que ampliar una feature existente y conviene acordar el enfoque antes de tocar código.
- Se necesita un plan con criterios de prueba verificables.

## Pasos

1. Leer la spec completa. Rige: «Ante cualquier discrepancia, design.md prevalece sobre requirement.md». Si algo no está definido en `design.md`, no se elige tecnología por cuenta propia: se anota como duda.
2. Fijar el alcance. Rige: «Solo se implementan los features F-001 (Crear Comentarios) y F-002 (Eliminar Comentarios); no se implementan votos, notificaciones en tiempo real, reacciones, likes». Rige: «Las reglas de creación, respuesta y consulta se aplican a los módulos de comentarios principales, respuestas y consulta/orden. La eliminación se aplica exclusivamente al módulo de moderación». Rige: «Las reglas técnicas anteriores no deben extenderse a módulos ajenos a comentarios, respuestas, consulta ni moderación».
3. Respetar lo que se pidió no hacer: «No agregar funcionalidades fuera de las features definidas en requirement.md»; «No incorporar edición propia, autenticación de usuarios ni borrado propio del autor, ya que quedan fuera del alcance técnico vigente»; «No nombrar tecnologías específicas en el plan de implementación si design.md no las define».
4. Tabla de huecos: para cada diferencia entre el código actual y la spec, escribir qué pide la spec y qué hay hoy, con el texto de la regla.
5. Tabla de decisiones: punto, decisión y justificación. Cada justificación apunta a una regla escrita, no a una abreviatura.
6. Modelo de datos y endpoints: describir columnas, relaciones, validaciones y respuestas con la regla que las exige. Incluir el texto completo de la decisión correspondiente cuando la regla no sea evidente.
7. Pasos de ejecución en orden: paso, archivo y explicación de por qué va ahí. Sin liberar ni frameworks si la spec no los nombra.
8. Criterios de prueba: caso, resultado esperado y comportamiento de rechazo. Agregar un criterio verificable con evento, rechazo y forma de verificación.
9. Cerrar con las dudas técnicas pendientes. Rige: «No resolver las dudas técnicas pendientes sin consultar primero».

## Criterio de salida

- Plan en markdown con stack, modelo de datos, endpoints, pasos y criterios de prueba.
- Cada hueco, decisión, paso y criterio explica la regla con texto completo.
- No aparece ninguna tecnología que la spec no defina.
- Las dudas quedan listadas para consultar, sin resolverse en el plan.

## Cuándo NO aplicar

- No hay spec escrita: primero se escribe la spec.
- El plan ya está aprobado: se ejecuta, no se replanifica.
- Se pide código directo sobre algo ya planificado.
