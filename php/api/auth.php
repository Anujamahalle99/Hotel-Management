<?php
// php/api/auth.php
require_once __DIR__ . '/../config/db.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Handle Login
    if ($action === 'login') {
        $input = json_decode(file_get_contents('php://input'), true);
        $email = isset($input['email']) ? trim($input['email']) : '';
        $password = isset($input['password']) ? trim($input['password']) : '';

        if (empty($email) || empty($password)) {
            json_response(['message' => 'Please fill all fields'], 400);
        }

        $users = get_collection('users');
        $user = null;
        foreach ($users as $u) {
            if (strcasecmp($u['email'], $email) === 0) {
                $user = $u;
                break;
            }
        }

        if ($user) {
            // Check password
            // In Node.js, bcrypt is used. Node's bcrypt hashes usually start with $2a$ or $2b$. PHP password_verify supports this natively!
            if (password_verify($password, $user['password'])) {
                // Remove password before saving in session
                $session_user = $user;
                unset($session_user['password']);
                $_SESSION['user'] = $session_user;
                
                json_response([
                    'success' => true,
                    'user' => $session_user
                ]);
            }
        }
        json_response(['message' => 'Invalid email or password'], 401);
    }

    // Handle Register
    if ($action === 'register') {
        $input = json_decode(file_get_contents('php://input'), true);
        $name = isset($input['name']) ? trim($input['name']) : '';
        $email = isset($input['email']) ? trim($input['email']) : '';
        $password = isset($input['password']) ? trim($input['password']) : '';
        $phone = isset($input['phone']) ? trim($input['phone']) : '';
        $address = isset($input['address']) ? trim($input['address']) : '';

        if (empty($name) || empty($email) || empty($password)) {
            json_response(['message' => 'Name, email and password are required'], 400);
        }

        $users = get_collection('users');
        foreach ($users as $u) {
            if (strcasecmp($u['email'], $email) === 0) {
                json_response(['message' => 'User already exists with this email'], 400);
            }
        }

        // Hash password
        $hashed_password = password_hash($password, PASSWORD_BCRYPT);
        
        $new_user = [
            '_id' => generate_id(),
            'name' => $name,
            'email' => $email,
            'password' => $hashed_password,
            'role' => 'user',
            'phone' => $phone,
            'address' => $address,
            'createdAt' => date(DATE_ATOM),
            'updatedAt' => date(DATE_ATOM)
        ];

        $users[] = $new_user;
        save_collection('users', $users);

        $session_user = $new_user;
        unset($session_user['password']);
        $_SESSION['user'] = $session_user;

        json_response([
            'success' => true,
            'user' => $session_user
        ], 201);
    }

    // Handle Logout
    if ($action === 'logout') {
        unset($_SESSION['user']);
        session_destroy();
        json_response(['success' => true]);
    }

    // Handle Update Profile
    if ($action === 'update_profile') {
        if (!is_logged_in()) {
            json_response(['message' => 'Unauthorized'], 401);
        }

        $input = json_decode(file_get_contents('php://input'), true);
        $name = isset($input['name']) ? trim($input['name']) : '';
        $phone = isset($input['phone']) ? trim($input['phone']) : '';
        $address = isset($input['address']) ? trim($input['address']) : '';
        $password = isset($input['password']) ? trim($input['password']) : '';

        $logged_user = get_logged_in_user();
        $users = get_collection('users');
        $updated_user = null;

        foreach ($users as &$u) {
            if ($u['_id'] === $logged_user['_id']) {
                if (!empty($name)) $u['name'] = $name;
                $u['phone'] = $phone;
                $u['address'] = $address;
                
                if (!empty($password)) {
                    $u['password'] = password_hash($password, PASSWORD_BCRYPT);
                }
                
                $u['updatedAt'] = date(DATE_ATOM);
                $updated_user = $u;
                break;
            }
        }

        if ($updated_user) {
            save_collection('users', $users);
            unset($updated_user['password']);
            $_SESSION['user'] = $updated_user;
            json_response([
                'success' => true,
                'user' => $updated_user
            ]);
        }
        
        json_response(['message' => 'User not found'], 404);
    }
}

json_response(['message' => 'Invalid Request Method'], 405);
?>
