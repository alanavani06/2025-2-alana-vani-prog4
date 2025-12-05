<?php
header('Content-Type: application/json; charset=utf-8');
error_reporting(E_ALL);
ini_set('display_errors', 1);

include 'conecta_mysql.php';

$dataInicial = $_GET['dataInicial'] ?? null;
$dataFinal   = $_GET['dataFinal'] ?? null;
$frequencia  = $_GET['freq'] ?? null; 

if (!$dataInicial || !$dataFinal) {
    echo json_encode(["erro" => "Datas não enviadas"]);
    exit;
}

$sql = "SELECT dataleitura, horaleitura,
MAX(temperatura) AS max_temp,
               MIN(temperatura) AS min_temp,
               ROUND(AVG(temperatura),2) AS media_temp
        FROM leituraptqa
        WHERE dataleitura BETWEEN :dataInicial AND :dataFinal
        ORDER BY dataleitura, horaleitura ASC";

$stmt = $conecta->prepare($sql);
$stmt->execute([
    ':dataInicial' => $dataInicial,
    ':dataFinal'   => $dataFinal
]);

$resultado = $stmt->fetchAll(PDO::FETCH_ASSOC);




        // Array final filtrado
    $dadosFiltrados = [];

    // --- LOOP DE SAMPLING ---
    foreach ($resultado as $index => $row) {
        // O operador % (módulo) verifica o resto da divisão.
        // Se o resto for 0, significa que atingimos o intervalo desejado (ex: a cada 10 registros).
        if ($index % $frequencia == 0) {
            
            // Formata a data apenas para os itens que vão entrar no array final
            if (!empty($row['dataleitura'])) {
                $row['dataleitura'] = date("d/m/Y", strtotime($row['dataleitura']));
            }

            // Adiciona ao novo array
            $dadosFiltrados[] = $row;
        }
    }

    echo json_encode($dadosFiltrados);
?>
