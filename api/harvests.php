<?php
declare(strict_types=1);

require __DIR__ . '/db.php';
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];
$user = require_auth();

$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($method) {

    // GET: View harvest records
case 'GET':
        $params = [];

        $sql = "
            SELECT
                h.harvest_id,
                h.cycle_id,
                h.harvest_date,
                h.quantity_kg,
                c.crop_name,
                p.plot_name,
                p.area_hectares,
                (
                    SELECT SUM(h2.quantity_kg)
                    FROM harvests h2
                    WHERE h2.cycle_id = h.cycle_id
                ) AS total_harvested_kg,
                (
                    SELECT SUM(h2.quantity_kg)
                    FROM harvests h2
                    WHERE h2.cycle_id = h.cycle_id
                ) / p.area_hectares AS yield_per_hectare
            FROM harvests h
            JOIN crop_cycles c ON h.cycle_id = c.cycle_id
            JOIN farm_plots p ON c.plot_id = p.plot_id
        ";

        if ($user['role'] === 'farmer') {
            $sql .= " WHERE p.farmer_id = ?";
            $params = [$user['user_id']];

        } elseif ($user['role'] === 'agricultural_technician') {
            $sql .= " WHERE p.location = ?";
            $params = [$user['assigned_area']];

        } else {
            json_out(['error' => 'Permission denied'], 403);
        }

        $stmt = db()->prepare($sql);
        $stmt->execute($params);

        json_out($stmt->fetchAll());

    // POST: Record a harvest
    case 'POST':

        $user = require_role(['farmer']);
        $data = json_in();

        $cycleId = filter_var(
            $data['cycle_id'] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$cycleId || $cycleId < 1) {
            json_out(['error' => 'Valid cycle_id is required'], 422);
        }

        $stmt = db()->prepare(
            'SELECT plot_id FROM crop_cycles WHERE cycle_id = ?'
        );
        $stmt->execute([$cycleId]);
        $cycle = $stmt->fetch();

        if (!$cycle) {
            json_out(['error' => 'Crop cycle not found'], 404);
        }

        require_plot_access((int)$cycle['plot_id'], $user);

        $harvestDate = rule_valid_date(
            $data['harvest_date'] ?? null,
            'Harvest date'
        );

        $quantity = rule_positive_number(
            $data['quantity_kg'] ?? null,
            'Quantity in kilograms'
        );

        $stmt = db()->prepare(
            'INSERT INTO harvests
             (cycle_id, harvest_date, quantity_kg)
             VALUES (?, ?, ?)'
        );

        $stmt->execute([
            $cycleId,
            $harvestDate,
            $quantity
        ]);

        json_out([
            'message' => 'Harvest recorded successfully',
            'harvest_id' => (int)db()->lastInsertId()
        ], 201);

    // PUT: Update or correct a harvest
    case 'PUT':

        $user = require_role([
            'farmer',
            'agricultural_technician'
        ]);

        if (!$id || $id < 1) {
            json_out(['error' => 'Harvest ID is required'], 422);
        }

        $stmt = db()->prepare("
            SELECT p.plot_id
            FROM harvests h
            JOIN crop_cycles c ON h.cycle_id = c.cycle_id
            JOIN farm_plots p ON c.plot_id = p.plot_id
            WHERE h.harvest_id = ?
        ");

        $stmt->execute([$id]);
        $harvest = $stmt->fetch();

        if (!$harvest) {
            json_out(['error' => 'Harvest not found'], 404);
        }

        require_plot_access((int)$harvest['plot_id'], $user);

        $data = json_in();

        $harvestDate = rule_valid_date(
            $data['harvest_date'] ?? null,
            'Harvest date'
        );

        $quantity = rule_positive_number(
            $data['quantity_kg'] ?? null,
            'Quantity in kilograms'
        );

        $stmt = db()->prepare(
            'UPDATE harvests
             SET harvest_date = ?, quantity_kg = ?
             WHERE harvest_id = ?'
        );

        $stmt->execute([
            $harvestDate,
            $quantity,
            $id
        ]);

        json_out([
            'message' => 'Harvest updated successfully'
        ]);

    // DELETE: Delete own harvest record
    case 'DELETE':

        $user = require_role(['farmer']);

        if (!$id || $id < 1) {
            json_out(['error' => 'Harvest ID is required'], 422);
        }

        $stmt = db()->prepare("
            SELECT p.plot_id
            FROM harvests h
            JOIN crop_cycles c ON h.cycle_id = c.cycle_id
            JOIN farm_plots p ON c.plot_id = p.plot_id
            WHERE h.harvest_id = ?
        ");

        $stmt->execute([$id]);
        $harvest = $stmt->fetch();

        if (!$harvest) {
            json_out(['error' => 'Harvest not found'], 404);
        }

        require_plot_access((int)$harvest['plot_id'], $user);

        $stmt = db()->prepare(
            'DELETE FROM harvests WHERE harvest_id = ?'
        );

        $stmt->execute([$id]);

        json_out([
            'message' => 'Harvest deleted successfully'
        ]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}