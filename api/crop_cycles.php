<?php
declare(strict_types=1);

require __DIR__ . '/db.php';
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];
$user = require_auth();

$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($method) {

    // GET: View accessible crop cycles.
    case 'GET':

        if ($user['role'] === 'farmer') {

            $stmt = db()->prepare(
                'SELECT cc.cycle_id, cc.plot_id, cc.crop_name,
                        cc.variety, cc.planting_date, cc.status,
                        fp.plot_name, fp.location
                 FROM crop_cycles cc
                 INNER JOIN farm_plots fp ON cc.plot_id = fp.plot_id
                 WHERE fp.farmer_id = ?
                 ORDER BY cc.cycle_id DESC'
            );

            $stmt->execute([$user['user_id']]);
            json_out($stmt->fetchAll());

        } elseif ($user['role'] === 'agricultural_technician') {

            if (empty($user['assigned_area'])) {
                json_out([]);
            }

            $stmt = db()->prepare(
                'SELECT cc.cycle_id, cc.plot_id, cc.crop_name,
                        cc.variety, cc.planting_date, cc.status,
                        fp.plot_name, fp.location
                 FROM crop_cycles cc
                 INNER JOIN farm_plots fp ON cc.plot_id = fp.plot_id
                 WHERE fp.location = ?
                 ORDER BY cc.cycle_id DESC'
            );

            $stmt->execute([$user['assigned_area']]);
            json_out($stmt->fetchAll());

        } else {
            json_out(['error' => 'Permission denied'], 403);
        }
    // POST: Create a crop cycle.
    case 'POST':

        $user = require_role(['farmer']);
        $data = json_in();

        $plotId = filter_var(
            $data['plot_id'] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$plotId || $plotId < 1) {
            json_out(['error' => 'Valid plot ID is required'], 422);
        }

        $stmt = db()->prepare(
            'SELECT plot_id FROM farm_plots WHERE plot_id = ?'
        );
        $stmt->execute([$plotId]);

        if (!$stmt->fetch()) {
            json_out(['error' => 'Farm plot not found'], 404);
        }

        require_plot_access((int)$plotId, $user);

        $cropName = rule_required_string(
            $data['crop_name'] ?? null,
            'Crop name',
            100
        );

        $variety = $data['variety'] ?? null;

        if ($variety !== null) {
            if (!is_string($variety) || mb_strlen(trim($variety)) > 100) {
                json_out(['error' => 'Variety must be 100 characters or fewer'], 422);
            }

            $variety = trim($variety);

            if ($variety === '') {
                $variety = null;
            }
        }

        $plantingDate = rule_valid_date(
            $data['planting_date'] ?? null,
            'Planting date'
        );

        $status = rule_enum(
            $data['status'] ?? 'planned',
            'Status',
            ['planned', 'growing', 'harvested']
        );

        $stmt = db()->prepare(
            'INSERT INTO crop_cycles
             (plot_id, crop_name, variety, planting_date, status)
             VALUES (?, ?, ?, ?, ?)'
        );

        $stmt->execute([
            $plotId,
            $cropName,
            $variety,
            $plantingDate,
            $status
        ]);

        json_out([
            'message' => 'Crop cycle created successfully',
            'cycle_id' => (int)db()->lastInsertId()
        ], 201);


    // PUT: Update a crop cycle.
    case 'PUT':

        if (!$id || $id < 1) {
            json_out(['error' => 'Missing crop cycle ID'], 400);
        }

        $stmt = db()->prepare(
            'SELECT cycle_id, plot_id
             FROM crop_cycles
             WHERE cycle_id = ?'
        );

        $stmt->execute([$id]);
        $cycle = $stmt->fetch();

        if (!$cycle) {
            json_out(['error' => 'Crop cycle not found'], 404);
        }

        require_plot_access((int)$cycle['plot_id'], $user);

        $data = json_in();

        $cropName = rule_required_string(
            $data['crop_name'] ?? null,
            'Crop name',
            100
        );

        $variety = $data['variety'] ?? null;

        if ($variety !== null) {
            if (!is_string($variety) || mb_strlen(trim($variety)) > 100) {
                json_out(['error' => 'Variety must be 100 characters or fewer'], 422);
            }

            $variety = trim($variety);

            if ($variety === '') {
                $variety = null;
            }
        }

        $plantingDate = rule_valid_date(
            $data['planting_date'] ?? null,
            'Planting date'
        );

        $status = rule_enum(
            $data['status'] ?? null,
            'Status',
            ['planned', 'growing', 'harvested']
        );

        $stmt = db()->prepare(
            'UPDATE crop_cycles
             SET crop_name = ?, variety = ?,
                 planting_date = ?, status = ?
             WHERE cycle_id = ?'
        );

        $stmt->execute([
            $cropName,
            $variety,
            $plantingDate,
            $status,
            $id
        ]);

        json_out([
            'message' => 'Crop cycle updated successfully'
        ]);


    // DELETE: Delete a farmer's own crop cycle.
    case 'DELETE':

        $user = require_role(['farmer']);

        if (!$id || $id < 1) {
            json_out(['error' => 'Missing crop cycle ID'], 400);
        }

        $stmt = db()->prepare(
            'SELECT cycle_id, plot_id
             FROM crop_cycles
             WHERE cycle_id = ?'
        );

        $stmt->execute([$id]);
        $cycle = $stmt->fetch();

        if (!$cycle) {
            json_out(['error' => 'Crop cycle not found'], 404);
        }

        require_plot_access((int)$cycle['plot_id'], $user);

        $stmt = db()->prepare(
            'DELETE FROM crop_cycles WHERE cycle_id = ?'
        );

        $stmt->execute([$id]);

        json_out([
            'message' => 'Crop cycle deleted successfully'
        ]);


    default:
        json_out(['error' => 'Method not allowed'], 405);
}
