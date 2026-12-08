<?php
declare(strict_types=1);

require __DIR__ . '/db.php';
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];
$user = require_auth();

$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($method) {

    // GET: View farm plots.
    
case 'GET':

    $rows = [];

    if ($user['role'] === 'farmer') {
        $stmt = db()->prepare(
            'SELECT plot_id, farmer_id, plot_name, location, area_hectares
             FROM farm_plots
             WHERE farmer_id = ?
             ORDER BY plot_id DESC'
        );

        $stmt->execute([$user['user_id']]);
        $rows = $stmt->fetchAll();

    } elseif ($user['role'] === 'agricultural_technician') {

        if (empty($user['assigned_area'])) {
            json_out([]);
        }

        $stmt = db()->prepare(
            'SELECT plot_id, farmer_id, plot_name, location, area_hectares
             FROM farm_plots
             WHERE location = ?
             ORDER BY plot_id DESC'
        );

        $stmt->execute([$user['assigned_area']]);
        $rows = $stmt->fetchAll();

    } else {
        json_out(['error' => 'Permission denied'], 403);
    }

    json_out($rows);


    // POST: Create a farm plot.
    case 'POST':

        $user = require_role(['farmer']);
        $data = json_in();

        $plotName = rule_required_string(
            $data['plot_name'] ?? null,
            'Plot name',
            150
        );

        $location = rule_required_string(
            $data['location'] ?? null,
            'Location',
            150
        );

        $area = rule_positive_number(
            $data['area_hectares'] ?? null,
            'Farm area'
        );

        $stmt = db()->prepare(
            'INSERT INTO farm_plots
             (farmer_id, plot_name, location, area_hectares)
             VALUES (?, ?, ?, ?)'
        );

        $stmt->execute([
            $user['user_id'],
            $plotName,
            $location,
            $area
        ]);

        json_out([
            'message' => 'Farm plot created successfully',
            'plot_id' => (int)db()->lastInsertId()
        ], 201);


    // PUT: Update a farm plot.
    case 'PUT':

        if (!$id) {
            json_out(['error' => 'Missing plot ID'], 400);
        }

        $stmt = db()->prepare(
            'SELECT plot_id, location FROM farm_plots WHERE plot_id = ?'
        );
        $stmt->execute([$id]);
        $plot = $stmt->fetch();

        if (!$plot) {
            json_out(['error' => 'Farm plot not found'], 404);
        }

        require_plot_access($id, $user);

        $data = json_in();

        $plotName = rule_required_string(
            $data['plot_name'] ?? null,
            'Plot name',
            150
        );

        $location = rule_required_string(
            $data['location'] ?? null,
            'Location',
            150
        );

        $area = rule_positive_number(
            $data['area_hectares'] ?? null,
            'Farm area'
        );

        // Technicians must keep the plot within their assigned area.
        if (
            $user['role'] === 'agricultural_technician'
            && $location !== $user['assigned_area']
        ) {
            json_out(['error' => 'Location is outside your assigned area'], 403);
        }

        $stmt = db()->prepare(
            'UPDATE farm_plots
             SET plot_name = ?, location = ?, area_hectares = ?
             WHERE plot_id = ?'
        );

        $stmt->execute([
            $plotName,
            $location,
            $area,
            $id
        ]);

        json_out(['message' => 'Farm plot updated successfully']);


    // DELETE: Delete a farmer's own farm plot.
    case 'DELETE':

        $user = require_role(['farmer']);

        if (!$id) {
            json_out(['error' => 'Missing plot ID'], 400);
        }

        require_plot_access($id, $user);

        $stmt = db()->prepare(
            'DELETE FROM farm_plots WHERE plot_id = ?'
        );

        $stmt->execute([$id]);

        json_out(['message' => 'Farm plot deleted successfully']);


    default:
        json_out(['error' => 'Method not allowed'], 405);
}
