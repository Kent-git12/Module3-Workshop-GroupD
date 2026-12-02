--liquibase formatted sql

--changeset m3:1
--comment: Demand can be recorded before a project exists
CREATE TABLE staffing_demand (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL,
    horizontal_node_id UUID NOT NULL,
    project_id UUID,
    requester_name VARCHAR(200),
    source VARCHAR(100),
    request_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT pk_staffing_demand PRIMARY KEY (id),
    CONSTRAINT fk_demand_client FOREIGN KEY (client_id) REFERENCES client(id),
    CONSTRAINT fk_demand_horizontal_node FOREIGN KEY (horizontal_node_id) REFERENCES horizontal_node(id),
    CONSTRAINT fk_demand_project FOREIGN KEY (project_id) REFERENCES project(id)
);
CREATE INDEX idx_demand_client ON staffing_demand(client_id);
CREATE INDEX idx_demand_horizontal_node ON staffing_demand(horizontal_node_id);
CREATE INDEX idx_demand_project ON staffing_demand(project_id);
CREATE INDEX idx_demand_request_date ON staffing_demand(request_date);
--rollback DROP TABLE staffing_demand;

--changeset m3:2
--comment: Each requested person has an independently tracked position
CREATE TABLE demand_position (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    demand_id UUID NOT NULL,
    position_number INTEGER NOT NULL CHECK (position_number > 0),
    role_name VARCHAR(200) NOT NULL,
    planned_start_date DATE,
    planned_end_date DATE,
    allocation_pct INTEGER NOT NULL DEFAULT 100 CHECK (allocation_pct BETWEEN 1 AND 100),
    seniority_notes VARCHAR(200),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','FILLED','CANCELLED')),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT pk_demand_position PRIMARY KEY (id),
    CONSTRAINT fk_position_demand FOREIGN KEY (demand_id) REFERENCES staffing_demand(id) ON DELETE CASCADE,
    CONSTRAINT uq_demand_position_number UNIQUE (demand_id, position_number),
    CONSTRAINT ck_position_dates CHECK (planned_end_date IS NULL OR planned_start_date IS NULL OR planned_end_date >= planned_start_date)
);
CREATE INDEX idx_position_demand ON demand_position(demand_id);
CREATE INDEX idx_position_status ON demand_position(status);
--rollback DROP TABLE demand_position;
