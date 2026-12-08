<?php
declare(strict_types=1);

// Start a session if one is not already active.
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Get the currently logged-in user.
function current_user(): ?array {
    return $_SESSION['user'] ?? null;
}

// Require the user to be logged in.
function require_auth(): array {
    $user = current_user();

    if (!$user) {
        json_out(['error' => 'Authentication required'], 401);
    }

    return $user;
}

// Require a specific user role.
function require_role(array $roles): array {
    $user = require_auth();

    if (!in_array($user['role'], $roles, true)) {
        json_out(['error' => 'Permission denied'], 403);
    }

    return $user;
}

// Check whether a farmer owns a farm plot,
// or an agricultural technician is assigned to its location.
function can_access_plot(int $plotId, array $user): bool {
    $stmt = db()->prepare(
        'SELECT farmer_id, location FROM farm_plots WHERE plot_id = ?'
    );
    $stmt->execute([$plotId]);
    $plot = $stmt->fetch();

    if (!$plot) {
        return false;
    }

    if ($user['role'] === 'farmer') {
        return (int)$plot['farmer_id'] === (int)$user['user_id'];
    }

    if ($user['role'] === 'agricultural_technician') {
        return !empty($user['assigned_area'])
            && $plot['location'] === $user['assigned_area'];
    }

    return false;
}

// Stop access if the user cannot access the requested plot.
function require_plot_access(int $plotId, array $user): void {
    if (!can_access_plot($plotId, $user)) {
        json_out(['error' => 'You cannot access this farm plot'], 403);
    }
}
