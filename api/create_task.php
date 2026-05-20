<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

if (empty($data['title'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Title is required']);
    exit();
}

$conn = getConnection();
$stmt = $conn->prepare('INSERT INTO tasks (title, description, status) VALUES (?, ?, ?)');
$status = 'pending';
$description = isset($data['description']) ? $data['description'] : '';
$stmt->bind_param('sss', $data['title'], $description, $status);

if ($stmt->execute()) {
    http_response_code(201);
    echo json_encode(['id' => $conn->insert_id, 'message' => 'Task created']);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Could not create task']);
}

$conn->close();
?>