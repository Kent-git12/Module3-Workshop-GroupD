--liquibase formatted sql

--changeset m3:5
--comment: Keep an auditable history of PMO position outcomes
CREATE TABLE demand_position_status_history (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    position_id UUID NOT NULL,
    previous_status VARCHAR(20) NOT NULL,
    new_status VARCHAR(20) NOT NULL,
    note VARCHAR(1000),
    changed_by UUID NOT NULL,
    changed_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT pk_position_status_history PRIMARY KEY (id),
    CONSTRAINT fk_status_history_position FOREIGN KEY (position_id) REFERENCES demand_position(id),
    CONSTRAINT fk_status_history_user FOREIGN KEY (changed_by) REFERENCES "user"(id),
    CONSTRAINT ck_status_history_previous CHECK (previous_status IN ('OPEN','FILLED','CANCELLED')),
    CONSTRAINT ck_status_history_new CHECK (new_status IN ('OPEN','FILLED','CANCELLED'))
);
CREATE INDEX idx_status_history_position ON demand_position_status_history(position_id, changed_at);
--rollback DROP TABLE demand_position_status_history;
