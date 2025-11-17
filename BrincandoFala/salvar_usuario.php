<?php
include 'conexao.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"), true);

$nome = $data['fullname'];
$email = $data['email'];
$senha = password_hash($data['password'], PASSWORD_DEFAULT);

$sql = "INSERT INTO usuarios (nome, email, senha) VALUES ('$nome','$email','$senha')";

if ($conn->query($sql) === TRUE) {
  echo json_encode(["message" => "Usuário cadastrado com sucesso!"]);
} else {
  echo json_encode(["error" => $conn->error]);
}

$conn->close();
?>
