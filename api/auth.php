<?php
declare(strict_types=1);

require __DIR__ . '/db.php';
require __DIR__ . '/_auth.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // Check the currently logged-in user.
    case 'GET':
        $user = require_auth();

        json_out([
            'message' => 'User is logged in',
            'user' => $user
        ]);

    // Log in.
    case 'POST':
        $data = json_in();

        $email = trim((string)($data['email'] ?? ''));
        $password = (string)($data['password'] ?? '');

        if (
            $email === '' ||
            !filter_var($email, FILTER_VALIDATE_EMAIL) ||
            $password === ''
        ) {
            json_out(['error' => 'Valid email and password are required'], 422);
        }

        $stmt = db()->prepare(
            'SELECT user_id, full_name, email, password_hash, role, assigned_area
             FROM users
             WHERE email = ?
             LIMIT 1'
        );

        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            json_out(['error' => 'Invalid email or password'], 401);
        }

        session_regenerate_id(true);

        unset($user['password_hash']);
        $_SESSION['user'] = $user;

        json_out([
            'message' => 'Login successful',
            'user' => $user
        ]);

    // Log out.
    case 'DELETE':
        $_SESSION = [];

        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();

            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }

        session_destroy();

        json_out(['message' => 'Logout successful']);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}
