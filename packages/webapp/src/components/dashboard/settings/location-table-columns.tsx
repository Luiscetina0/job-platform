import * as React from "react";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { CheckCircle as CheckCircleIcon } from "@phosphor-icons/react/dist/ssr/CheckCircle";
import { MapPin as MapPinIcon } from "@phosphor-icons/react/dist/ssr/MapPin";
import { PencilSimple as PencilIcon } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import { Warehouse as WarehouseIcon } from "@phosphor-icons/react/dist/ssr/Warehouse";

import { dayjs } from "@/lib/dayjs";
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

export const createLocationColumns = (onEdit: (location: Location) => void): ColumnDef<Location>[] => [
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
          {row.address.address1}
        </Typography>
        {row.address.address2 && (
          <Typography color="text.secondary" variant="caption" sx={{ display: "block" }}>
            {row.address.address2}
          </Typography>
        )}
        <Typography color="text.secondary" variant="caption">
          {row.address.city}, {row.address.state} {row.address.zipCode}
        </Typography>
      </div>
    ),
    name: "Address",
    width: "200px",
  },
  {
    formatter: (row: Location): React.JSX.Element => {
      const subType = row.subType;
      if (!subType) {
        return <Typography variant="body2" color="text.secondary">-</Typography>;
      }
      return (
        <Chip 
          label={subType} 
          color="info"
          size="small" 
          variant="outlined" 
        />
      );
    },
    name: "SubType",
    width: "120px",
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
    formatter: (row: Location): React.JSX.Element => {
      const canTransferItems = row.settings?.canTransferItems || false;
      return (
        <Chip
          icon={canTransferItems ? <CheckCircleIcon fontSize="small" /> : undefined}
          label={canTransferItems ? "Can Transfer" : "No Transfer"}
          color={canTransferItems ? "success" : "default"}
          size="small"
          variant="outlined"
        />
      );
    },
    name: "Transfer Items",
    width: "120px",
  },
  {
    formatter: (row: Location): React.JSX.Element => {
      const canReceiveDeliveries = row.settings?.canReceiveDeliveries || false;
      return (
        <Chip
          icon={canReceiveDeliveries ? <CheckCircleIcon fontSize="small" /> : undefined}
          label={canReceiveDeliveries ? "Can Receive" : "No Receive"}
          color={canReceiveDeliveries ? "success" : "default"}
          size="small"
          variant="outlined"
        />
      );
    },
    name: "Deliveries",
    width: "120px",
  },
  {
    formatter: (row: Location): React.JSX.Element => {
      const canTransferBetweenWarehouses = row.settings?.canTransferBetweenWarehouses || false;
      return (
        <Chip
          icon={canTransferBetweenWarehouses ? <CheckCircleIcon fontSize="small" /> : undefined}
          label={canTransferBetweenWarehouses ? "Warehouse Transfer" : "No Warehouse Transfer"}
          color={canTransferBetweenWarehouses ? "success" : "default"}
          size="small"
          variant="outlined"
        />
      );
    },
    name: "Warehouse Transfer",
    width: "150px",
  },
  {
    formatter: (row: Location): React.JSX.Element => {
      const poFilter = row.settings?.poFilter || "Show all";
      return (
        <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
          {poFilter}
        </Typography>
      );
    },
    name: "PO Filter",
    width: "120px",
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