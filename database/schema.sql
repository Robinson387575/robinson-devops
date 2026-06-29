CREATE TABLE IF NOT EXISTS employe (
    numEmp  INT AUTO_INCREMENT PRIMARY KEY,
    nom     VARCHAR(100) NOT NULL,
    salaire DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

INSERT IGNORE INTO users (username, password)
VALUES ('admin', MD5('admin123'));

INSERT IGNORE INTO employe (numEmp, nom, salaire) VALUES
(1, 'Jean Dupont', 800),
(2, 'Marie Claire', 3000),
(3, 'Paul Martin', 6000);
