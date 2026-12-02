import { useState } from 'react';
import { Alert, Button, Card, CardActions, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { StatusChip } from '../../components';
import type { DemandPosition, PositionRequest } from '../../types/demand.types';
import PositionFields from './PositionFields';
import { useToast } from '../../lib/ToastProvider';
import type { PositionStatus } from '../../types/demand.types';
import { useChangePositionStatus } from './demandApi';
import PositionStatusDialog from './PositionStatusDialog';
import PositionHistoryDialog from './PositionHistoryDialog';

interface PositionCardProps {
  demandId: string;
  position: DemandPosition;
  canEdit?: boolean;
  onSave?: (payload: PositionRequest) => Promise<unknown>;
  onShowSuggestions?: () => void;
}

export default function PositionCard({ demandId, position, canEdit = false, onSave, onShowSuggestions }: PositionCardProps): JSX.Element {
  const { showToast } = useToast();
  const changeStatus = useChangePositionStatus();
  const [editing, setEditing] = useState(false);
  const [targetStatus, setTargetStatus] = useState<PositionStatus | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<PositionRequest>({
    roleName: position.roleName,
    plannedStartDate: position.plannedStartDate ?? undefined,
    plannedEndDate: position.plannedEndDate ?? undefined,
    allocationPct: position.allocationPct,
    seniorityLevel: position.seniorityLevel ?? undefined,
    notes: position.notes ?? undefined,
    requestedSkillIds: position.requestedSkills.map((skill) => skill.id)
  });

  const openEditor = () => {
    setForm({
      roleName: position.roleName,
      plannedStartDate: position.plannedStartDate ?? undefined,
      plannedEndDate: position.plannedEndDate ?? undefined,
      allocationPct: position.allocationPct,
      seniorityLevel: position.seniorityLevel ?? undefined,
      notes: position.notes ?? undefined,
      requestedSkillIds: position.requestedSkills.map((skill) => skill.id)
    });
    setEditing(true);
    setError('');
  };

  const save = async () => {
    if (!onSave || !form.roleName.trim() || form.allocationPct < 1 || form.allocationPct > 100 ||
      (form.plannedStartDate && form.plannedEndDate && form.plannedEndDate < form.plannedStartDate)) return;
    setSaving(true);
    try {
      await onSave(form);
      setEditing(false);
      showToast('Position saved.', 'success');
    } catch {
      setError('Unable to save this position.');
    } finally {
      setSaving(false);
    }
  };

  const saveStatus = async (status: PositionStatus, note?: string) => {
    await changeStatus.mutateAsync({ demandId, positionId: position.id, status, note });
    showToast(`Position ${status === 'OPEN' ? 'reopened' : status.toLowerCase()}.`, 'success');
  };

  return (
    <>
      <Card variant="outlined" component="article">
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
            <Typography variant="subtitle1">Position {position.positionNumber}: {position.roleName}</Typography>
            <StatusChip status={position.status} />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {position.allocationPct}% allocation · {position.plannedStartDate ?? 'Start not set'}
            {position.plannedEndDate ? ` to ${position.plannedEndDate}` : ''}
          </Typography>
          {position.seniorityLevel ? (
            <Typography variant="body2">Requested seniority: {position.seniorityLevel.charAt(0) + position.seniorityLevel.slice(1).toLowerCase()}</Typography>
          ) : null}
          {position.notes ? <Typography variant="body2">{position.notes}</Typography> : null}
          {position.requestedSkills.length > 0 ? (
            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mt: 1 }}>
              {position.requestedSkills.map((skill) => <Chip key={skill.id} label={skill.name} size="small" variant="outlined" />)}
            </Stack>
          ) : null}
        </CardContent>
        <CardActions>
          {canEdit && position.status === 'OPEN' && onShowSuggestions ? (
            <Button size="small" variant="outlined" onClick={onShowSuggestions}>Show employee suggestions</Button>
          ) : null}
          {canEdit && onSave && position.status === 'OPEN' ? (
            <Button size="small" onClick={openEditor}>Edit position</Button>
          ) : null}
          {canEdit && position.status === 'OPEN' ? (
            <>
              <Button size="small" onClick={() => setTargetStatus('FILLED')}>Mark filled</Button>
              <Button size="small" color="error" onClick={() => setTargetStatus('CANCELLED')}>Cancel position</Button>
            </>
          ) : null}
          {canEdit && position.status !== 'OPEN' ? (
            <Button size="small" onClick={() => setTargetStatus('OPEN')}>Reopen</Button>
          ) : null}
          <Button size="small" onClick={() => setHistoryOpen(true)}>History</Button>
        </CardActions>
      </Card>
      <Dialog open={editing} onClose={() => !saving && setEditing(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit position {position.positionNumber}</DialogTitle>
        <DialogContent sx={{ pt: '12px !important' }}>
          {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
          <PositionFields value={form} onChange={setForm} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.roleName.trim()} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
      <PositionStatusDialog
        status={targetStatus}
        onClose={() => setTargetStatus(null)}
        onConfirm={saveStatus}
        loading={changeStatus.isPending}
      />
      <PositionHistoryDialog
        demandId={demandId}
        positionId={position.id}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />
    </>
  );
}
