--liquibase formatted sql

--changeset m3:9
--comment: Keep a final PM outcome on each worker-position suggestion
ALTER TABLE demand_position_suggestion
    ADD COLUMN candidate_decision VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (candidate_decision IN ('PENDING', 'PM_ACCEPTED', 'PM_REJECTED')),
    ADD COLUMN decision_note VARCHAR(2000),
    ADD COLUMN decision_by UUID,
    ADD COLUMN decision_at TIMESTAMP,
    ADD CONSTRAINT fk_suggestion_decision_by FOREIGN KEY (decision_by) REFERENCES "user"(id);
--rollback ALTER TABLE demand_position_suggestion DROP CONSTRAINT fk_suggestion_decision_by, DROP COLUMN decision_at, DROP COLUMN decision_by, DROP COLUMN decision_note, DROP COLUMN candidate_decision;

--changeset m3:10
--comment: Append-only candidate process and final decision history
CREATE TABLE demand_candidate_event (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    suggestion_id UUID NOT NULL,
    event_type VARCHAR(30) NOT NULL
        CHECK (event_type IN ('PROFILE_SENT','PM_FEEDBACK','INTERVIEW_SCHEDULED','INTERVIEW_FEEDBACK',
                             'OFFER_MADE','OFFER_ACCEPTED','OFFER_DECLINED','START_PLANNED','START_CONFIRMED',
                             'PM_ACCEPTED','PM_REJECTED')),
    occurred_on DATE NOT NULL,
    note VARCHAR(2000),
    recorded_by UUID NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT pk_demand_candidate_event PRIMARY KEY (id),
    CONSTRAINT fk_candidate_event_suggestion FOREIGN KEY (suggestion_id) REFERENCES demand_position_suggestion(id),
    CONSTRAINT fk_candidate_event_recorded_by FOREIGN KEY (recorded_by) REFERENCES "user"(id)
);
CREATE INDEX idx_candidate_event_suggestion_date ON demand_candidate_event(suggestion_id, occurred_on, created_at);
--rollback DROP TABLE demand_candidate_event;
