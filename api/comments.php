<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

require_once __DIR__ . '/../config.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
        DB_USER,
        DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Error de conexión a la base de datos']);
    exit;
}

switch ($method) {
    case 'GET':
        getComments($pdo);
        break;
    case 'POST':
        createComment($pdo);
        break;
    case 'DELETE':
        deleteComment($pdo);
        break;
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'error' => 'Método no permitido']);
}

// RN-001, D-001: más reciente primero y desempate estable por identificador.
function getComments($pdo) {
    $stmt = $pdo->query("SELECT id, author, content, created_at, parent_id FROM comments ORDER BY created_at DESC, id DESC");
    $comments = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Normaliza tipos: MySQL devuelve los enteros como texto por defecto.
    $comments = array_map(function ($comment) {
        return [
            'id' => (int) $comment['id'],
            'author' => $comment['author'],
            'content' => $comment['content'],
            'created_at' => $comment['created_at'],
            'parent_id' => $comment['parent_id'] !== null ? (int) $comment['parent_id'] : null,
        ];
    }, $comments);

    echo json_encode(['success' => true, 'comments' => $comments]);
}

// RN-003, CA-002, D-003, RN-004, RN-006, D-004, D-005
function createComment($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Datos inválidos']);
        return;
    }

    $rawAuthor = isset($input['author']) && is_string($input['author']) ? $input['author'] : '';
    $rawContent = isset($input['content']) && is_string($input['content']) ? $input['content'] : '';

    $author = trim($rawAuthor);
    $content = trim($rawContent);

    if ($author === '' || $content === '') {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Nombre y contenido son requeridos']);
        return;
    }

    if (mb_strlen($author) > 100) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'El nombre no puede superar los 100 caracteres']);
        return;
    }

    if (mb_strlen($content) > 500) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'El comentario no puede superar los 500 caracteres']);
        return;
    }

    $parentId = null;

    if (array_key_exists('parent_id', $input) && $input['parent_id'] !== null && $input['parent_id'] !== '') {
        if (!is_numeric($input['parent_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'ID de comentario inválido']);
            return;
        }

        $parentId = (int) $input['parent_id'];

        $stmt = $pdo->prepare("SELECT id, parent_id FROM comments WHERE id = ?");
        $stmt->execute([$parentId]);
        $parent = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$parent) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'El comentario al que querés responder no existe']);
            return;
        }

        if ($parent['parent_id'] !== null) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Solo se puede responder a un comentario principal']);
            return;
        }
    }

    // D-005: se informa éxito solo después de confirmar la persistencia.
    $stmt = $pdo->prepare("INSERT INTO comments (author, content, parent_id, created_at) VALUES (?, ?, ?, NOW())");
    $stmt->execute([$author, $content, $parentId]);

    echo json_encode([
        'success' => true,
        'id' => (int) $pdo->lastInsertId(),
        'parent_id' => $parentId,
    ]);
}

// RN-007, D-002: la baja es de moderación y no se permite si el comentario tiene respuestas.
function deleteComment($pdo) {
    $rawId = $_GET['id'] ?? null;

    // Solo se aceptan identificadores enteros positivos: "1.5" o "1e3" no deben
    // resolver a otro comentario por el casteo.
    if (!is_string($rawId) || !ctype_digit($rawId) || (int) $rawId < 1) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'ID inválido']);
        return;
    }

    $id = (int) $rawId;

    $stmt = $pdo->prepare("SELECT id FROM comments WHERE id = ?");
    $stmt->execute([$id]);

    if (!$stmt->fetch(PDO::FETCH_ASSOC)) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'El comentario no existe']);
        return;
    }

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM comments WHERE parent_id = ?");
    $stmt->execute([$id]);

    if ((int) $stmt->fetchColumn() > 0) {
        http_response_code(409);
        echo json_encode(['success' => false, 'error' => 'No se puede eliminar un comentario con respuestas']);
        return;
    }

    // La FK ON DELETE RESTRICT es la red si aparece una respuesta entre el conteo y la baja.
    try {
        $stmt = $pdo->prepare("DELETE FROM comments WHERE id = ?");
        $stmt->execute([$id]);
    } catch (PDOException $e) {
        if (isset($e->errorInfo[1]) && (int) $e->errorInfo[1] === 1451) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'No se puede eliminar un comentario con respuestas']);
            return;
        }

        throw $e;
    }

    echo json_encode(['success' => true]);
}
