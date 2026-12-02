import { useState } from 'react';
import { Alert, Box, Button, Divider, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { WorkforcePageHeader } from '../../../components';
import DemandDetailsFields from '@features/demand/DemandDetailsFields';
import PositionFields, { emptyPosition } from '@features/demand/PositionFields';
import { useCreateDemand } from '@features/demand/demandApi';
import type { DemandDetailsRequest, PositionRequest } from '../../../types/demand.types';
import { useToast } from '../../../lib/ToastProvider';

const initialDetails = (): DemandDetailsRequest => ({
  clientId: '', horizontalNodeId: '', requestDate: new Date().toISOString().slice(0, 10)
});

type DraftPosition = { key: string; value: PositionRequest };
const newDraft = (): DraftPosition => ({ key: crypto.randomUUID(), value: emptyPosition() });

export default function DemandCreatePage(): JSX.Element {
  const navigate = useNavigate();
  const createDemand = useCreateDemand();
  const { showToast } = useToast();
  const [details, setDetails] = useState<DemandDetailsRequest>(initialDetails);
  const [positions, setPositions] = useState<DraftPosition[]>([newDraft()]);
  const [error, setError] = useState('');

  const save = async () => {
    if (!details.clientId || !details.horizontalNodeId || !details.requestDate ||
      positions.some(({ value }) => !value.roleName.trim() || value.allocationPct < 1 || value.allocationPct > 100 ||
        Boolean(value.plannedStartDate && value.plannedEndDate && value.plannedEndDate < value.plannedStartDate))) {
      setError('Complete the required fields and check the position dates and percentages.');
      return;
    }
    setError('');
    try {
      const demand = await createDemand.mutateAsync({ ...details, positions: positions.map(({ value }) => value) });
      showToast('Demand created.', 'success');
      navigate(`/workforce/demands/${demand.id}`);
    } catch {
      setError('Unable to create demand. Check the details and try again.');
    }
  };

  return (
    <Box>
      <WorkforcePageHeader
        title="New staffing demand"
        breadcrumbs={[{ label: 'Demands', to: '/workforce/demands' }, { label: 'New demand' }]}
        description="A project can be selected later. Add one position for each person requested."
      />
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 850 }}>
        <Stack spacing={3}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <DemandDetailsFields value={details} onChange={setDetails} />
          <Divider />
          <Stack spacing={2}>
            <Typography variant="h6">Positions</Typography>
            {positions.map((item, index) => (
              <Paper variant="outlined" sx={{ p: 2 }} key={item.key}>
                <Stack spacing={2}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="subtitle1">Position {index + 1}</Typography>
                    {positions.length > 1 ? (
                      <Button color="error" onClick={() => setPositions((current) => current.filter((draft) => draft.key !== item.key))}>Remove</Button>
                    ) : null}
                  </Stack>
                  <PositionFields
                    value={item.value}
                    onChange={(value) => setPositions((current) => current.map((draft) => draft.key === item.key ? { ...draft, value } : draft))}
                  />
                </Stack>
              </Paper>
            ))}
            <Button variant="outlined" onClick={() => setPositions((current) => [...current, newDraft()])}>Add position</Button>
          </Stack>
          <Stack direction="row" spacing={1}>
            <Button component={RouterLink} to="/workforce/demands">Cancel</Button>
            <Button variant="contained" onClick={save} disabled={createDemand.isPending}>Create demand</Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
