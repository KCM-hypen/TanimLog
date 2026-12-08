
-- ============================================
-- TANIMLOG DATABASE
-- Farmer Planting and Harvest Log
-- ============================================
-- Import this file into your selected database.
-- Do NOT add CREATE DATABASE or USE statements.
-- Re-importing this file will reset these tables
-- and their sample records.

-- Drop existing TanimLog tables in dependency order
DROP TABLE IF EXISTS harvests;
DROP TABLE IF EXISTS farm_activities;
DROP TABLE IF EXISTS crop_cycles;
DROP TABLE IF EXISTS farm_plots;
DROP TABLE IF EXISTS users;



CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('farmer', 'agricultural_technician') NOT NULL,
    assigned_area VARCHAR(150) DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



CREATE TABLE farm_plots (
    plot_id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id INT NOT NULL,
    plot_name VARCHAR(150) NOT NULL,
    location VARCHAR(150) NOT NULL,
    area_hectares DECIMAL(10,2) NOT NULL,

    CONSTRAINT chk_plot_area
        CHECK (area_hectares > 0),

    CONSTRAINT fk_plot_farmer
        FOREIGN KEY (farmer_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



CREATE TABLE crop_cycles (
    cycle_id INT AUTO_INCREMENT PRIMARY KEY,
    plot_id INT NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    variety VARCHAR(100) DEFAULT NULL,
    planting_date DATE NOT NULL,
    status ENUM('planned', 'growing', 'harvested')
        NOT NULL DEFAULT 'planned',

    CONSTRAINT fk_cycle_plot
        FOREIGN KEY (plot_id)
        REFERENCES farm_plots(plot_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;




CREATE TABLE farm_activities (
    activity_id INT AUTO_INCREMENT PRIMARY KEY,
    cycle_id INT NOT NULL,
    activity_type ENUM(
        'planting',
        'fertilizer',
        'irrigation',
        'pesticide',
        'other'
    ) NOT NULL,
    activity_date DATE NOT NULL,
    description TEXT DEFAULT NULL,

    CONSTRAINT fk_activity_cycle
        FOREIGN KEY (cycle_id)
        REFERENCES crop_cycles(cycle_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE harvests (
    harvest_id INT AUTO_INCREMENT PRIMARY KEY,
    cycle_id INT NOT NULL,
    harvest_date DATE NOT NULL,
    quantity_kg DECIMAL(12,2) NOT NULL,

    CONSTRAINT chk_harvest_quantity
        CHECK (quantity_kg > 0),

    CONSTRAINT fk_harvest_cycle
        FOREIGN KEY (cycle_id)
        REFERENCES crop_cycles(cycle_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



INSERT INTO users
    (full_name, email, password_hash, role, assigned_area)
VALUES
    (
        'Juan Dela Cruz',
        'juan@example.com',
        '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        'farmer',
        NULL
    ),
    (
        'Maria Santos',
        'maria@example.com',
        '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        'farmer',
        NULL
    ),
    (
        'Pedro Technician',
        'technician@example.com',
        '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        'agricultural_technician',
        'Sample Area'
    );


INSERT INTO farm_plots
    (farmer_id, plot_name, location, area_hectares)
VALUES
    (1, 'North Field', 'Sample Area', 2.50),
    (1, 'South Field', 'Sample Area', 1.50),
    (2, 'Rice Field', 'Sample Area', 3.00);


INSERT INTO crop_cycles
    (plot_id, crop_name, variety, planting_date, status)
VALUES
    (1, 'Rice', 'Jasmine', '2026-06-01', 'harvested'),
    (2, 'Corn', 'Sweet Corn', '2026-07-15', 'growing'),
    (3, 'Rice', 'Inbred',   '2026-08-01', 'growing');


INSERT INTO farm_activities
    (cycle_id, activity_type, activity_date, description)
VALUES
    (1, 'planting', '2026-06-01', 'Initial rice planting'),
    (1, 'fertilizer', '2026-06-20', 'Applied fertilizer'),
    (2, 'irrigation', '2026-07-20', 'Watered the corn field'),
    (3, 'pesticide', '2026-08-15', 'Recorded pesticide application');


INSERT INTO harvests
    (cycle_id, harvest_date, quantity_kg)
VALUES
    (1, '2026-10-15', 5000.00),
    (1, '2026-10-20', 1000.00);

