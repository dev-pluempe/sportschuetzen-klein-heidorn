<?php
/**
 * Kontaktformular-Versand der Sportschützen Klein Heidorn e. V.
 *
 * Wird nur veröffentlicht, wenn in content/einstellungen.json
 *   "kontaktformular": { "aktiv": true, "empfaengerEmail": "…" }
 * gesetzt ist. Die Konfiguration erzeugt der Build automatisch (konfiguration.php).
 *
 * Voraussetzungen: PHP ab 7.4 mit funktionierender mail()-Funktion (bei fast allen
 * deutschen Webhostern vorhanden). Es werden keine Daten gespeichert.
 */
declare(strict_types=1);
date_default_timezone_set('Europe/Berlin');

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$wantsJson = isset($_SERVER['HTTP_ACCEPT']) && strpos((string) $_SERVER['HTTP_ACCEPT'], 'application/json') !== false;

/** Antwort senden: JSON für das Formular-Skript, sonst Weiterleitung zurück zur Kontaktseite. */
function antwort(bool $ok, string $fehler, int $status, array $cfg, bool $wantsJson): void
{
    if ($wantsJson) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'fehler' => $fehler], JSON_UNESCAPED_UNICODE);
    } else {
        $ziel = $ok ? ($cfg['erfolgsseite'] ?? '/kontakt/?status=gesendet') : ($cfg['fehlerseite'] ?? '/kontakt/?status=fehler');
        header('Location: ' . $ziel, true, 303);
    }
    exit;
}

$cfgFile = __DIR__ . '/konfiguration.php';
$cfg = is_file($cfgFile) ? require $cfgFile : null;
if (!is_array($cfg) || empty($cfg['empfaenger']) || !filter_var($cfg['empfaenger'], FILTER_VALIDATE_EMAIL)) {
    antwort(false, 'Der Nachrichtenversand ist noch nicht eingerichtet.', 503, is_array($cfg) ? $cfg : [], $wantsJson);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    antwort(false, 'Ungültige Anfrage.', 405, $cfg, $wantsJson);
}

/** Text bereinigen: Steuerzeichen entfernen, Länge begrenzen. */
function feld(string $name, int $max, bool $mehrzeilig = false): string
{
    $wert = isset($_POST[$name]) && is_string($_POST[$name]) ? $_POST[$name] : '';
    $wert = $mehrzeilig
        ? preg_replace('/[^\P{C}\n\t]/u', '', str_replace("\r\n", "\n", $wert))
        : preg_replace('/[\p{C}]/u', '', $wert); // entfernt auch \r und \n → keine Header-Injection
    $wert = trim((string) $wert);
    return function_exists('mb_substr') ? mb_substr($wert, 0, $max) : substr($wert, 0, $max);
}

// Honeypot: Dieses Feld ist für Menschen unsichtbar. Ist es ausgefüllt, war es vermutlich ein Bot.
if (!empty($_POST['website'])) {
    antwort(true, '', 200, $cfg, $wantsJson); // Bot erhält keine Hinweise
}

$name = feld('name', 100);
$email = feld('email', 200);
$betreff = feld('betreff', 150);
$nachricht = feld('nachricht', 5000, true);
$datenschutz = ($_POST['datenschutz'] ?? '') === 'ja';

$fehler = [];
if ($name === '') { $fehler[] = 'Bitte geben Sie Ihren Namen an.'; }
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { $fehler[] = 'Bitte geben Sie eine gültige E-Mail-Adresse an.'; }
if ($betreff === '') { $fehler[] = 'Bitte geben Sie einen Betreff an.'; }
if ((function_exists('mb_strlen') ? mb_strlen($nachricht) : strlen($nachricht)) < 10) { $fehler[] = 'Bitte schreiben Sie eine Nachricht (mindestens 10 Zeichen).'; }
if (!$datenschutz) { $fehler[] = 'Bitte bestätigen Sie den Datenschutzhinweis.'; }
if ($fehler) {
    antwort(false, implode(' ', $fehler), 422, $cfg, $wantsJson);
}

// Einfache Begrenzung: höchstens 5 Nachrichten pro 10 Minuten und IP (temporäre Datei, nur Hash der IP)
$ipHash = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . date('Y-m-d'));
$rateFile = sys_get_temp_dir() . '/skh_kontakt_' . substr($ipHash, 0, 24);
$jetzt = time();
$verlauf = is_file($rateFile) ? array_filter(array_map('intval', explode(',', (string) file_get_contents($rateFile))), fn ($t) => $t > $jetzt - 600) : [];
if (count($verlauf) >= 5) {
    antwort(false, 'Zu viele Nachrichten in kurzer Zeit. Bitte versuchen Sie es später erneut.', 429, $cfg, $wantsJson);
}
$verlauf[] = $jetzt;
@file_put_contents($rateFile, implode(',', $verlauf), LOCK_EX);

$encode = static fn (string $s): string => '=?UTF-8?B?' . base64_encode($s) . '?=';
$praefix = trim((string) ($cfg['betreff_praefix'] ?? '[Website]'));
$subject = $encode(trim($praefix . ' ' . $betreff));
$body = "Neue Nachricht über das Kontaktformular der Website\n"
    . "==================================================\n\n"
    . "Name:    {$name}\n"
    . "E-Mail:  {$email}\n"
    . "Betreff: {$betreff}\n"
    . 'Datum:   ' . date('d.m.Y H:i') . "\n\n"
    . "Nachricht:\n{$nachricht}\n\n"
    . "--\nDie Absenderin/der Absender hat dem Datenschutzhinweis zugestimmt.\n"
    . "Bitte antworten Sie direkt auf diese E-Mail (Antwort geht an {$email}).\n";

$absender = filter_var($cfg['absender'] ?? '', FILTER_VALIDATE_EMAIL) ? $cfg['absender'] : $cfg['empfaenger'];
$headers = [
    'From: ' . $encode((string) ($cfg['vereinsname'] ?? 'Website')) . ' <' . $absender . '>',
    'Reply-To: ' . $encode($name) . ' <' . $email . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: Vereinswebsite',
];

$gesendet = @mail((string) $cfg['empfaenger'], $subject, $body, implode("\r\n", $headers), '-f' . $absender);
if (!$gesendet) {
    antwort(false, 'Die Nachricht konnte vom Server nicht versendet werden. Bitte schreiben Sie uns direkt per E-Mail.', 500, $cfg, $wantsJson);
}
antwort(true, '', 200, $cfg, $wantsJson);
