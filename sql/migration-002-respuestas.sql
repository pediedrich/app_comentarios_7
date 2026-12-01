-- Migración 002 — Respuestas a comentarios (parent_id)
-- Ejecutar una sola vez sobre la base app_comentarios ya creada.
-- Para instalaciones nuevas no hace falta: sql/schema.sql ya incluye parent_id.
-- Reglas: RN-004, RN-006, CA-003, D-004, RN-007.

USE app_comentarios;

ALTER TABLE comments
    ADD COLUMN parent_id INT NULL AFTER created_at,
    ADD INDEX idx_comments_parent (parent_id),
    ADD CONSTRAINT fk_comments_parent FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE RESTRICT;
