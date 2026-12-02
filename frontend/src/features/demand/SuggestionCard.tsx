import { Alert, Button, Card, CardActions, CardContent, Chip, Stack, Typography } from '@mui/material';
import { StatusChip } from '../../components';
import type { PositionSuggestion, SuggestionHrReview, SuggestionStatus } from '../../types/demand.types';

interface Props {
  suggestion: PositionSuggestion;
  canReview?: boolean;
  canWithdraw?: boolean;
  canAddHrReview?: boolean;
  hrReviews?: SuggestionHrReview[];
  busy?: boolean;
  onReview?: (status: SuggestionStatus) => void;
  onWithdraw?: () => void;
  onAddHrReview?: () => void;
  onOpenTimeline?: () => void;
  eventCount?: number;
}

export default function SuggestionCard({ suggestion, canReview, canWithdraw, canAddHrReview, hrReviews = [], busy, onReview, onWithdraw, onAddHrReview, onOpenTimeline, eventCount = 0 }: Props): JSX.Element {
  return (
    <Card variant="outlined" component="article">
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Typography variant="subtitle1">{suggestion.employeeName}</Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            {suggestion.candidateDecision === 'PENDING' ? <StatusChip status={suggestion.status} /> : null}
            {suggestion.candidateDecision === 'PM_ACCEPTED' ? <Chip label="PM accepted" color="success" size="small" /> : null}
            {suggestion.candidateDecision === 'PM_REJECTED' ? <Chip label="PM did not accept" color="error" size="small" /> : null}
          </Stack>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          Position {suggestion.positionNumber}: {suggestion.roleName} · Added by {suggestion.suggestedByUsername}
        </Typography>
        {suggestion.employeeJobTitle ? <Typography variant="body2">{suggestion.employeeJobTitle}</Typography> : null}
        <Typography variant="body2" sx={{ mt: 1 }}>{suggestion.note}</Typography>
        {suggestion.reviewNote ? <Alert severity="info" sx={{ mt: 1 }}>
          {suggestion.reviewNote}{suggestion.reviewedByUsername ? ` — ${suggestion.reviewedByUsername}` : ''}
        </Alert> : null}
        {suggestion.candidateDecision !== 'PENDING' && suggestion.decisionNote ? <Alert severity={suggestion.candidateDecision === 'PM_ACCEPTED' ? 'success' : 'warning'} sx={{ mt: 1 }}>
          Requesting PM decision: {suggestion.decisionNote}
          {suggestion.decisionByUsername ? ` · Recorded by ${suggestion.decisionByUsername}` : ''}
          {suggestion.decisionAt ? ` · ${new Date(suggestion.decisionAt).toLocaleString()}` : ''}
        </Alert> : null}
        {hrReviews.length ? <Stack spacing={1} sx={{ mt: 2 }}>
          <Typography variant="subtitle2">HR reviews</Typography>
          {hrReviews.map((review) => <Alert key={review.id} severity="info">
            <Typography variant="caption" component="div">{review.authorUsername} · {new Date(review.createdAt).toLocaleString()}</Typography>
            {review.note}
          </Alert>)}
        </Stack> : null}
      </CardContent>
      <CardActions>
        {onOpenTimeline ? <Button size="small" onClick={onOpenTimeline}>Candidate timeline ({eventCount})</Button> : null}
        {canAddHrReview ? <Button size="small" disabled={busy} onClick={onAddHrReview}>Add HR review</Button> : null}
        {canReview && suggestion.status === 'PROPOSED' ? <>
          <Button size="small" disabled={busy} onClick={() => onReview?.('SHORTLISTED')}>Shortlist</Button>
          <Button size="small" color="error" disabled={busy} onClick={() => onReview?.('DECLINED')}>Decline</Button>
        </> : null}
        {canWithdraw && suggestion.status === 'PROPOSED' ? <Button size="small" disabled={busy} onClick={onWithdraw}>Withdraw</Button> : null}
      </CardActions>
    </Card>
  );
}
