<?php
// php/config/db.php

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

define('DATA_DIR', __DIR__ . '/../data');

// Ensure data directory exists
if (!is_dir(DATA_DIR)) {
    mkdir(DATA_DIR, 0777, true);
}

// Ensure database files exist
$default_files = [
    'users' => '[]',
    'food' => '[]',
    'orders' => '[]',
    'bookings' => '[]'
];

foreach ($default_files as $file => $default_content) {
    $path = DATA_DIR . '/' . $file . '.json';
    if (!file_exists($path)) {
        file_put_contents($path, $default_content);
    }
}

// Database JSON Helper Functions
function get_collection($collection) {
    $path = DATA_DIR . '/' . $collection . '.json';
    if (!file_exists($path)) {
        return [];
    }
    $content = file_get_contents($path);
    $data = json_decode($content, true);
    return is_array($data) ? $data : [];
}

function save_collection($collection, $data) {
    $path = DATA_DIR . '/' . $collection . '.json';
    file_put_contents($path, json_encode(array_values($data), JSON_PRETTY_PRINT));
}

function generate_id() {
    return uniqid() . bin2hex(random_bytes(4));
}

// Authentication Helpers
function is_logged_in() {
    return isset($_SESSION['user']);
}

function get_logged_in_user() {
    return isset($_SESSION['user']) ? $_SESSION['user'] : null;
}

function is_admin() {
    $user = get_logged_in_user();
    return $user && isset($user['role']) && $user['role'] === 'admin';
}

function require_login() {
    if (!is_logged_in()) {
        header('Location: login.php');
        exit;
    }
}

function require_admin() {
    if (!is_admin()) {
        header('Location: index.php');
        exit;
    }
}

function json_response($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}
?>
