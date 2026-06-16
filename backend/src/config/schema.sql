-- =====================================================================
-- Student Management System — PostgreSQL schema
-- Run with:  psql -d student_management -f backend/src/config/schema.sql
-- =====================================================================

-- ---------------------------------------------------------------------
-- students
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
    id                SERIAL PRIMARY KEY,
    admission_number  VARCHAR(20)  UNIQUE NOT NULL,
    name              VARCHAR(100) NOT NULL,
    course            VARCHAR(100) NOT NULL,
    year              INTEGER      NOT NULL,
    dob               DATE         NOT NULL,
    email             VARCHAR(100) NOT NULL,
    mobile_number     VARCHAR(15)  NOT NULL,
    gender            VARCHAR(20)  NOT NULL,
    address           TEXT,
    photo_url         TEXT,
    created_at        TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- Indexes to support search (ILIKE) on the common columns
CREATE INDEX IF NOT EXISTS idx_students_name              ON students (name);
CREATE INDEX IF NOT EXISTS idx_students_course            ON students (course);
CREATE INDEX IF NOT EXISTS idx_students_admission_number  ON students (admission_number);

-- ---------------------------------------------------------------------
-- activity_logs
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity_logs (
    id          SERIAL PRIMARY KEY,
    student_id  INTEGER REFERENCES students(id) ON DELETE SET NULL,
    action      VARCHAR(50),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_student_id ON activity_logs (student_id);

-- ---------------------------------------------------------------------
-- Keep students.updated_at fresh on every UPDATE
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_students_updated_at ON students;
CREATE TRIGGER trg_students_updated_at
    BEFORE UPDATE ON students
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
