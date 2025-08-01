"use client";

import * as React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import Grid from "@mui/material/Grid";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import OutlinedInput from "@mui/material/OutlinedInput";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Controller, useForm } from "react-hook-form";

import { logger } from "@/lib/default-logger";
import { toast } from "@/components/core/toaster";
import api from "@/utils/axios";
import type { OrganizationUser } from "@job-platform/content-api/src/types";
import { getRoleSelectOptions } from "@job-platform/content-api/src/utils/roleOptions";

export interface UserModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (user: OrganizationUser) => void;
  organizationId: string;
  user?: OrganizationUser; // Optional user for edit mode
}


// User Modal should receive an OnSubmit, It is dump compoinent. Interaction with api shoudl be done in the parent component.
export function UserModal({ open, onClose, onSubmit, user }: UserModalProps): React.JSX.Element {
  const isEditMode = user?.id !== undefined;
  
  const defaultValues: Partial<OrganizationUser> = {
    id: user?.id, // Preserve the ID for edit mode
    email: user?.email || "",
    phone: user?.phone || "",
    role: user?.role || "field",
    isAdmin: user?.isAdmin || false,
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<Partial<OrganizationUser>>({ defaultValues });

  // Reset form when user prop changes
  React.useEffect(() => {
    const newDefaultValues = {
      id: user?.id, // Preserve the ID for edit mode
      email: user?.email || "",
      phone: user?.phone || "",
      role: user?.role || "field",
      isAdmin: user?.isAdmin || false,
    };
    reset(newDefaultValues);
  }, [user, reset]);

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape' && !isSubmitting) {
      onClose();
    }
  };


  const roleOptions = getRoleSelectOptions();

  // Wrapper function to preserve the original user's ID
  const handleFormSubmit = (formData: Partial<OrganizationUser>) => {
    const userWithId = {
      ...formData,
      id: user?.id // Preserve the original user's ID
    };
    onSubmit(userWithId);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      onKeyDown={handleKeyDown}
      PaperProps={{
        component: 'form',
        onSubmit: handleSubmit(handleFormSubmit),
        sx: { width: 450 }
      }}
    >
      <DialogTitle>
        {isEditMode ? "Edit User" : "Create New User"}
      </DialogTitle>
      
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {isEditMode 
              ? "Update the user information below." 
              : "Enter the user information below to create a new user."
            }
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="email"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.email}>
                    <InputLabel>Email</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Email"
                      type="text"
                      disabled={isSubmitting}
                    />
                    {errors.email && (
                      <FormHelperText>{errors.email.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
            
            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="isAdmin"
                render={({ field }) => (
                  <FormControl fullWidth sx={{ maxWidth: '100%' }}>
                    <InputLabel>Admin Status</InputLabel>
                    <Select
                      {...field}
                      label="Admin Status"
                      disabled={isSubmitting}
                      sx={{ 
                        minWidth: 120,
                        maxWidth: '100%',
                        '& .MuiSelect-select': {
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }
                      }}
                    >
                      <MenuItem value={false}>User</MenuItem>
                      <MenuItem value={true}>Admin</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            
            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.phone}>
                    <InputLabel>Phone</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Phone"
                      placeholder="+1 555-000-0000"
                      disabled={isSubmitting}
                    />
                    {errors.phone && (
                      <FormHelperText>{errors.phone.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
            
            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.role} sx={{ maxWidth: '100%' }}>
                    <InputLabel>Role</InputLabel>
                    <Select
                      {...field}
                      label="Role"
                      disabled={isSubmitting}
                      sx={{ 
                        minWidth: 120,
                        maxWidth: '100%',
                        '& .MuiSelect-select': {
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }
                      }}
                    >
                      {roleOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.role && (
                      <FormHelperText>{errors.role.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
          </Grid>
        </Stack>
      </DialogContent>
      
      <DialogActions>
        <Button 
          onClick={handleClose} 
          disabled={isSubmitting}
          variant="outlined"
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={isSubmitting}
          variant="contained"
          startIcon={isSubmitting ? <CircularProgress size={16} /> : null}
        >
          {isSubmitting 
            ? (isEditMode ? 'Updating...' : 'Creating...') 
            : (isEditMode ? 'Update User' : 'Create User')
          }
        </Button>
      </DialogActions>
    </Dialog>
  );
}