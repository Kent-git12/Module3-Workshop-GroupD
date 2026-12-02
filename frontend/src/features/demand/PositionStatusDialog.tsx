import { useEffect, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import type { PositionStatus } from '../../types/demand.types';

interface PositionStatusDialogProps {
  status: PositionStatus | null;
  onClose: () => void;
  onConfirm: (status: PositionStatus, note?: string) => Promise<unknown>;
  loading: boolean;
}

const titleFor = (status: PositionStatus): string => {
  if (status === 'FILLED') return 'Mark position filled';
  if (status === 'CANCELLED') return 'Cancel position';
  return 'Reopen position';
};

export default function PositionStatusDialog({ status, onClose, onConfirm, loading }: PositionStatusDialogProps): JSX.Element {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setNote('');
    setError('');
  }, [status]);

  const submit = async () => {
    if (!status) return;
    if (status !== 'FILLED' && !note.trim()) {
      setError('A reason is required.');
      return;
    }
    setError('');
    try {
      await onConfirm(status, note.trim() || undefined);
      onClose();
    } catch {
      setError('Unable to change the position status.');
    }
  };

  return (
    <Dialog open={status !== null} onClose={() => !loading && onClose()} fullWidth maxWidth="sm">
      <DialogTitle>{status ? titleFor(status) : ''}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {status === 'FILLED' ? (
            <Typography variant="body2" color="text.secondary">
              This records the PMO outcome. It does not create a project allocation.
            </Typography>
          ) : null}
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            label={status === 'FILLED' ? 'Note (optional)' : 'Reason'}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            required={status !== 'FILLED'}
            inputProps={{ maxLength: 1000 }}
            multiline minRows={3} fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Back</Button>
        <Button variant="contained" color={status === 'CANCELLED' ? 'error' : 'primary'} onClick={submit} disabled={loading}>
          {loading ? 'Saving...' : status ? titleFor(status) : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
