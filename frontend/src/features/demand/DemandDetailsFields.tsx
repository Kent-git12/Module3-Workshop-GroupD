import { Alert, Link, MenuItem, Stack, TextField } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { DateField } from '../../components';
import { buildHorizontalNodeLabel, useClients, useHorizontalNodes, useProjects } from '@features/workforce/workforceApi';
import type { DemandDetailsRequest } from '../../types/demand.types';

interface DemandDetailsFieldsProps {
  value: DemandDetailsRequest;
  onChange: (next: DemandDetailsRequest) => void;
}

export default function DemandDetailsFields({ value, onChange }: DemandDetailsFieldsProps): JSX.Element {
  const { data: clientsPage } = useClients(0, 200);
  const { data: nodes = [] } = useHorizontalNodes();
  const { data: projectsPage } = useProjects({ clientId: value.clientId || undefined, size: 200 });
  const clients = clientsPage?.content ?? [];
  const projects = (projectsPage?.content ?? []).filter((project) => project.clientId === value.clientId);

  return (
    <Stack spacing={2}>
      {clients.length === 0 && clientsPage ? (
        <Alert severity="info">
          Add a client in <Link component={RouterLink} to="/workforce/projects">Projects</Link> before creating a demand.
        </Alert>
      ) : null}
      <TextField
        select label="Client" value={value.clientId}
        onChange={(event) => onChange({ ...value, clientId: event.target.value, projectId: undefined })}
        required fullWidth
      >
        {clients.map((client) => <MenuItem key={client.id} value={client.id}>{client.name}</MenuItem>)}
      </TextField>
      <TextField
        select label="Organization area" value={value.horizontalNodeId}
        onChange={(event) => onChange({ ...value, horizontalNodeId: event.target.value })}
        required fullWidth
      >
        {nodes.map((node) => <MenuItem key={node.id} value={node.id}>{buildHorizontalNodeLabel(node, nodes)}</MenuItem>)}
      </TextField>
      <TextField
        select label="Project (optional)" value={value.projectId ?? ''}
        onChange={(event) => onChange({ ...value, projectId: event.target.value || undefined })}
        disabled={!value.clientId} fullWidth
        helperText="You can connect this demand to a project later."
      >
        <MenuItem value="">No project yet</MenuItem>
        {projects.map((project) => <MenuItem key={project.id} value={project.id}>{project.name}</MenuItem>)}
      </TextField>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <DateField
          label="Request date" value={value.requestDate}
          onChange={(date) => onChange({ ...value, requestDate: date })}
          required
        />
        <TextField
          label="Requesting PM / contact" value={value.requesterName ?? ''}
          onChange={(event) => onChange({ ...value, requesterName: event.target.value })}
          inputProps={{ maxLength: 200 }} fullWidth
        />
      </Stack>
      <TextField
        label="Request source" value={value.source ?? ''}
        onChange={(event) => onChange({ ...value, source: event.target.value })}
        helperText="For example: email or Italian system notification"
        inputProps={{ maxLength: 100 }} fullWidth
      />
      <TextField
        label="Notes" value={value.notes ?? ''}
        onChange={(event) => onChange({ ...value, notes: event.target.value })}
        multiline minRows={3} fullWidth
      />
    </Stack>
  );
}
