<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Metodo no permitido.']);
    exit;
}

function clean_text(string $value, int $maxLength = 1000): string
{
    $value = trim($value);
    $value = str_replace(["\r", "\n"], ' ', $value);
    $value = strip_tags($value);
    return function_exists('mb_substr') ? mb_substr($value, 0, $maxLength) : substr($value, 0, $maxLength);
}

function clean_message(string $value, int $maxLength = 4000): string
{
    $value = trim(strip_tags($value));
    return function_exists('mb_substr') ? mb_substr($value, 0, $maxLength) : substr($value, 0, $maxLength);
}

$honeypot = trim((string)($_POST['website'] ?? ''));
if ($honeypot !== '') {
    echo json_encode(['ok' => true]);
    exit;
}

$name = clean_text((string)($_POST['name'] ?? ''), 120);
$email = filter_var(trim((string)($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
$need = clean_text((string)($_POST['need'] ?? ''), 160);
$message = clean_message((string)($_POST['message'] ?? ''), 4000);

if ($name === '' || $email === false || $message === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'message' => 'Completa nombre, email y contexto con datos validos.']);
    exit;
}

$to = 'info@kloudra.io';
$subject = 'Nueva solicitud desde kloudra.io';
$body = implode("\n", [
    'Nueva solicitud desde kloudra.io',
    '',
    "Nombre: {$name}",
    "Email: {$email}",
    "Necesidad: {$need}",
    '',
    'Contexto:',
    $message,
    '',
    '---',
    'Este mensaje fue enviado desde el formulario de contacto de kloudra.io.',
]);

$headers = [
    'From: Kloudra Web <info@kloudra.io>',
    "Reply-To: {$name} <{$email}>",
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: PHP/' . phpversion(),
];

$sent = mail($to, $subject, $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'No pudimos enviar el correo en este momento.']);
    exit;
}

echo json_encode(['ok' => true, 'message' => 'Solicitud enviada.']);
