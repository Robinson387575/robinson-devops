<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$host     = getenv('DB_HOST') ?: 'gestion_db';
$dbname   = getenv('DB_NAME') ?: 'gestion_employes';
$user     = getenv('DB_USER') ?: 'employe_user';
$password = getenv('DB_PASSWORD');
$port     = getenv('DB_PORT') ?: '3306';

if ($password === false || $password === '') {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Configuration base de données manquante']);
    exit;
}

try {
    $pdo = new PDO(
        "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8",
        $user,
        $password,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    exit;
}

function getObservation($salaire) {
    if ($salaire < 1000) return "médiocre";
    elseif ($salaire <= 5000) return "moyen";
    else return "grand";
}
?>
