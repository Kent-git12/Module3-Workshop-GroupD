--liquibase formatted sql

--changeset m3:3
--comment: Separate requested seniority level from free-text position notes
ALTER TABLE demand_position RENAME COLUMN seniority_notes TO notes;
ALTER TABLE demand_position ADD COLUMN seniority_level VARCHAR(20)
    CHECK (seniority_level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT', 'MASTER'));
--rollback ALTER TABLE demand_position DROP COLUMN seniority_level;
--rollback ALTER TABLE demand_position RENAME COLUMN notes TO seniority_notes;
