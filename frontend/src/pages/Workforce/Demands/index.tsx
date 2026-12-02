import { useState } from 'react';
import { Alert, Box, Button, Grid, Stack, Tab, Tabs } from '@mui/material';
import { WorkforcePageHeader } from '../../../components';
import DemandCard from '@features/demand/DemandCard';
import { useDemands } from '@features/demand/demandApi';
import useAuthStore from '@store/authStore';
import { UserRole } from '../../../types/enums';
import { Link as RouterLink } from 'react-router-dom';

export default function DemandsPage(): JSX.Element {
  const [page, setPage] = useState(0);
  const [archived, setArchived] = useState(false);
  const { data, isLoading, isError } = useDemands(page, archived);
  const role = useAuthStore((state) => state.user?.role);
  const canWrite = role === UserRole.ADMIN || role === UserRole.PMO;

  return (
    <Box>
      <WorkforcePageHeader
        title="Staffing demands"
        description="Track requested positions before or after a project is known."
        actions={canWrite ? <Button component={RouterLink} to="/workforce/demands/new" variant="contained">New demand</Button> : undefined}
      />
      <Tabs
        value={archived ? 'archived' : 'active'}
        onChange={(_, value: 'active' | 'archived') => {
          setArchived(value === 'archived');
          setPage(0);
        }}
        sx={{ mb: 2 }}
      >
        <Tab label="Active" value="active" />
        <Tab label="Archived" value="archived" />
      </Tabs>
      {isError ? <Alert severity="error">Unable to load demands.</Alert> : null}
      {!isLoading && !isError && data?.content.length === 0 ? (
        <Alert severity="info">{archived ? 'No archived demands.' : 'No active demands yet. PMO can create the first one.'}</Alert>
      ) : null}
      <Grid container spacing={2}>
        {data?.content.map((demand) => (
          <Grid item xs={12} md={6} xl={4} key={demand.id}>
            <DemandCard demand={demand} />
          </Grid>
        ))}
      </Grid>
      {data && data.page.totalPages > 1 ? (
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button disabled={page === 0} onClick={() => setPage((current) => current - 1)}>Previous</Button>
          <Button disabled={page + 1 >= data.page.totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button>
        </Stack>
      ) : null}
    </Box>
  );
}
