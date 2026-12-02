-- Sample Module 01 skill evidence for exercising Module 03 candidate coverage.
-- This workspace database contains demonstration employees and demands.
-- Safe to rerun: existing catalog skills, employee skills, and position links are kept.
BEGIN;

INSERT INTO skill (name, description, category_id, status)
SELECT sample.name, sample.description, category.id, 'ACTIVE'
FROM (VALUES
    ('TypeScript', 'Typed JavaScript programming language'),
    ('Angular', 'Web application framework')
) AS sample(name, description)
JOIN skill_category category ON category.name = 'Technical'
ON CONFLICT (name) DO NOTHING;

-- Java Developer: Java + Spring Boot + PostgreSQL (three requested skills).
-- Frontend Developer: TypeScript + Angular + React (three requested skills).
INSERT INTO demand_position_skill (position_id, skill_id)
SELECT position.id, skill.id
FROM (VALUES
    (1, 'Java'), (1, 'Spring Boot'), (1, 'PostgreSQL'),
    (2, 'TypeScript'), (2, 'Angular'), (2, 'React')
) AS requested(position_number, skill_name)
JOIN demand_position position
  ON position.demand_id = 'bbf4c216-e456-4c27-b121-f08e7cde68e4'
 AND position.position_number = requested.position_number
JOIN skill ON skill.name = requested.skill_name
ON CONFLICT (position_id, skill_id) DO NOTHING;

-- V = validated sample evidence. S = self-assessed evidence, shown separately.
-- Emma and Alexander tie at 2/3 for Java, but cover different skills.
-- James has 2/3 validated frontend skills plus self-assessed Angular.
WITH samples(employee_id, skill_name, evidence, level, experience_years) AS (
    VALUES
      ('e0000000-0000-0000-0000-000000000030'::uuid, 'Java',        'V', 4, 5.0),
      ('e0000000-0000-0000-0000-000000000030'::uuid, 'Spring Boot', 'V', 3, 3.0),
      ('e0000000-0000-0000-0000-000000000030'::uuid, 'PostgreSQL',  'S', 2, 1.0),
      ('e0000000-0000-0000-0000-000000000035'::uuid, 'Java',        'V', 5, 7.0),
      ('e0000000-0000-0000-0000-000000000035'::uuid, 'Spring Boot', 'V', 4, 5.0),
      ('e0000000-0000-0000-0000-000000000035'::uuid, 'PostgreSQL',  'V', 3, 4.0),
      ('e0000000-0000-0000-0000-000000000037'::uuid, 'Java',        'V', 3, 4.0),
      ('e0000000-0000-0000-0000-000000000037'::uuid, 'PostgreSQL',  'V', 3, 3.0),
      ('e0000000-0000-0000-0000-000000000032'::uuid, 'Java',        'V', 3, 2.0),
      ('e0000000-0000-0000-0000-000000000031'::uuid, 'TypeScript',  'V', 4, 4.0),
      ('e0000000-0000-0000-0000-000000000031'::uuid, 'React',       'V', 4, 4.0),
      ('e0000000-0000-0000-0000-000000000031'::uuid, 'Angular',     'S', 2, 1.0),
      ('e0000000-0000-0000-0000-000000000038'::uuid, 'TypeScript',  'V', 4, 4.0),
      ('e0000000-0000-0000-0000-000000000038'::uuid, 'React',       'V', 3, 3.0),
      ('e0000000-0000-0000-0000-000000000038'::uuid, 'Angular',     'V', 3, 2.0),
      ('e0000000-0000-0000-0000-000000000034'::uuid, 'TypeScript',  'V', 2, 1.0)
)
INSERT INTO employee_skill (
    employee_id, skill_id, self_assessed_level, manager_validated_level,
    years_of_experience, last_used_date, employee_comment, manager_comment,
    validation_status, last_updated_date, last_validated_date
)
SELECT samples.employee_id, skill.id, samples.level,
       CASE WHEN samples.evidence = 'V' THEN samples.level ELSE NULL END,
       samples.experience_years, DATE '2026-11-01',
       'Sample skill record for candidate coverage review',
       CASE WHEN samples.evidence = 'V' THEN 'Sample manager validation in the demonstration database' ELSE NULL END,
       CASE WHEN samples.evidence = 'V' THEN 'VALIDATED' ELSE 'SUBMITTED' END,
       now(), CASE WHEN samples.evidence = 'V' THEN now() ELSE NULL END
FROM samples
JOIN employee ON employee.id = samples.employee_id
JOIN skill ON skill.name = samples.skill_name
ON CONFLICT (employee_id, skill_id) DO NOTHING;

COMMIT;
