<?php
declare(strict_types=1);

// Check that a required text field is valid.
function rule_required_string(
    mixed $value,
    string $field,
    int $maxLength
): string {
    $value = trim((string)$value);

    if ($value === '' || mb_strlen($value) > $maxLength) {
        json_out([
            'error' => "$field is required and must not exceed $maxLength characters"
        ], 422);
    }

    return $value;
}

// Check that a number is greater than zero.
function rule_positive_number(mixed $value, string $field): float {
    if (!is_numeric($value) || (float)$value <= 0) {
        json_out([
            'error' => "$field must be a number greater than zero"
        ], 422);
    }

    return (float)$value;
}

// Check that a value belongs to an allowed list.
function rule_enum(mixed $value, string $field, array $allowed): string {
    if (!is_string($value) || !in_array($value, $allowed, true)) {
        json_out([
            'error' => "Invalid $field value"
        ], 422);
    }

    return $value;
}

// Check that a date is valid and uses YYYY-MM-DD format.
function rule_valid_date(mixed $value, string $field): string {
    if (!is_string($value)) {
        json_out(['error' => "Invalid $field"], 422);
    }

    $date = DateTime::createFromFormat('!Y-m-d', $value);

    if (!$date || $date->format('Y-m-d') !== $value) {
        json_out([
            'error' => "$field must be a valid date in YYYY-MM-DD format"
        ], 422);
    }

    return $value;
}
