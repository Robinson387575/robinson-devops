<?php
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    $nom     = trim($data['nom'] ?? '');
    $salaire = $data['salaire'] ?? '';

    // Validation
    if (empty($nom) || $salaire === '') {
        echo json_encode([
            'success' => false, 
            'message' => 'Insertion échouée : champs manquants'
        ]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO employe (nom, salaire) VALUES (:nom, :salaire)");
        $stmt->execute([':nom' => $nom, ':salaire' => $salaire]);

        echo json_encode([
            'success' => true, 
            'message' => 'Insertion réussie'
        ]);
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false, 
            'message' => 'Insertion échouée : ' . $e->getMessage()
        ]);
    }
}
?>
