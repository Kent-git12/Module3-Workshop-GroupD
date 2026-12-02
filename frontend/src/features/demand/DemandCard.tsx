import { Button, Card, CardActions, CardContent, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { StatusChip } from '../../components';
import type { Demand } from '../../types/demand.types';

interface DemandCardProps {
  demand: Demand;
}

export default function DemandCard({ demand }: DemandCardProps): JSX.Element {
  const filled = demand.positions.filter((position) => position.status === 'FILLED').length;
  const cancelled = demand.positions.filter((position) => position.status === 'CANCELLED').length;

  return (
    <Card variant="outlined" component="article">
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Typography variant="h6">{demand.clientName}</Typography>
          <StatusChip status={demand.deletedAt ? 'ARCHIVED' : demand.status} />
        </Stack>
        <Typography color="text.secondary" variant="body2">
          {demand.horizontalNodeName} · Requested {demand.requestDate}
        </Typography>
        <Typography sx={{ mt: 1 }} variant="body2">
          {demand.projectName ? `Project: ${demand.projectName}` : 'Project to be assigned later'}
        </Typography>
        <Typography variant="body2">
          {demand.positions.length} positions · {filled} filled · {cancelled} cancelled
        </Typography>
        {demand.deletedAt ? (
          <Typography variant="body2" color="text.secondary">
            Archived {demand.deletedAt.slice(0, 10)} by {demand.deletedByUsername ?? 'PMO'}
          </Typography>
        ) : null}
      </CardContent>
      <CardActions>
        <Button component={RouterLink} to={`/workforce/demands/${demand.id}`} size="small">
          View demand
        </Button>
      </CardActions>
    </Card>
  );
}
