<?php
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $data = json_decode(file_get_contents('php://input'), true);

    $numEmp = $data['numEmp'] ?? '';

    // Validation
    if (empty($numEmp)) {
        echo json_encode([
            'success' => false, 
            'message' => 'Suppression échouée : ID manquant'
        ]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM employe WHERE numEmp = :numEmp");
        $stmt->execute([':numEmp' => $numEmp]);

        echo json_encode([
            'success' => true, 
            'message' => 'Suppression réussie'
        ]);
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false, 
            'message' => 'Suppression échouée : ' . $e->getMessage()
        ]);
    }
}
?>
