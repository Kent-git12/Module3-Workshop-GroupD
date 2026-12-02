--liquibase formatted sql

--changeset m3:6
--comment: Reference Module 01 skills from requested positions
CREATE TABLE demand_position_skill (
    position_id UUID NOT NULL,
    skill_id UUID NOT NULL,
    CONSTRAINT pk_demand_position_skill PRIMARY KEY (position_id, skill_id),
    CONSTRAINT fk_demand_position_skill_position FOREIGN KEY (position_id) REFERENCES demand_position(id),
    CONSTRAINT fk_demand_position_skill_skill FOREIGN KEY (skill_id) REFERENCES skill(id)
);
CREATE INDEX idx_demand_position_skill_skill ON demand_position_skill(skill_id);
--rollback DROP TABLE demand_position_skill;

--changeset m3:7
--comment: Keep line-manager suggestions and PMO review decisions per position
CREATE TABLE demand_position_suggestion (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    position_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    suggested_by UUID NOT NULL,
    note VARCHAR(1000) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PROPOSED'
        CHECK (status IN ('PROPOSED','SHORTLISTED','DECLINED','WITHDRAWN')),
    review_note VARCHAR(1000),
    reviewed_by UUID,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT pk_demand_position_suggestion PRIMARY KEY (id),
    CONSTRAINT fk_suggestion_position FOREIGN KEY (position_id) REFERENCES demand_position(id),
    CONSTRAINT fk_suggestion_employee FOREIGN KEY (employee_id) REFERENCES employee(id),
    CONSTRAINT fk_suggestion_suggested_by FOREIGN KEY (suggested_by) REFERENCES "user"(id),
    CONSTRAINT fk_suggestion_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES "user"(id)
);
CREATE UNIQUE INDEX uq_active_suggestion_position_employee
    ON demand_position_suggestion(position_id, employee_id)
    WHERE status IN ('PROPOSED','SHORTLISTED');
CREATE INDEX idx_suggestion_position ON demand_position_suggestion(position_id, created_at);
CREATE INDEX idx_suggestion_suggested_by ON demand_position_suggestion(suggested_by);
--rollback DROP TABLE demand_position_suggestion;
