<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

if (empty($data['id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'ID is required']);
    exit();
}

$conn = getConnection();
$stmt = $conn->prepare('UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?');
$stmt->bind_param('sssi', $data['title'], $data['description'], $data['status'], $data['id']);

if ($stmt->execute()) {
    echo json_encode(['message' => 'Task updated']);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Could not update task']);
}

$conn->close();
?>