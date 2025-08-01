"use client";

import * as React from "react";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { CheckCircle as CheckCircleIcon } from "@phosphor-icons/react/dist/ssr/CheckCircle";
import { Clock as ClockIcon } from "@phosphor-icons/react/dist/ssr/Clock";
import { PencilSimple as PencilIcon } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import { User as UserIcon } from "@phosphor-icons/react/dist/ssr/User";

import { dayjs } from "@/lib/dayjs";
import { DataTable } from "@/components/core/data-table";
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

const createColumns = (onEdit: (user: OrganizationUser) => void): ColumnDef<OrganizationUser>[] => [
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

export interface UsersTableProps {
  rows: OrganizationUser[];
  loading?: boolean;
  onEdit?: (user: OrganizationUser) => void;
  // Pagination props
  page?: number;
  totalPages?: number;
  totalDocs?: number;
  onPageChange?: (page: number) => void;
}

export function UsersTable({ 
  rows, 
  loading, 
  onEdit, 
  page = 1, 
  totalPages = 1, 
  totalDocs = 0, 
  onPageChange 
}: UsersTableProps): React.JSX.Element {
  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="text.secondary" sx={{ textAlign: "center" }} variant="body2">
          Loading users...
        </Typography>
      </Box>
    );
  }

  const columns = createColumns(onEdit || (() => {}));

  return (
    <React.Fragment>
      <Box sx={{ 
        width: "100%", 
        overflowX: "auto",
        border: "1px solid",
        borderColor: "grey.300",
        borderRadius: 2,
        bgcolor: "background.paper",
        "& .MuiTable-root": {
          minWidth: "700px",
          "& .MuiTableHead-root": {
            borderBottom: "2px solid",
            borderBottomColor: "grey.200"
          },
          "& .MuiTableCell-root": {
            borderBottom: "1px solid",
            borderBottomColor: "grey.100"
          }
        }
      }}>
        <DataTable<OrganizationUser>
          columns={columns}
          rows={rows}
        />
      </Box>
      {rows.length === 0 ? (
        <Box sx={{ p: 3 }}>
          <Typography color="text.secondary" sx={{ textAlign: "center" }} variant="body2">
            No users found
          </Typography>
        </Box>
      ) : null}
      
      {/* Pagination Controls */}
      {totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Showing {rows.length} of {totalDocs} users
          </Typography>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, newPage) => onPageChange?.(newPage)}
            color="primary"
            showFirstButton
            showLastButton
          />
        </Box>
      )}
    </React.Fragment>
  );
}