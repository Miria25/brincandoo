<?php
include 'conexao.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"), true);

$nome = $data['childName'];
$data_nascimento = $data['birthDate'];
$idade = $data['idade'];
$ano_escolar = $data['schoolYear'];
$nivel_suporte = $data['autismLevel'];
$verbal = $data['verbal'];
$responsavel_id = 1; // ajuste para o ID do usuário logado

$sql = "INSERT INTO criancas (nome, data_nascimento, idade, ano_escolar, nivel_suporte, verbal, responsavel_id)
        VALUES ('$nome','$data_nascimento','$idade','$ano_escolar','$nivel_suporte','$verbal','$responsavel_id')";

if ($conn->query($sql) === TRUE) {
  echo json_encode(["message" => "Criança cadastrada com sucesso!"]);
} else {
  echo json_encode(["error" => $conn->error]);
}

$conn->close();
?>


http://localhost/BrincandoFala/teste.php