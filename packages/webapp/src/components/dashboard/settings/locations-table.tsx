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
import { MapPin as MapPinIcon } from "@phosphor-icons/react/dist/ssr/MapPin";
import { PencilSimple as PencilIcon } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import { Warehouse as WarehouseIcon } from "@phosphor-icons/react/dist/ssr/Warehouse";

import { dayjs } from "@/lib/dayjs";
import { DataTable } from "@/components/core/data-table";
import type { ColumnDef } from "@/components/core/data-table";
import type { Location } from "@job-platform/content-api/src/types";

const typeColors = {
  'Billing': { label: "Billing", color: "primary" },
  'Branch': { label: "Branch", color: "success" },
  'Jobsite': { label: "Jobsite", color: "info" },
  'Other': { label: "Other", color: "warning" },
  'Inventory': { label: "Inventory", color: "secondary" },
  'With Call': { label: "With Call", color: "error" },
} as const;

const createColumns = (onEdit: (location: Location) => void): ColumnDef<Location>[] => [
  {
    formatter: (row: Location): React.JSX.Element => (
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Avatar sx={{ width: 32, height: 32 }}>
          <MapPinIcon fontSize="small" />
        </Avatar>
        <div>
          <Typography variant="body2" sx={{ whiteSpace: "nowrap", fontWeight: 500 }}>
            {row.name}
          </Typography>
          <Typography color="text.secondary" variant="caption">
            ID: {row.id}
          </Typography>
        </div>
      </Stack>
    ),
    name: "Location",
    width: "200px",
  },
  {
    formatter: (row: Location): React.JSX.Element => {
      const type = row.type || 'Other';
      const typeConfig = typeColors[type as keyof typeof typeColors] || typeColors.Other;
      return (
        <Chip 
          label={typeConfig.label} 
          color={typeConfig.color as "primary" | "success" | "info" | "warning" | "secondary" | "error"}
          size="small" 
          variant="outlined" 
        />
      );
    },
    name: "Type",
    width: "120px",
  },
  {
    formatter: (row: Location): React.JSX.Element => (
      <div>
        <Typography variant="body2" sx={{ fontSize: "0.75rem", fontWeight: 500 }}>
          {row.address.city}, {row.address.state}
        </Typography>
        <Typography color="text.secondary" variant="caption">
          {row.address.address1}
        </Typography>
      </div>
    ),
    name: "Address",
    width: "180px",
  },
  {
    formatter: (row: Location): React.JSX.Element => {
      const canPullInventory = row.settings?.canPullInventory || false;
      return (
        <Chip
          icon={canPullInventory ? <CheckCircleIcon fontSize="small" /> : <WarehouseIcon fontSize="small" />}
          label={canPullInventory ? "Can Pull" : "No Pull"}
          color={canPullInventory ? "success" : "default"}
          size="small"
          variant="outlined"
        />
      );
    },
    name: "Inventory",
    width: "110px",
  },
  {
    formatter: (row: Location): React.JSX.Element => {
      const availableOnAllJobs = row.settings?.availableOnAllJobs || false;
      return (
        <Chip
          label={availableOnAllJobs ? "All Jobs" : "Limited"}
          color={availableOnAllJobs ? "success" : "default"}
          size="small"
          variant="outlined"
        />
      );
    },
    name: "Job Access",
    width: "100px",
  },
  {
    formatter: (row: Location): React.JSX.Element => (
      <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
        {dayjs(row.createdAt).format("MMM D, YY")}
      </Typography>
    ),
    name: "Created",
    width: "80px",
  },
  {
    formatter: (row: Location): React.JSX.Element => (
      <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
        {dayjs(row.updatedAt).format("MMM D, YY")}
      </Typography>
    ),
    name: "Updated",
    width: "80px",
  },
  {
    formatter: (row: Location): React.JSX.Element => (
      <Stack direction="row" spacing={1}>
        <Tooltip title="Edit location">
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

export interface LocationsTableProps {
  rows: Location[];
  loading?: boolean;
  onEdit?: (location: Location) => void;
  // Pagination props
  page?: number;
  totalPages?: number;
  totalDocs?: number;
  onPageChange?: (page: number) => void;
}

export function LocationsTable({ 
  rows, 
  loading, 
  onEdit, 
  page = 1, 
  totalPages = 1, 
  totalDocs = 0, 
  onPageChange 
}: LocationsTableProps): React.JSX.Element {
  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="text.secondary" sx={{ textAlign: "center" }} variant="body2">
          Loading locations...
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
        <DataTable<Location>
          columns={columns}
          rows={rows}
        />
      </Box>
      {rows.length === 0 ? (
        <Box sx={{ p: 3 }}>
          <Typography color="text.secondary" sx={{ textAlign: "center" }} variant="body2">
            No locations found
          </Typography>
        </Box>
      ) : null}
      
      {/* Pagination Controls */}
      {totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Showing {rows.length} of {totalDocs} locations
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