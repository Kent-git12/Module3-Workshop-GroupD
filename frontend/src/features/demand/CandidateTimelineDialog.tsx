import { useState } from 'react';
import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Divider, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { DateField } from '../../components';
import type { CandidateEvent, CandidateEventType, PositionSuggestion } from '../../types/demand.types';
import { useToast } from '../../lib/ToastProvider';
import { useAddCandidateEvent } from './suggestionApi';

export const candidateEventLabels: Record<CandidateEventType, string> = {
  PROFILE_SENT: 'CV / profile sent',
  PM_FEEDBACK: 'Requesting PM feedback',
  INTERVIEW_SCHEDULED: 'Interview scheduled',
  INTERVIEW_FEEDBACK: 'Interview feedback',
  OFFER_MADE: 'Offer made',
  OFFER_ACCEPTED: 'Offer accepted',
  OFFER_DECLINED: 'Offer declined',
  START_PLANNED: 'Start planned',
  START_CONFIRMED: 'Start confirmed',
  PM_ACCEPTED: 'Requesting PM accepted',
  PM_REJECTED: 'Requesting PM did not accept'
};

const eventTypes = Object.keys(candidateEventLabels) as CandidateEventType[];
const requiresNote = (type: CandidateEventType): boolean =>
  ['PM_FEEDBACK', 'INTERVIEW_FEEDBACK', 'OFFER_DECLINED', 'PM_ACCEPTED', 'PM_REJECTED'].includes(type);

export default function CandidateTimelineDialog({ suggestion, events, isLoading, isError, canAdd, onClose }: {
  suggestion: PositionSuggestion | null;
  events: CandidateEvent[];
  isLoading: boolean;
  isError: boolean;
  canAdd: boolean;
  onClose: () => void;
}): JSX.Element {
  const [eventType, setEventType] = useState<CandidateEventType>('PROFILE_SENT');
  const [occurredOn, setOccurredOn] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const add = useAddCandidateEvent();
  const { showToast } = useToast();

  const close = () => {
    if (!add.isPending) {
      setEventType('PROFILE_SENT');
      setOccurredOn(new Date().toISOString().slice(0, 10));
      setNote('');
      setError('');
      onClose();
    }
  };
  const save = async () => {
    if (!suggestion || !occurredOn || (requiresNote(eventType) && !note.trim())) {
      setError('Choose a date and add a note for feedback or a final PM decision.');
      return;
    }
    try {
      await add.mutateAsync({ positionId: suggestion.positionId, suggestionId: suggestion.id,
        eventType, occurredOn, note: note.trim() || undefined });
      showToast(eventType === 'PM_ACCEPTED' || eventType === 'PM_REJECTED'
        ? 'Requesting PM decision recorded for this worker and position.' : 'Candidate step recorded.', 'success');
      setEventType('PROFILE_SENT'); setNote(''); setError('');
    } catch { setError('Unable to save this candidate step. Refresh and try again.'); }
  };

  return <Dialog open={Boolean(suggestion)} onClose={close} fullWidth maxWidth="sm">
    <DialogTitle>Candidate timeline: {suggestion?.employeeName ?? ''}</DialogTitle>
    <DialogContent dividers>
      <Stack spacing={2}>
        <Typography variant="body2" color="text.secondary">
          Position {suggestion?.positionNumber}: {suggestion?.roleName}. Each step stays with this worker and position.
        </Typography>
        {isLoading ? <CircularProgress size={24} /> : isError ? <Alert severity="error">Unable to load candidate history.</Alert> :
          events.length ? <Stack spacing={1.5} divider={<Divider />}>
            {events.map((event) => <Stack key={event.id} spacing={0.3}>
              <Typography fontWeight={600}>{candidateEventLabels[event.eventType]} · {event.occurredOn}</Typography>
              <Typography variant="caption" color="text.secondary">Recorded by {event.recordedByUsername}</Typography>
              {event.note ? <Typography variant="body2">{event.note}</Typography> : null}
            </Stack>)}
          </Stack> : <Typography color="text.secondary">No candidate steps recorded yet.</Typography>}
        {canAdd && suggestion?.candidateDecision !== 'PM_REJECTED' ? <>
          <Divider />
          <Typography variant="subtitle1">Record a step</Typography>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField select label="Step" value={eventType} onChange={(event) => setEventType(event.target.value as CandidateEventType)} fullWidth>
            {eventTypes.filter((type) => suggestion?.candidateDecision === 'PENDING' ||
              (type !== 'PM_ACCEPTED' && type !== 'PM_REJECTED')).map((type) =>
              <MenuItem key={type} value={type}>{candidateEventLabels[type]}</MenuItem>)}
          </TextField>
          <DateField label="Step date" value={occurredOn} onChange={setOccurredOn} maxDate={null} required />
          <TextField label={requiresNote(eventType) ? 'Note / decision reason *' : 'Note (optional)'} value={note}
            onChange={(event) => setNote(event.target.value)} inputProps={{ maxLength: 2000 }}
            multiline minRows={2} fullWidth required={requiresNote(eventType)} />
          {eventType === 'PM_ACCEPTED' || eventType === 'PM_REJECTED' ? <Alert severity="info">
            This records the requesting PM's decision. It does not fill the position or create an allocation.
          </Alert> : null}
          <Button variant="contained" onClick={() => { void save(); }} disabled={add.isPending || !occurredOn || (requiresNote(eventType) && !note.trim())} sx={{ alignSelf: 'flex-start' }}>
            {add.isPending ? 'Saving...' : 'Save step'}
          </Button>
        </> : null}
      </Stack>
    </DialogContent>
    <DialogActions><Button onClick={close} disabled={add.isPending}>Close</Button></DialogActions>
  </Dialog>;
}
