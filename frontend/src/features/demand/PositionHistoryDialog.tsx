import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, Typography } from '@mui/material';
import { StatusChip } from '../../components';
import { usePositionStatusHistory } from './demandApi';

interface PositionHistoryDialogProps {
  demandId: string;
  positionId: string;
  open: boolean;
  onClose: () => void;
}

export default function PositionHistoryDialog({ demandId, positionId, open, onClose }: PositionHistoryDialogProps): JSX.Element {
  const { data: events = [], isLoading, isError } = usePositionStatusHistory(demandId, positionId, open);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Position status history</DialogTitle>
      <DialogContent>
        {isLoading ? <CircularProgress size={24} /> : null}
        {isError ? <Alert severity="error">Unable to load status history.</Alert> : null}
        {!isLoading && !isError && events.length === 0 ? (
          <Typography color="text.secondary">No status changes yet.</Typography>
        ) : null}
        <Stack spacing={2} divider={<Divider />}>
          {events.map((event) => (
            <Stack key={event.id} spacing={0.5} sx={{ py: 1 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="body2">{event.previousStatus} →</Typography>
                <StatusChip status={event.newStatus} />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {event.changedByUsername} · {new Date(event.changedAt).toLocaleString()}
              </Typography>
              {event.note ? <Typography variant="body2">{event.note}</Typography> : null}
            </Stack>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
    </Dialog>
  );
}
