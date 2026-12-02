import { Autocomplete, MenuItem, Stack, TextField } from '@mui/material';
import { DateField } from '../../components';
import type { PositionRequest, SeniorityLevel } from '../../types/demand.types';
import { useSkills } from '@features/skill/skillApi';
import { SkillStatus } from '../../types/enums';

const SENIORITY_OPTIONS: SeniorityLevel[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT', 'MASTER'];

interface PositionFieldsProps {
  value: PositionRequest;
  onChange: (next: PositionRequest) => void;
}

export const emptyPosition = (): PositionRequest => ({ roleName: '', allocationPct: 100, requestedSkillIds: [] });

export default function PositionFields({ value, onChange }: PositionFieldsProps): JSX.Element {
  const { data: skillsPage } = useSkills({ status: SkillStatus.ACTIVE, size: 200 });
  const skills = skillsPage?.content ?? [];

  return (
    <Stack spacing={2}>
      <TextField
        label="Requested role"
        value={value.roleName}
        onChange={(event) => onChange({ ...value, roleName: event.target.value })}
        required
        fullWidth
        inputProps={{ maxLength: 200 }}
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <DateField
          label="Planned start"
          value={value.plannedStartDate ?? ''}
          onChange={(date) => onChange({ ...value, plannedStartDate: date || undefined })}
          maxDate={null}
        />
        <DateField
          label="Planned end"
          value={value.plannedEndDate ?? ''}
          onChange={(date) => onChange({ ...value, plannedEndDate: date || undefined })}
          maxDate={null}
          error={Boolean(value.plannedStartDate && value.plannedEndDate && value.plannedEndDate < value.plannedStartDate)}
          helperText={value.plannedStartDate && value.plannedEndDate && value.plannedEndDate < value.plannedStartDate ? 'End must be on or after start' : undefined}
        />
      </Stack>
      <TextField
        label="Allocation %"
        type="number"
        value={value.allocationPct}
        onChange={(event) => onChange({ ...value, allocationPct: Number(event.target.value) })}
        required
        inputProps={{ min: 1, max: 100 }}
      />
      <TextField
        select
        label="Requested seniority"
        value={value.seniorityLevel ?? ''}
        onChange={(event) => onChange({ ...value, seniorityLevel: (event.target.value || undefined) as SeniorityLevel | undefined })}
        fullWidth
      >
        <MenuItem value="">Not specified</MenuItem>
        {SENIORITY_OPTIONS.map((level) => (
          <MenuItem key={level} value={level}>
            {level.charAt(0) + level.slice(1).toLowerCase()}
          </MenuItem>
        ))}
      </TextField>
      <Autocomplete
        multiple
        options={skills}
        value={skills.filter((skill) => (value.requestedSkillIds ?? []).includes(skill.id))}
        onChange={(_, selected) => onChange({ ...value, requestedSkillIds: selected.map((skill) => skill.id) })}
        getOptionLabel={(skill) => skill.name}
        isOptionEqualToValue={(option, selected) => option.id === selected.id}
        renderInput={(params) => <TextField {...params} label="Requested skills" helperText="Choose skills from the existing catalog." />}
      />
      <TextField
        label="Notes"
        value={value.notes ?? ''}
        onChange={(event) => onChange({ ...value, notes: event.target.value })}
        inputProps={{ maxLength: 200 }}
        fullWidth
        multiline
        minRows={2}
      />
    </Stack>
  );
}
