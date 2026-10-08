<?php
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    
    // Bilan
    if (isset($_GET['bilan'])) {
        $stmt = $pdo->query("SELECT 
            SUM(salaire) as total,
            MIN(salaire) as minimal,
            MAX(salaire) as maximal,
            COUNT(*) as nombre
            FROM employe");
        $bilan = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $bilan]);

    // Liste tous les employés
    } else {
        $stmt = $pdo->query("SELECT * FROM employe");
        $employes = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Ajouter observation
        foreach ($employes as &$emp) {
            $emp['obs'] = getObservation($emp['salaire']);
        }
        echo json_encode(['success' => true, 'data' => $employes]);
    }
}
?>
