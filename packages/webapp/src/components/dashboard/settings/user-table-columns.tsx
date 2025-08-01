import * as React from "react";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { CheckCircle as CheckCircleIcon } from "@phosphor-icons/react/dist/ssr/CheckCircle";
import { Clock as ClockIcon } from "@phosphor-icons/react/dist/ssr/Clock";
import { PencilSimple as PencilIcon } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import { User as UserIcon } from "@phosphor-icons/react/dist/ssr/User";

import { dayjs } from "@/lib/dayjs";
import type { ColumnDef } from "@/components/core/data-table";
import type { OrganizationUser } from "@job-platform/content-api/src/types";

const roleColors = {
  back_office: { label: "Back Office", color: "primary" },
  field: { label: "Field", color: "success" },
  field_ordering: { label: "Field Ordering", color: "info" },
  procurement: { label: "Procurement", color: "warning" },
  warehouse: { label: "Warehouse", color: "secondary" },
  service: { label: "Service", color: "error" },
} as const;

export const createUserColumns = (onEdit: (user: OrganizationUser) => void): ColumnDef<OrganizationUser>[] => [
  {
    formatter: (row: OrganizationUser): React.JSX.Element => (
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Avatar sx={{ width: 32, height: 32 }}>
          <UserIcon fontSize="small" />
        </Avatar>
        <div>
          <Typography variant="body2" sx={{ whiteSpace: "nowrap", fontWeight: 500 }}>
            {row.email}
          </Typography>
          <Typography color="text.secondary" variant="caption">
            ID: {row.id}
          </Typography>
        </div>
      </Stack>
    ),
    name: "User",
    width: "200px",
  },
  {
    formatter: (row: OrganizationUser): React.JSX.Element => {
      const role = row.role || 'field';
      const roleConfig = roleColors[role as keyof typeof roleColors] || roleColors.field;
      return (
        <Chip 
          label={roleConfig.label} 
          color={roleConfig.color as "primary" | "success" | "info" | "warning" | "secondary" | "error"}
          size="small" 
          variant="outlined" 
        />
      );
    },
    name: "Role",
    width: "120px",
  },
  {
    formatter: (row: OrganizationUser): React.JSX.Element => {
      const isAdmin = row.isAdmin || false;
      return (
        <Chip
          icon={isAdmin ? <CheckCircleIcon fontSize="small" /> : <ClockIcon fontSize="small" />}
          label={isAdmin ? "Admin" : "User"}
          color={isAdmin ? "success" : "default"}
          size="small"
          variant="outlined"
        />
      );
    },
    name: "Status",
    width: "100px",
  },
  {
    formatter: (row: OrganizationUser): React.JSX.Element => (
      <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
        {row.phone || 'N/A'}
      </Typography>
    ),
    name: "Phone",
    width: "120px",
  },
  {
    formatter: (row: OrganizationUser): React.JSX.Element => (
      <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
        {dayjs(row.createdAt).format("MMM D, YY")}
      </Typography>
    ),
    name: "Created",
    width: "80px",
  },
  {
    formatter: (row: OrganizationUser): React.JSX.Element => (
      <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
        {dayjs(row.updatedAt).format("MMM D, YY")}
      </Typography>
    ),
    name: "Updated",
    width: "80px",
  },
  {
    formatter: (row: OrganizationUser): React.JSX.Element => (
      <Stack direction="row" spacing={1}>
        <Tooltip title="Edit user">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(row);
            }}
          >
            <PencilIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    ),
    name: "Actions",
    width: "80px",
  },
];