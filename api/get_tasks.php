<?php
require_once 'config.php';

$conn = getConnection();
$status = isset($_GET['status']) ? $_GET['status'] : 'all';

if ($status === 'all') {
    $result = $conn->query('SELECT * FROM tasks ORDER BY created_at DESC');
} else {
    $stmt = $conn->prepare('SELECT * FROM tasks WHERE status = ? ORDER BY created_at DESC');
    $stmt->bind_param('s', $status);
    $stmt->execute();
    $result = $stmt->get_result();
}

$tasks = [];
while ($row = $result->fetch_assoc()) {
    $tasks[] = $row;
}

echo json_encode($tasks);
$conn->close();
?>