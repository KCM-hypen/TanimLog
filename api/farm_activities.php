<?php
declare(strict_types=1);

require __DIR__ . '/db.php';
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$method = $_SERVER['REQUEST_METHOD'];
$user = require_auth();

$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($method) {

    // GET: View activities belonging to accessible farm plots.
    case 'GET':

        if ($user['role'] === 'farmer') {

            $stmt = db()->prepare(
                'SELECT
                    a.activity_id,
                    a.cycle_id,
                    a.activity_type,
                    a.activity_date,
                    a.description,
                    c.crop_name,
                    p.plot_name
                 FROM farm_activities a
                 JOIN crop_cycles c ON a.cycle_id = c.cycle_id
                 JOIN farm_plots p ON c.plot_id = p.plot_id
                 WHERE p.farmer_id = ?
                 ORDER BY a.activity_date DESC'
            );

            $stmt->execute([$user['user_id']]);

        } elseif ($user['role'] === 'agricultural_technician') {

            if (empty($user['assigned_area'])) {
                json_out([]);
            }

            $stmt = db()->prepare(
                'SELECT
                    a.activity_id,
                    a.cycle_id,
                    a.activity_type,
                    a.activity_date,
                    a.description,
                    c.crop_name,
                    p.plot_name
                 FROM farm_activities a
                 JOIN crop_cycles c ON a.cycle_id = c.cycle_id
                 JOIN farm_plots p ON c.plot_id = p.plot_id
                 WHERE p.location = ?
                 ORDER BY a.activity_date DESC'
            );

            $stmt->execute([$user['assigned_area']]);

        } else {
            json_out(['error' => 'Permission denied'], 403);
        }

        json_out($stmt->fetchAll());


    // POST: Record a farm activity.
    case 'POST':

        $user = require_role(['farmer']);
        $data = json_in();

        $cycleId = filter_var(
            $data['cycle_id'] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$cycleId || $cycleId <= 0) {
            json_out(['error' => 'A valid crop cycle ID is required'], 422);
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

        $activityType = rule_enum(
            $data['activity_type'] ?? null,
            'Activity type',
            ['planting', 'fertilizer', 'irrigation', 'pesticide', 'other']
        );

        $activityDate = rule_valid_date(
            $data['activity_date'] ?? null,
            'Activity date'
        );

        $description = isset($data['description'])
            ? trim((string)$data['description'])
            : null;

        if ($description === '') {
            $description = null;
        }

        if ($description !== null && mb_strlen($description) > 1000) {
            json_out(['error' => 'Description must not exceed 1000 characters'], 422);
        }

        $stmt = db()->prepare(
            'INSERT INTO farm_activities
             (cycle_id, activity_type, activity_date, description)
             VALUES (?, ?, ?, ?)'
        );

        $stmt->execute([
            $cycleId,
            $activityType,
            $activityDate,
            $description
        ]);

        json_out([
            'message' => 'Farm activity recorded successfully',
            'activity_id' => (int)db()->lastInsertId()
        ], 201);


    // PUT: Update an activity belonging to the farmer.
    case 'PUT':

        $user = require_role(['farmer']);

        if (!$id || $id <= 0) {
            json_out(['error' => 'Missing activity ID'], 400);
        }

        $stmt = db()->prepare(
            'SELECT c.plot_id
             FROM farm_activities a
             JOIN crop_cycles c ON a.cycle_id = c.cycle_id
             WHERE a.activity_id = ?'
        );

        $stmt->execute([$id]);
        $activity = $stmt->fetch();

        if (!$activity) {
            json_out(['error' => 'Farm activity not found'], 404);
        }

        require_plot_access((int)$activity['plot_id'], $user);

        $data = json_in();

        $activityType = rule_enum(
            $data['activity_type'] ?? null,
            'Activity type',
            ['planting', 'fertilizer', 'irrigation', 'pesticide', 'other']
        );

        $activityDate = rule_valid_date(
            $data['activity_date'] ?? null,
            'Activity date'
        );

        $description = isset($data['description'])
            ? trim((string)$data['description'])
            : null;

        if ($description === '') {
            $description = null;
        }

        if ($description !== null && mb_strlen($description) > 1000) {
            json_out(['error' => 'Description must not exceed 1000 characters'], 422);
        }

        $stmt = db()->prepare(
            'UPDATE farm_activities
             SET activity_type = ?, activity_date = ?, description = ?
             WHERE activity_id = ?'
        );

        $stmt->execute([
            $activityType,
            $activityDate,
            $description,
            $id
        ]);

        json_out(['message' => 'Farm activity updated successfully']);


    // DELETE: Delete an activity belonging to the farmer.
    case 'DELETE':

        $user = require_role(['farmer']);

        if (!$id || $id <= 0) {
            json_out(['error' => 'Missing activity ID'], 400);
        }

        $stmt = db()->prepare(
            'SELECT c.plot_id
             FROM farm_activities a
             JOIN crop_cycles c ON a.cycle_id = c.cycle_id
             WHERE a.activity_id = ?'
        );

        $stmt->execute([$id]);
        $activity = $stmt->fetch();

        if (!$activity) {
            json_out(['error' => 'Farm activity not found'], 404);
        }

        require_plot_access((int)$activity['plot_id'], $user);

        $stmt = db()->prepare(
            'DELETE FROM farm_activities WHERE activity_id = ?'
        );

        $stmt->execute([$id]);

        json_out(['message' => 'Farm activity deleted successfully']);


    default:
        json_out(['error' => 'Method not allowed'], 405);
}
