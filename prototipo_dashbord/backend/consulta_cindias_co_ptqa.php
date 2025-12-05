<?php
    header('Content-Type: application/json; charset=utf-8');
    error_reporting(E_ALL);
    ini_set('display_errors', 1);

    include 'conecta_mysql.php';

    $dataInicial = $_GET['dataInicial'] ?? null;
    $dataFinal   = $_GET['dataFinal'] ?? null;
    $frequencia  = $_GET['freq'] ?? null; 

    if (!$dataInicial || !$dataFinal || !$frequencia) {
        echo json_encode(["erro" => "Parâmetros obrigatórios faltando: datas ou frequencia"]);
        exit;
    }

    // Prevenção contra divisão por zero
    if ($frequencia < 1) {
        echo json_encode(["erro" => "A frequencia deve ser maior que 0"]);
        exit;
    }

    // Adicionado GROUP BY para que o AVG funcione por linha e não retorne apenas 1 registro
    $sql = "SELECT dataleitura, horaleitura, ROUND(AVG(eco2),2) AS media_co2
            FROM leituraptqa
            WHERE dataleitura BETWEEN :dataInicial AND :dataFinal
            GROUP BY dataleitura, horaleitura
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