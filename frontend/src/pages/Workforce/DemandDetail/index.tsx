import { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog, StatusChip, WorkforcePageHeader } from '../../../components';
import DemandDetailsFields from '@features/demand/DemandDetailsFields';
import PositionCard from '@features/demand/PositionCard';
import PositionFields, { emptyPosition } from '@features/demand/PositionFields';
import DemandSuggestions from '@features/demand/DemandSuggestions';
import EmployeeSuggestionsDialog from '@features/demand/EmployeeSuggestionsDialog';
import { useAddDemandPosition, useArchiveDemand, useDemand, useRestoreDemand, useUpdateDemand, useUpdateDemandPosition } from '@features/demand/demandApi';
import useAuthStore from '@store/authStore';
import { UserRole } from '../../../types/enums';
import type { DemandDetailsRequest, DemandPosition, PositionRequest } from '../../../types/demand.types';
import { useToast } from '../../../lib/ToastProvider';

export default function DemandDetailPage(): JSX.Element {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: demand, isLoading, isError } = useDemand(id);
  const updateDemand = useUpdateDemand();
  const addPosition = useAddDemandPosition();
  const updatePosition = useUpdateDemandPosition();
  const archiveDemand = useArchiveDemand();
  const restoreDemand = useRestoreDemand();
  const role = useAuthStore((state) => state.user?.role);
  const { showToast } = useToast();
  const canWrite = role === UserRole.ADMIN || role === UserRole.PMO;
  const canEdit = canWrite && !demand?.deletedAt;
  const [details, setDetails] = useState<DemandDetailsRequest | null>(null);
  const [loadedDemandId, setLoadedDemandId] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState('');
  const [adding, setAdding] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [newPosition, setNewPosition] = useState<PositionRequest>(emptyPosition);
  const [suggestionPosition, setSuggestionPosition] = useState<DemandPosition | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (demand && loadedDemandId !== demand.id) {
      setDetails({
        clientId: demand.clientId,
        horizontalNodeId: demand.horizontalNodeId,
        projectId: demand.projectId ?? undefined,
        requesterName: demand.requesterName ?? undefined,
        source: demand.source ?? undefined,
        requestDate: demand.requestDate,
        notes: demand.notes ?? undefined
      });
      setLoadedDemandId(demand.id);
      setDetailsError('');
    }
  }, [demand, loadedDemandId]);

  if (isLoading) return <CircularProgress />;
  if (isError || !demand || !id) return <Alert severity="error">Unable to load this demand.</Alert>;
  if (!details || loadedDemandId !== demand.id) return <CircularProgress />;

  const saveDetails = async () => {
    if (!details.clientId || !details.horizontalNodeId || !details.requestDate) {
      setDetailsError('Client, organization area, and request date are required.');
      return;
    }
    setDetailsError('');
    try {
      await updateDemand.mutateAsync({ id, payload: details });
      showToast('Request details saved.', 'success');
    } catch {
      setDetailsError('Unable to save demand details.');
    }
  };

  const savePosition = async () => {
    if (!newPosition.roleName.trim() || newPosition.allocationPct < 1 || newPosition.allocationPct > 100 ||
      (newPosition.plannedStartDate && newPosition.plannedEndDate && newPosition.plannedEndDate < newPosition.plannedStartDate)) {
      setError('Check the new position details.');
      return;
    }
    setError('');
    try {
      await addPosition.mutateAsync({ demandId: id, payload: newPosition });
      setNewPosition(emptyPosition());
      setAdding(false);
      showToast('Position added.', 'success');
    } catch {
      setError('Unable to add position.');
    }
  };

  const archive = async () => {
    if (!id) return;
    setError('');
    try {
      await archiveDemand.mutateAsync(id);
      setArchiveDialogOpen(false);
      showToast('Demand archived. Its tracking is retained.', 'success');
      navigate('/workforce/demands');
    } catch {
      setError('Unable to archive demand.');
    }
  };

  const restore = async () => {
    if (!id) return;
    setError('');
    try {
      await restoreDemand.mutateAsync(id);
      showToast('Demand restored.', 'success');
    } catch {
      setError('Unable to restore demand.');
    }
  };

  return (
    <Box>
      <WorkforcePageHeader
        title="Staffing demand"
        breadcrumbs={[{ label: 'Demands', to: '/workforce/demands' }, { label: 'Demand detail' }]}
        description={`${demand.clientName} · ${demand.horizontalNodeName}`}
      />
      <Stack spacing={3} sx={{ maxWidth: 950 }}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        {demand.deletedAt ? (
          <Alert severity="info">
            Archived {demand.deletedAt.slice(0, 10)} by {demand.deletedByUsername ?? 'PMO'}. This demand and its positions remain available for tracking; restore it to edit.
          </Alert>
        ) : null}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <StatusChip status={demand.deletedAt ? 'ARCHIVED' : demand.status} />
          <Stack direction="row" spacing={1}>
            {canWrite && !demand.deletedAt ? (
              <Button color="error" variant="outlined" onClick={() => setArchiveDialogOpen(true)}>Archive demand</Button>
            ) : null}
            {canWrite && demand.deletedAt ? (
              <Button variant="outlined" onClick={restore} disabled={restoreDemand.isPending}>Restore demand</Button>
            ) : null}
            <Button component={RouterLink} to="/workforce/demands">Back to demands</Button>
          </Stack>
        </Stack>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography variant="h6">Request details</Typography>
            {canEdit ? (
              <>
                <DemandDetailsFields
                  value={details}
                  onChange={(next) => {
                    setDetails(next);
                    setDetailsError('');
                  }}
                />
                <Button variant="contained" onClick={saveDetails} disabled={updateDemand.isPending} sx={{ alignSelf: 'flex-start' }}>
                  {updateDemand.isPending ? 'Saving...' : 'Save details'}
                </Button>
                {detailsError ? <Alert severity="error">{detailsError}</Alert> : null}
              </>
            ) : (
              <Stack spacing={1}>
                <Typography>Requested: {demand.requestDate}</Typography>
                <Typography>Project: {demand.projectName ?? 'Not linked yet'}</Typography>
                <Typography>Requesting PM: {demand.requesterName ?? 'Not recorded'}</Typography>
                <Typography>Source: {demand.source ?? 'Not recorded'}</Typography>
                {demand.notes ? <Typography>{demand.notes}</Typography> : null}
              </Stack>
            )}
          </Stack>
        </Paper>
        <Divider />
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Positions ({demand.positions.length})</Typography>
          {canEdit ? <Button variant="outlined" onClick={() => setAdding(true)}>Add position</Button> : null}
        </Stack>
        {demand.positions.map((position) => (
          <PositionCard
            key={position.id}
            demandId={id}
            position={position}
            canEdit={Boolean(canEdit)}
            onShowSuggestions={() => setSuggestionPosition(position)}
            onSave={(payload) => updatePosition.mutateAsync({ demandId: id, positionId: position.id, payload })}
          />
        ))}
        {canWrite || role === UserRole.HR ? <>
          <Divider />
          <DemandSuggestions
            demandId={id}
            canReview={Boolean(canEdit && demand.status === 'OPEN')}
            canAddHrReview={role === UserRole.HR && !demand.deletedAt && demand.status === 'OPEN'}
            openPositionIds={demand.positions.filter((position) => position.status === 'OPEN').map((position) => position.id)}
          />
        </> : null}
      </Stack>
      <EmployeeSuggestionsDialog position={suggestionPosition} onClose={() => setSuggestionPosition(null)} />
      <Dialog open={adding} onClose={() => !addPosition.isPending && setAdding(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add position</DialogTitle>
        <DialogContent sx={{ pt: '12px !important' }}>
          <PositionFields value={newPosition} onChange={setNewPosition} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAdding(false)} disabled={addPosition.isPending}>Cancel</Button>
          <Button variant="contained" onClick={savePosition} disabled={addPosition.isPending || !newPosition.roleName.trim()}>
            Add position
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={archiveDialogOpen}
        title="Archive demand?"
        message="This demand will leave the active list. Its positions and tracking will remain available in Archived demands."
        confirmLabel="Archive"
        loading={archiveDemand.isPending}
        onConfirm={() => { void archive(); }}
        onCancel={() => setArchiveDialogOpen(false)}
      />
    </Box>
  );
}
