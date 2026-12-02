--liquibase formatted sql

--changeset m3:4
--comment: Archive demands without removing positions or future tracking
ALTER TABLE staffing_demand ADD COLUMN deleted_at TIMESTAMP;
ALTER TABLE staffing_demand ADD COLUMN deleted_by UUID;
ALTER TABLE staffing_demand ADD CONSTRAINT fk_demand_deleted_by
    FOREIGN KEY (deleted_by) REFERENCES "user"(id);
CREATE INDEX idx_demand_deleted_at ON staffing_demand(deleted_at);
--rollback DROP INDEX idx_demand_deleted_at;
--rollback ALTER TABLE staffing_demand DROP CONSTRAINT fk_demand_deleted_by;
--rollback ALTER TABLE staffing_demand DROP COLUMN deleted_by;
--rollback ALTER TABLE staffing_demand DROP COLUMN deleted_at;
