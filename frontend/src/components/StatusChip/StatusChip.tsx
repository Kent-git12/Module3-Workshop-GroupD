import type { ChipProps } from '@mui/material';
import { Chip } from '@mui/material';
import { EmploymentStatus, SkillStatus, ValidationRequestStatus, ValidationStatus } from '../../types/enums';

type StatusValue = SkillStatus | ValidationStatus | ValidationRequestStatus | EmploymentStatus | string;

const COLOR_MAP: Record<string, ChipProps['color']> = Object.assign(
  {},
  {
    [SkillStatus.ACTIVE]: 'success',
    [SkillStatus.INACTIVE]: 'default',
    [SkillStatus.DEPRECATED]: 'warning'
  },
  {
    [ValidationStatus.DRAFT]: 'default',
    [ValidationStatus.SUBMITTED]: 'info',
    [ValidationStatus.VALIDATED]: 'success',
    [ValidationStatus.REJECTED]: 'error',
    [ValidationStatus.NEEDS_CLARIFICATION]: 'warning',
    [ValidationStatus.ARCHIVED]: 'default'
  },
  {
    [ValidationRequestStatus.SUBMITTED]: 'info',
    [ValidationRequestStatus.APPROVED]: 'success',
    [ValidationRequestStatus.REJECTED]: 'error',
    [ValidationRequestStatus.NEEDS_CLARIFICATION]: 'warning',
    [ValidationRequestStatus.CANCELLED]: 'default'
  },
  {
    [EmploymentStatus.ACTIVE]: 'success',
    [EmploymentStatus.ON_LEAVE]: 'warning',
    [EmploymentStatus.TERMINATED]: 'default'
  },
  {
    OPEN: 'info',
    FILLED: 'success',
    COMPLETED: 'success',
    CANCELLED: 'default',
    ARCHIVED: 'default'
  }
);

const formatLabel = (value: string): string =>
  value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

interface StatusChipProps {
  status: StatusValue;
  size?: ChipProps['size'];
}

const StatusChip = ({ status, size = 'small' }: StatusChipProps): JSX.Element => (
  <Chip label={formatLabel(String(status))} color={COLOR_MAP[String(status)] ?? 'default'} size={size} />
);

export default StatusChip;
