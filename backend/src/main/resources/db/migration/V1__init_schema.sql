CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(160) NOT NULL,
    full_name_ta VARCHAR(160),
    role VARCHAR(32) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE members (
    id VARCHAR(64) PRIMARY KEY,
    membership_code VARCHAR(40) NOT NULL UNIQUE,
    full_name VARCHAR(160) NOT NULL,
    full_name_ta VARCHAR(160),
    role VARCHAR(32) NOT NULL,
    tier VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    city VARCHAR(120) NOT NULL,
    city_ta VARCHAR(120),
    phone VARCHAR(32) NOT NULL,
    email VARCHAR(160) NOT NULL,
    joined_date VARCHAR(20) NOT NULL,
    valid_until VARCHAR(20) NOT NULL,
    blood_group VARCHAR(8),
    subscription_standing VARCHAR(24) NOT NULL
);

CREATE TABLE subscriptions (
    id VARCHAR(64) PRIMARY KEY,
    member_code VARCHAR(40) NOT NULL,
    member_name VARCHAR(160) NOT NULL,
    period_en VARCHAR(120) NOT NULL,
    plan_en VARCHAR(120) NOT NULL,
    amount_inr BIGINT NOT NULL,
    due_date VARCHAR(20) NOT NULL,
    paid_date VARCHAR(20),
    receipt_no VARCHAR(64),
    payment_method VARCHAR(64),
    status VARCHAR(24) NOT NULL
);

CREATE TABLE funds (
    id VARCHAR(64) PRIMARY KEY,
    category VARCHAR(32) NOT NULL,
    title_en VARCHAR(180) NOT NULL,
    title_ta VARCHAR(180) NOT NULL,
    target_inr BIGINT NOT NULL,
    raised_inr BIGINT NOT NULL,
    disbursed_inr BIGINT NOT NULL,
    beneficiaries_count INT NOT NULL
);

CREATE TABLE donations (
    id VARCHAR(64) PRIMARY KEY,
    receipt_no VARCHAR(64) NOT NULL UNIQUE,
    fund_id VARCHAR(64) NOT NULL,
    fund_title VARCHAR(180) NOT NULL,
    category VARCHAR(32) NOT NULL,
    donor_name VARCHAR(160) NOT NULL,
    amount_inr BIGINT NOT NULL,
    donated_date VARCHAR(20) NOT NULL,
    method VARCHAR(64) NOT NULL,
    anonymous BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE welfare_applications (
    id VARCHAR(64) PRIMARY KEY,
    case_code VARCHAR(48) NOT NULL UNIQUE,
    applicant_name VARCHAR(160) NOT NULL,
    category VARCHAR(32) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    requested_inr BIGINT NOT NULL,
    approved_inr BIGINT,
    city VARCHAR(120) NOT NULL,
    submitted_date VARCHAR(20) NOT NULL,
    status VARCHAR(32) NOT NULL,
    reviewer_note VARCHAR(500)
);

CREATE TABLE trust_events (
    id VARCHAR(64) PRIMARY KEY,
    event_type VARCHAR(32) NOT NULL,
    title VARCHAR(200) NOT NULL,
    summary VARCHAR(600) NOT NULL,
    event_date VARCHAR(64) NOT NULL,
    location VARCHAR(160) NOT NULL,
    spots_total INT NOT NULL,
    spots_filled INT NOT NULL
);

CREATE TABLE volunteer_tasks (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    drive_name VARCHAR(160) NOT NULL,
    city VARCHAR(120) NOT NULL,
    task_date VARCHAR(32) NOT NULL,
    hours_estimate INT NOT NULL,
    status VARCHAR(24) NOT NULL,
    assigned_to VARCHAR(160)
);

CREATE TABLE notifications (
    id VARCHAR(64) PRIMARY KEY,
    category VARCHAR(32) NOT NULL,
    title_en VARCHAR(200) NOT NULL,
    title_ta VARCHAR(200) NOT NULL,
    body_en VARCHAR(600) NOT NULL,
    body_ta VARCHAR(600) NOT NULL,
    created_label VARCHAR(40) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE
);
