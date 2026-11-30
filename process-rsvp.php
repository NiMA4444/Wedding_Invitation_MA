<?php
/**
 * Wedding Invitation RSVP Processor
 * Connects to MySQL Database (wedding_rsvp_db) and records guest RSVPs
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/db.php';

// 1. Ensure request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method Not Allowed'
    ]);
    exit;
}

// 2. Read POST data (handles both standard form-encoded POST and JSON payload)
$rawInput = file_get_contents('php://input');
$jsonData = json_decode($rawInput, true);

$name = isset($_POST['name']) ? trim($_POST['name']) : (isset($jsonData['name']) ? trim($jsonData['name']) : '');
$phone = isset($_POST['phone']) ? trim($_POST['phone']) : (isset($jsonData['phone']) ? trim($jsonData['phone']) : '');
$attendance = isset($_POST['attendance']) ? trim($_POST['attendance']) : (isset($jsonData['attendance']) ? trim($jsonData['attendance']) : 'attending');
$guests = isset($_POST['guests']) ? trim($_POST['guests']) : (isset($jsonData['guests']) ? trim($jsonData['guests']) : '1');
$message = isset($_POST['message']) ? trim($_POST['message']) : (isset($jsonData['message']) ? trim($jsonData['message']) : '');

// 3. Validation
if (empty($name)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Please enter your name.'
    ]);
    exit;
}

// Clean and normalize fields
$cleanName = strip_tags($name);
$cleanPhone = strip_tags($phone);
$cleanAttendance = ($attendance === 'declined') ? 'declined' : 'attending';
$cleanGuests = ($cleanAttendance === 'declined') ? '0' : strip_tags((string)$guests);
$cleanMessage = strip_tags($message);

// Get client IP safely
$ipAddress = $_SERVER['HTTP_CLIENT_IP'] 
    ?? $_SERVER['HTTP_X_FORWARDED_FOR'] 
    ?? $_SERVER['REMOTE_ADDR'] 
    ?? '127.0.0.1';
$ipAddress = substr(trim(explode(',', $ipAddress)[0]), 0, 45);

$dbInsertSuccess = false;
$recordId = null;
$dbError = null;

// 4. Save to MySQL Database
try {
    $pdo = getDbConnection();
    
    $sql = "INSERT INTO rsvps (name, phone, attendance, guests, message, ip_address, created_at) 
            VALUES (:name, :phone, :attendance, :guests, :message, :ip, NOW())";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':name'       => $cleanName,
        ':phone'      => $cleanPhone ?: null,
        ':attendance' => $cleanAttendance,
        ':guests'     => $cleanGuests,
        ':message'    => $cleanMessage ?: null,
        ':ip'         => $ipAddress
    ]);
    
    $recordId = (int)$pdo->lastInsertId();
    $dbInsertSuccess = true;
} catch (PDOException $e) {
    $dbError = $e->getMessage();
    error_log("Database RSVP Insert Error: " . $dbError);
}

// 5. Secondary File Backup (Ensures zero data loss under any circumstance)
try {
    $dataDir = __DIR__ . '/data';
    if (!is_dir($dataDir)) {
        @mkdir($dataDir, 0755, true);
    }
    $dataFile = $dataDir . '/rsvps.json';
    $existing = [];
    if (file_exists($dataFile)) {
        $existing = json_decode(@file_get_contents($dataFile), true) ?: [];
    }
    $existing[] = [
        'id'          => $recordId ?: uniqid('rsvp_', true),
        'name'        => $cleanName,
        'phone'       => $cleanPhone,
        'attendance'  => $cleanAttendance,
        'guests'      => $cleanGuests,
        'message'     => $cleanMessage,
        'ip_address'  => $ipAddress,
        'created_at'  => date('Y-m-d H:i:s'),
        'in_database' => $dbInsertSuccess
    ];
    @file_put_contents($dataFile, json_encode($existing, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
} catch (Exception $ex) {
    // Non-critical file logging
}

// 6. Return Response
if ($dbInsertSuccess) {
    echo json_encode([
        'success' => true,
        'message' => 'Your RSVP has been saved to the database successfully!',
        'id'      => $recordId,
        'data'    => [
            'name'       => $cleanName,
            'attendance' => $cleanAttendance,
            'guests'     => $cleanGuests
        ]
    ], JSON_UNESCAPED_UNICODE);
} else {
    // If DB failed
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Database error: ' . $dbError
    ], JSON_UNESCAPED_UNICODE);
}
exit;
