import { useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import type { DemandPosition, RequestedSkill, TeamCandidate } from '../../types/demand.types';
import { useToast } from '../../lib/ToastProvider';
import { useCreateSuggestions, useEmployeeCandidates } from './suggestionApi';

function EmployeeCandidateCard({ candidate, requestedSkills, requestedAllocationPct, selected, onSelect }: {
  candidate: TeamCandidate;
  requestedSkills: RequestedSkill[];
  requestedAllocationPct: number;
  selected: boolean;
  onSelect: () => void;
}): JSX.Element {
  const matchedIds = new Set(candidate.matchedSkills.map((skill) => skill.id));
  const selfAssessedIds = new Set(candidate.selfAssessedRequestedSkills.map((skill) => skill.id));
  const withoutEvidence = requestedSkills.filter((skill) => !matchedIds.has(skill.id) && !selfAssessedIds.has(skill.id));
  const coveragePct = requestedSkills.length
    ? Math.round(candidate.matchedSkills.length / requestedSkills.length * 100)
    : null;
  return <Box component="article" sx={{ p: 2, border: 1, borderColor: selected ? 'primary.main' : 'divider', borderRadius: 1 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
      <Box>
        <Typography fontWeight={600}>{candidate.employeeName}</Typography>
        <Typography variant="body2" color="text.secondary">{candidate.jobTitle ?? candidate.jobProfile ?? 'Role not recorded'}</Typography>
        {coveragePct === null ? <Typography variant="body2">No requested skills specified</Typography> : <>
          <Typography variant="body2" fontWeight={600}>
            Validated skill coverage: {candidate.matchedSkills.length}/{requestedSkills.length} ({coveragePct}%)
          </Typography>
          {candidate.matchedSkills.length ? <Stack direction="row" gap={0.5} flexWrap="wrap" sx={{ mt: 0.5 }}>
            {candidate.matchedSkills.map((skill) => <Chip key={skill.id} size="small" color="success" variant="outlined" label={`Validated: ${skill.name}`} />)}
          </Stack> : null}
          {candidate.selfAssessedRequestedSkills.length ? <Stack direction="row" gap={0.5} flexWrap="wrap" sx={{ mt: 0.5 }}>
            {candidate.selfAssessedRequestedSkills.map((skill) => <Chip key={skill.id} size="small" color="warning" variant="outlined" label={`Self-assessed only: ${skill.name}`} />)}
          </Stack> : null}
          {withoutEvidence.length ? <Typography variant="body2" color="text.secondary">
            No current skill evidence: {withoutEvidence.map((skill) => skill.name).join(', ')}
          </Typography> : null}
        </>}
        <Typography variant="body2">
          Available {candidate.availablePct}% on {candidate.availabilityDate} · Requested {requestedAllocationPct}%
          {candidate.availablePct >= requestedAllocationPct ? ' (meets request at this date)' : ' (below request at this date)'}
        </Typography>
        {candidate.matchingRoleTerms.length ? <Typography variant="body2" color="text.secondary">Role/profile text: {candidate.matchingRoleTerms.join(', ')}</Typography> : null}
      </Box>
      <Button variant={selected ? 'contained' : 'outlined'} disabled={candidate.alreadySuggested} onClick={onSelect}>
        {candidate.alreadySuggested ? 'Suggested' : selected ? 'Remove' : 'Select'}
      </Button>
    </Stack>
  </Box>;
}

export default function EmployeeSuggestionsDialog({ position, onClose }: { position: DemandPosition | null; onClose: () => void }): JSX.Element {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<TeamCandidate[]>([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const { showToast } = useToast();
  const positionId = position?.id ?? '';
  const candidates = useEmployeeCandidates(positionId, search, Boolean(position));
  const create = useCreateSuggestions();

  const close = () => { if (!create.isPending) { setSelected([]); setNote(''); setSearch(''); setError(''); onClose(); } };
  const toggle = (candidate: TeamCandidate) => {
    setSelected((current) => current.some((item) => item.employeeId === candidate.employeeId)
      ? current.filter((item) => item.employeeId !== candidate.employeeId)
      : [...current, candidate]);
  };
  const submit = async () => {
    if (!selected.length || !note.trim()) { setError('Select employees and add a reason for the suggestions.'); return; }
    try {
      const count = selected.length;
      await create.mutateAsync({ positionId, employeeIds: selected.map((item) => item.employeeId), note: note.trim() });
      setSelected([]); setNote(''); setError('');
      showToast(`${count} employee${count === 1 ? '' : 's'} added to this position's suggestions.`, 'success');
    } catch { setError('Unable to add these employees. No suggestions were saved; refresh and try again.'); }
  };

  return <Dialog open={Boolean(position)} onClose={close} fullWidth maxWidth="md">
    <DialogTitle>Employee suggestions: {position?.roleName ?? ''}</DialogTitle>
    <DialogContent dividers>
      <Stack spacing={2}>
        <Typography variant="body2" color="text.secondary">Skill coverage counts validated catalog skills only. Self-assessments, role text, and availability are shown separately at the planned start date (or today).</Typography>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <TextField label="Search workers, role, or skills" value={search} onChange={(event) => setSearch(event.target.value)} fullWidth />
        {selected.length ? <Stack direction="row" gap={0.5} flexWrap="wrap" alignItems="center">
          <Typography variant="body2">Selected ({selected.length}):</Typography>
          {selected.map((candidate) => <Chip key={candidate.employeeId} label={candidate.employeeName} onDelete={() => toggle(candidate)} />)}
        </Stack> : null}
        {position?.requestedSkills.length && candidates.data?.length && candidates.data.every((candidate) =>
          !candidate.matchedSkills.length && !candidate.selfAssessedRequestedSkills.length) ? (
          <Alert severity="info">No employee in these results has current evidence for the requested skills. Role text and availability remain separate clues.</Alert>
        ) : null}
        {candidates.isLoading ? <CircularProgress size={24} /> : candidates.isError ? <Alert severity="error">Unable to load employees.</Alert> :
          candidates.data?.length ? candidates.data.map((candidate) => <EmployeeCandidateCard
            key={candidate.employeeId}
            candidate={candidate}
            requestedSkills={position?.requestedSkills ?? []}
            requestedAllocationPct={position?.allocationPct ?? 0}
            selected={selected.some((item) => item.employeeId === candidate.employeeId)}
            onSelect={() => toggle(candidate)}
          />) :
          <Typography color="text.secondary">No employees match this search.</Typography>}
      </Stack>
    </DialogContent>
    <DialogActions sx={{ display: 'block', px: 3, py: 1.5 }}>
      <TextField
        label="PMO note for every selected employee"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        inputProps={{ maxLength: 1000 }}
        helperText="Required to save; shared by all selected employees."
        multiline
        minRows={2}
        maxRows={3}
        size="small"
        fullWidth
        required
        sx={{ mb: 1 }}
      />
      <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={1}>
        <Typography variant="body2" color="text.secondary" sx={{ mr: 'auto' }}>{selected.length} selected</Typography>
        <Button onClick={close} disabled={create.isPending}>Close</Button>
        <Button variant="contained" disabled={create.isPending || !selected.length || !note.trim()} onClick={() => { void submit(); }}>
          {create.isPending ? 'Saving...' : `Save suggestions (${selected.length})`}
        </Button>
      </Stack>
    </DialogActions>
  </Dialog>;
}
