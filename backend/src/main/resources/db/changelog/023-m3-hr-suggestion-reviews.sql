--liquibase formatted sql

--changeset m3:8
--comment: Keep attributed HR notes for each selected worker suggestion
CREATE TABLE demand_suggestion_hr_review (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    suggestion_id UUID NOT NULL,
    author_id UUID NOT NULL,
    note VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT pk_demand_suggestion_hr_review PRIMARY KEY (id),
    CONSTRAINT fk_hr_review_suggestion FOREIGN KEY (suggestion_id) REFERENCES demand_position_suggestion(id),
    CONSTRAINT fk_hr_review_author FOREIGN KEY (author_id) REFERENCES "user"(id)
);
CREATE INDEX idx_hr_review_suggestion_created ON demand_suggestion_hr_review(suggestion_id, created_at);
--rollback DROP TABLE demand_suggestion_hr_review;
