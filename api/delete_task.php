<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

if (empty($data['id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'ID is required']);
    exit();
}

$conn = getConnection();
$stmt = $conn->prepare('DELETE FROM tasks WHERE id = ?');
$stmt->bind_param('i', $data['id']);

if ($stmt->execute()) {
    echo json_encode(['message' => 'Task deleted']);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Could not delete task']);
}

$conn->close();
?>