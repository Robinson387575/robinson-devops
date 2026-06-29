<?php
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);

    $numEmp  = $data['numEmp'] ?? '';
    $nom     = trim($data['nom'] ?? '');
    $salaire = $data['salaire'] ?? '';

    // Validation
    if (empty($numEmp) || empty($nom) || $salaire === '') {
        echo json_encode([
            'success' => false, 
            'message' => 'Modification échouée : champs manquants'
        ]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("UPDATE employe 
                               SET nom = :nom, salaire = :salaire 
                               WHERE numEmp = :numEmp");
        $stmt->execute([
            ':nom'     => $nom,
            ':salaire' => $salaire,
            ':numEmp'  => $numEmp
        ]);

        echo json_encode([
            'success' => true, 
            'message' => 'Modification réussie'
        ]);
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false, 
            'message' => 'Modification échouée : ' . $e->getMessage()
        ]);
    }
}
?>
