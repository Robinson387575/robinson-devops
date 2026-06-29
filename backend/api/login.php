<?php
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    $username = trim($data['username'] ?? '');
    $password = $data['password'] ?? '';

    // Validation
    if (empty($username) || empty($password)) {
        echo json_encode([
            'success' => false,
            'message' => 'Connexion échouée : champs manquants'
        ]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM users 
                               WHERE username = :username 
                               AND password = MD5(:password)");
        $stmt->execute([
            ':username' => $username,
            ':password' => $password
        ]);

        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user) {
            echo json_encode([
                'success' => true,
                'message' => 'Connexion réussie',
                'user'    => $user['username']
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Connexion échouée : identifiants incorrects'
            ]);
        }
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Connexion échouée : ' . $e->getMessage()
        ]);
    }
}
?>
