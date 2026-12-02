import { useState } from 'react';
import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import type { PositionSuggestion, SuggestionStatus } from '../../types/demand.types';
import { useToast } from '../../lib/ToastProvider';
import { useAddHrReview, useCandidateEvents, useDemandHrReviews, useDemandSuggestions, useReviewSuggestion, useWithdrawSuggestion } from './suggestionApi';
import SuggestionCard from './SuggestionCard';
import CandidateTimelineDialog from './CandidateTimelineDialog';

export default function DemandSuggestions({ demandId, canReview, canAddHrReview, openPositionIds }: {
  demandId: string; canReview: boolean; canAddHrReview: boolean; openPositionIds: string[];
}): JSX.Element {
  const { data, isLoading, isError } = useDemandSuggestions(demandId);
  const hrReviews = useDemandHrReviews(demandId);
  const candidateEvents = useCandidateEvents(demandId);
  const addHrReview = useAddHrReview();
  const review = useReviewSuggestion();
  const withdraw = useWithdrawSuggestion();
  const { showToast } = useToast();
  const [target, setTarget] = useState<{ positionId: string; suggestionId: string; status: SuggestionStatus } | null>(null);
  const [hrTarget, setHrTarget] = useState<PositionSuggestion | null>(null);
  const [timelineTargetId, setTimelineTargetId] = useState<string | null>(null);
  const [hrNote, setHrNote] = useState('');
  const [hrError, setHrError] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const submit = async () => {
    if (!target || (target.status === 'DECLINED' && !note.trim())) { setError('Add a reason for declining.'); return; }
    try {
      await review.mutateAsync({ ...target, note: note.trim() || undefined });
      showToast(target.status === 'SHORTLISTED' ? 'Suggestion shortlisted.' : 'Suggestion declined.', 'success');
      setTarget(null); setNote(''); setError('');
    } catch { setError('Unable to review this suggestion.'); }
  };
  const remove = async (positionId: string, suggestionId: string) => {
    try {
      await withdraw.mutateAsync({ positionId, suggestionId });
      showToast('Suggestion withdrawn.', 'success');
    } catch { setError('Unable to withdraw this suggestion.'); }
  };
  const submitHrReview = async () => {
    if (!hrTarget || !hrNote.trim()) { setHrError('Add an HR note or suggestion.'); return; }
    try {
      await addHrReview.mutateAsync({ positionId: hrTarget.positionId, suggestionId: hrTarget.id, note: hrNote.trim() });
      showToast('HR review saved.', 'success');
      setHrTarget(null); setHrNote(''); setHrError('');
    } catch { setHrError('Unable to save the HR review.'); }
  };
  return <>
    <Typography variant="h6">Worker suggestions ({data?.length ?? 0})</Typography>
    {error && !target ? <Alert severity="error">{error}</Alert> : null}
    {isLoading || hrReviews.isLoading || candidateEvents.isLoading ? <CircularProgress size={24} /> : isError || hrReviews.isError || candidateEvents.isError ? <Alert severity="error">Unable to load suggestions and candidate history.</Alert> :
      data?.length ? <Stack spacing={2}>{data.map((suggestion) => <SuggestionCard
        key={suggestion.id}
        suggestion={suggestion}
        hrReviews={hrReviews.data?.filter((item) => item.suggestionId === suggestion.id)}
        canReview={canReview && openPositionIds.includes(suggestion.positionId) && suggestion.candidateDecision === 'PENDING'}
        canWithdraw={canReview && openPositionIds.includes(suggestion.positionId) && suggestion.candidateDecision === 'PENDING'}
        canAddHrReview={canAddHrReview && openPositionIds.includes(suggestion.positionId) && suggestion.candidateDecision === 'PENDING' && (suggestion.status === 'PROPOSED' || suggestion.status === 'SHORTLISTED')}
        busy={review.isPending || withdraw.isPending || addHrReview.isPending}
        eventCount={candidateEvents.data?.filter((item) => item.suggestionId === suggestion.id).length ?? 0}
        onOpenTimeline={() => setTimelineTargetId(suggestion.id)}
        onReview={(status) => { setTarget({ positionId: suggestion.positionId, suggestionId: suggestion.id, status }); setNote(''); setError(''); }}
        onWithdraw={() => { void remove(suggestion.positionId, suggestion.id); }}
        onAddHrReview={() => { setHrTarget(suggestion); setHrNote(''); setHrError(''); }}
      />)}</Stack> :
      <Typography color="text.secondary">No employee suggestions yet.</Typography>}
    <CandidateTimelineDialog
      suggestion={data?.find((item) => item.id === timelineTargetId) ?? null}
      events={candidateEvents.data?.filter((item) => item.suggestionId === timelineTargetId) ?? []}
      isLoading={candidateEvents.isLoading}
      isError={candidateEvents.isError}
      canAdd={canReview && Boolean(data?.find((item) => item.id === timelineTargetId && openPositionIds.includes(item.positionId) && (item.status === 'PROPOSED' || item.status === 'SHORTLISTED')))}
      onClose={() => setTimelineTargetId(null)}
    />
    <Dialog open={Boolean(target)} onClose={() => !review.isPending && setTarget(null)} fullWidth maxWidth="sm">
      <DialogTitle>{target?.status === 'SHORTLISTED' ? 'Shortlist worker?' : 'Decline suggestion?'}</DialogTitle>
      <DialogContent sx={{ pt: '12px !important' }}>
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        <TextField label="Review note" value={note} onChange={(event) => setNote(event.target.value)} required={target?.status === 'DECLINED'} multiline minRows={2} fullWidth />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setTarget(null)} disabled={review.isPending}>Cancel</Button>
        <Button variant="contained" onClick={() => { void submit(); }} disabled={review.isPending || (target?.status === 'DECLINED' && !note.trim())}>Confirm</Button>
      </DialogActions>
    </Dialog>
    <Dialog open={Boolean(hrTarget)} onClose={() => !addHrReview.isPending && setHrTarget(null)} fullWidth maxWidth="sm">
      <DialogTitle>HR review: {hrTarget?.employeeName ?? ''}</DialogTitle>
      <DialogContent sx={{ pt: '12px !important' }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Position {hrTarget?.positionNumber}: {hrTarget?.roleName}
        </Typography>
        {hrError ? <Alert severity="error" sx={{ mb: 2 }}>{hrError}</Alert> : null}
        <TextField label="HR note or suggestion" value={hrNote} onChange={(event) => setHrNote(event.target.value)} inputProps={{ maxLength: 2000 }} required multiline minRows={3} fullWidth />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setHrTarget(null)} disabled={addHrReview.isPending}>Cancel</Button>
        <Button variant="contained" onClick={() => { void submitHrReview(); }} disabled={addHrReview.isPending || !hrNote.trim()}>Save HR review</Button>
      </DialogActions>
    </Dialog>
  </>;
}
