"use client";

import * as React from "react";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr/Plus";
import { MapPin as MapPinIcon } from "@phosphor-icons/react/dist/ssr/MapPin";
import { ServerDataTable } from "@/components/core/server-data-table";
import { createLocationColumns } from "@/components/dashboard/settings/location-table-columns";
import { LocationModal } from "@/components/dashboard/settings/location-modal";
import type { Location } from "@job-platform/content-api/src/types";
import { useSWRConfig, mutate as globalMutate } from "swr";

import { logger } from "@/lib/default-logger";
import { toast } from "@/components/core/toaster";
import api from "@/utils/axios";

const ORGANIZATION_ID = '10';
const LOCATIONS_BY_ORG_ENDPOINT = `/api/organizations/${ORGANIZATION_ID}/locations`;

export function LocationOrganizations(): React.JSX.Element {
  const [editingLocation, setEditingLocation] = React.useState<Location | undefined>();
  const { mutate: _ } = useSWRConfig();

  const handleSubmit = async (location: Location) => {
    try {
      const payload = {
        locationData: {
          name: location.name,
          type: location.type,
          subType: location.subType,
          settings: location.settings,
          address: location.address,
        }
      };

      console.log('handleSubmit called with location:', location);
      console.log('Payload being sent:', payload);

      const locationId = location.id;
      if (locationId) {
        const url = `/api/organizations/${ORGANIZATION_ID}/locations/${locationId}`;
        console.log('PUT URL:', url);
        // Use existing putLocations endpoint
        await api.put(url, payload);
        toast.success("Location updated successfully!");
      } else {
        const url = `/api/organizations/${ORGANIZATION_ID}/locations`;
        console.log('POST URL:', url);
        // Use existing postLocations endpoint
        await api.post(url, payload);
        toast.success("Location created successfully!");
      }

      console.log('Mutating endpoint:', LOCATIONS_BY_ORG_ENDPOINT);
      // Use global mutate to invalidate all related endpoints
      globalMutate(
        (key) => typeof key === 'string' && key.includes(LOCATIONS_BY_ORG_ENDPOINT),
        undefined,
        { revalidate: true }
      );
      handleCloseModal();
    } catch (error: unknown) {
      console.error('Full error object:', error);
      console.error('Error response:', error.response?.data);
      logger.error(error);
      const errorMessage = error instanceof Error ? error.message : "Something went wrong!";
      toast.error(errorMessage);
    }
  };

  const handleEditLocation = (location: Location) => {
    setEditingLocation(location);
  };

  const handleCreateLocation = () => {
    setEditingLocation({
      id: '',
      name: '',
      type: 'Other',
      settings: {
        availableOnAllJobs: false,
        canPullInventory: false,
        canTransferItems: false,
        canReceiveDeliveries: false,
        canTransferBetweenWarehouses: false,
        poFilter: 'Show all'
      },
      address: {
        address1: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'US'
      },
      createdAt: '',
      updatedAt: ''
    } as Location);
  };

  const handleCloseModal = () => {
    setEditingLocation(undefined);
  };

  const columns = createLocationColumns(handleEditLocation);
  const sortOptions = [
    { value: 'locationId.name', label: 'Name' },
    { value: '-locationId.name', label: 'Name Desc' },
    { value: 'locationId.type', label: 'Type' },
    { value: '-locationId.type', label: 'Type Desc' },
    { value: 'locationId.createdAt', label: 'Created At' },
    { value: '-locationId.createdAt', label: 'Created At Desc' },
  ];

  const filterOptions = [
    {
      field: 'locationId.type',
      label: 'Type',
      type: 'select' as const,
      operator: 'equals' as const,
      options: [
        { value: 'Billing', label: 'Billing' },
        { value: 'Branch', label: 'Branch' },
        { value: 'Jobsite', label: 'Jobsite' },
        { value: 'Other', label: 'Other' },
        { value: 'Inventory', label: 'Inventory' },
        { value: 'With Call', label: 'With Call' }
      ]
    },
    {
      field: 'locationId.settings.availableOnAllJobs',
      label: 'Available On All Jobs',
      type: 'boolean' as const,
      operator: 'equals' as const
    },
    {
      field: 'locationId.settings.canPullInventory',
      label: 'Can Pull Inventory', 
      type: 'boolean' as const,
      operator: 'equals' as const
    },
    {
      field: 'locationId.name',
      label: 'Name',
      type: 'text' as const,
      operator: 'contains' as const
    }
  ];

  return (
    <Stack spacing={4}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ alignItems: "flex-start" }}>
        <Box sx={{ flex: "1 1 auto" }}>
          <Typography variant="h4">Oganization Locations</Typography>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button startIcon={<PlusIcon />} variant="contained" onClick={handleCreateLocation}>
            Create Location
          </Button>
        </Box>
      </Stack>
      <Card>
        <CardHeader
          avatar={
            <Avatar>
              <MapPinIcon fontSize="var(--Icon-fontSize)" />
            </Avatar>
          }
          title="Locations"
        />
        <CardContent>
          <Box sx={{ overflowX: "auto" }}>
            <ServerDataTable<Location>
              endpoint={LOCATIONS_BY_ORG_ENDPOINT}
              columns={columns}
              sortOptions={sortOptions}
              filterOptions={filterOptions}
            />
          </Box>
        </CardContent>
      </Card>
      <LocationModal
        open={!!editingLocation}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        organizationId={ORGANIZATION_ID}
        location={editingLocation}
      />
    </Stack>
  );
}