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
import { Users as UsersIcon } from "@phosphor-icons/react/dist/ssr/Users";
import { ServerDataTable } from "@/components/core/server-data-table";
import { createUserColumns } from "@/components/dashboard/settings/user-table-columns";
import { getRoleSelectOptions } from "@job-platform/content-api/src/utils/roleOptions";
import type { OrganizationUser } from "@job-platform/content-api/src/types";
import { UserModal } from "@/components/dashboard/settings/user-modal";
import { useSWRConfig, mutate as globalMutate } from "swr";

import { logger } from "@/lib/default-logger";
import { toast } from "@/components/core/toaster";
import api from "@/utils/axios";

const ORGANIZATION_ID = '10';
const USERS_BY_ORG_ENDPOINT = `/api/organizations/${ORGANIZATION_ID}/users`;

export function UserOrganizations(): React.JSX.Element {
  const [editingUser, setEditingUser] = React.useState<OrganizationUser | undefined>();
  const { mutate: _ } = useSWRConfig();

  const handleSubmit = async (user: OrganizationUser) => {
    try {
      const payload = {
        userData: {
          email: user.email,
          phone: user.phone,
        },
        isAdmin: user.isAdmin,
        role: user.role,
      };

      console.log('handleSubmit called with user:', user);
      console.log('Payload being sent:', payload);

      const userId = user.id;
      if (userId) {
        const url = `/api/organizations/${ORGANIZATION_ID}/users/${userId}`;
        console.log('PUT URL:', url);
        // Use existing putUsers endpoint
        await api.put(url, payload);
        toast.success("User updated successfully!");
      } else {
        const url = `/api/organizations/${ORGANIZATION_ID}/users`;
        console.log('POST URL:', url);
        // Use existing postUsers endpoint
        await api.post(url, payload);
        toast.success("User created successfully!");
      }

      console.log('Mutating endpoint:', USERS_BY_ORG_ENDPOINT);
      // Use global mutate to invalidate all related endpoints
      globalMutate(
        (key) => typeof key === 'string' && key.includes(USERS_BY_ORG_ENDPOINT),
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

  const handleEditUser = (user: OrganizationUser) => {
    setEditingUser(user);
  };

  const handleCreateUser = () => {
    setEditingUser({
      email: '',
      phone: '',
      role: 'field',
      isAdmin: false,
    } as OrganizationUser);
  };

  const handleCloseModal = () => {
    setEditingUser(undefined);
  };

  const columns = createUserColumns(handleEditUser);
  const sortOptions = [
    { value: 'user.email', label: 'Email' },
    { value: '-user.email', label: 'Email Desc' },
    { value: 'user.createdAt', label: 'Created At' },
    { value: '-user.createdAt', label: 'Created At Desc' },
  ];

  const filterOptions = [
    {
      field: 'role',
      label: 'Role',
      type: 'select' as const,
      operator: 'equals' as const,
      options: getRoleSelectOptions()
    },
    {
      field: 'isAdmin',
      label: 'Is Admin',
      type: 'boolean' as const,
      operator: 'equals' as const
    },
    {
      field: 'user.email',
      label: 'Email',
      type: 'text' as const,
      operator: 'contains' as const
    }
  ];

  return (
    <Stack spacing={4}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ alignItems: "flex-start" }}>
        <Box sx={{ flex: "1 1 auto" }}>
          <Typography variant="h4"> Organization Users </Typography>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button startIcon={<PlusIcon />} variant="contained" onClick={handleCreateUser}>
            Create User
          </Button>
        </Box>
      </Stack>
      <Card>
        <CardHeader
          avatar={
            <Avatar>
              <UsersIcon fontSize="var(--Icon-fontSize)" />
            </Avatar>
          }
          title="Users"
        />
        <CardContent>
          <Box sx={{ overflowX: "auto" }}>
            <ServerDataTable<OrganizationUser>
              endpoint={USERS_BY_ORG_ENDPOINT}
              columns={columns}
              sortOptions={sortOptions}
              filterOptions={filterOptions}
            />
          </Box>
        </CardContent>
      </Card>
      <UserModal
        open={!!editingUser}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        organizationId={ORGANIZATION_ID}
        user={editingUser}
      />
    </Stack>
  );
}
