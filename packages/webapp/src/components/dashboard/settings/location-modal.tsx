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
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import { Controller, useForm } from "react-hook-form";

import { logger } from "@/lib/default-logger";
import { toast } from "@/components/core/toaster";
import api from "@/utils/axios";
import type { Location } from "@job-platform/content-api/src/types";

export interface LocationModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (location: Location) => void;
  organizationId: string;
  location?: Location; // Optional location for edit mode
}

// Location Modal should receive an OnSubmit, It is dump component. Interaction with api should be done in the parent component.
export function LocationModal({ open, onClose, onSubmit, location }: LocationModalProps): React.JSX.Element {
  const isEditMode = location?.id !== undefined && location?.id !== "";
  
  const defaultValues: Partial<Location> = {
    id: location?.id,
    name: location?.name || "",
    type: location?.type || "Other",
    subType: location?.subType || null,
    settings: {
      availableOnAllJobs: location?.settings?.availableOnAllJobs || false,
      canPullInventory: location?.settings?.canPullInventory || false,
      canTransferItems: location?.settings?.canTransferItems || false,
      canReceiveDeliveries: location?.settings?.canReceiveDeliveries || false,
      canTransferBetweenWarehouses: location?.settings?.canTransferBetweenWarehouses || false,
      poFilter: location?.settings?.poFilter || "Show all",
    },
    address: {
      address1: location?.address?.address1 || "",
      address2: location?.address?.address2 || "",
      city: location?.address?.city || "",
      state: location?.address?.state || "",
      zipCode: location?.address?.zipCode || "",
      country: location?.address?.country || "US",
      latitude: location?.address?.latitude || null,
      longitude: location?.address?.longitude || null,
    },
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<Partial<Location>>({ defaultValues });

  // Watch the type field to conditionally show subType
  const selectedType = watch("type");

  // Clear subType when type is changed from Inventory to something else
  React.useEffect(() => {
    if (selectedType && selectedType !== "Inventory") {
      // Clear subType when type is not Inventory
      setValue("subType", null);
    }
  }, [selectedType, setValue]);

  // Reset form when location prop changes
  React.useEffect(() => {
    const newDefaultValues = {
      id: location?.id,
      name: location?.name || "",
      type: location?.type || "Other",
      subType: location?.subType || null,
      settings: {
        availableOnAllJobs: location?.settings?.availableOnAllJobs || false,
        canPullInventory: location?.settings?.canPullInventory || false,
        canTransferItems: location?.settings?.canTransferItems || false,
        canReceiveDeliveries: location?.settings?.canReceiveDeliveries || false,
        canTransferBetweenWarehouses: location?.settings?.canTransferBetweenWarehouses || false,
        poFilter: location?.settings?.poFilter || "Show all",
      },
      address: {
        address1: location?.address?.address1 || "",
        address2: location?.address?.address2 || "",
        city: location?.address?.city || "",
        state: location?.address?.state || "",
        zipCode: location?.address?.zipCode || "",
        country: location?.address?.country || "US",
        latitude: location?.address?.latitude || null,
        longitude: location?.address?.longitude || null,
      },
    };
    reset(newDefaultValues);
  }, [location, reset]);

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

  const typeOptions = [
    { value: "Billing", label: "Billing" },
    { value: "Branch", label: "Branch" },
    { value: "Jobsite", label: "Jobsite" },
    { value: "Other", label: "Other" },
    { value: "Inventory", label: "Inventory" },
    { value: "With Call", label: "With Call" },
  ];

  const subTypeOptions = [
    { value: "Warehouse", label: "Warehouse" },
    { value: "Shipping Container", label: "Shipping Container" },
    { value: "On-Site", label: "On-Site" },
    { value: "Truck/Van", label: "Truck/Van" },
    { value: "Yard", label: "Yard" },
  ];

  const poFilterOptions = [
    { value: "Show all", label: "Show All" },
    { value: "Only show general stock POs", label: "Only General Stock POs" },
    { value: "Only show job stock POs", label: "Only Job Stock POs" },
  ];

  // Wrapper function to preserve the original location's ID
  const handleFormSubmit = (formData: Partial<Location>) => {
    const locationWithId = {
      ...formData,
      id: location?.id // Preserve the original location's ID
    };
    onSubmit(locationWithId);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      onKeyDown={handleKeyDown}
      PaperProps={{
        component: 'form',
        onSubmit: handleSubmit(handleFormSubmit),
        sx: { width: 600, maxWidth: '90vw' }
      }}
      maxWidth="md"
    >
      <DialogTitle>
        {isEditMode ? "Edit Location" : "Create New Location"}
      </DialogTitle>
      
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {isEditMode 
              ? "Update the location information below." 
              : "Enter the location information below to create a new location."
            }
          </Typography>
          
          <Grid container spacing={2}>
            {/* Location Name and Type */}
            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="name"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.name}>
                    <InputLabel>Location Name</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Location Name"
                      type="text"
                      disabled={isSubmitting}
                    />
                    {errors.name && (
                      <FormHelperText>{errors.name.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
            
            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.type} sx={{ maxWidth: '100%' }}>
                    <InputLabel>Type</InputLabel>
                    <Select
                      {...field}
                      label="Type"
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
                      {typeOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.type && (
                      <FormHelperText>{errors.type.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            {/* SubType Field - Only show for Inventory type */}
            {selectedType === "Inventory" && (
              <Grid item xs={12} sx={{ minWidth: 0 }}>
                <Controller
                  control={control}
                  name="subType"
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.subType} sx={{ maxWidth: '100%' }}>
                      <InputLabel>SubType</InputLabel>
                      <Select
                        {...field}
                        label="SubType"
                        disabled={isSubmitting}
                        value={field.value || ""}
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
                        <MenuItem value="">
                          <em>Select SubType</em>
                        </MenuItem>
                        {subTypeOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.subType && (
                        <FormHelperText>{errors.subType.message}</FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>
            )}

            {/* Address Fields */}
            <Grid item xs={12}>
              <Controller
                control={control}
                name="address.address1"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.address?.address1}>
                    <InputLabel>Address Line 1</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Address Line 1"
                      type="text"
                      disabled={isSubmitting}
                    />
                    {errors.address?.address1 && (
                      <FormHelperText>{errors.address.address1.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                control={control}
                name="address.address2"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.address?.address2}>
                    <InputLabel>Address Line 2 (Optional)</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Address Line 2 (Optional)"
                      type="text"
                      disabled={isSubmitting}
                    />
                    {errors.address?.address2 && (
                      <FormHelperText>{errors.address.address2.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={4} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="address.city"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.address?.city}>
                    <InputLabel>City</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="City"
                      type="text"
                      disabled={isSubmitting}
                    />
                    {errors.address?.city && (
                      <FormHelperText>{errors.address.city.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={4} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="address.state"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.address?.state}>
                    <InputLabel>State</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="State"
                      type="text"
                      disabled={isSubmitting}
                    />
                    {errors.address?.state && (
                      <FormHelperText>{errors.address.state.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={4} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="address.zipCode"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.address?.zipCode}>
                    <InputLabel>Zip Code</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Zip Code"
                      type="text"
                      disabled={isSubmitting}
                    />
                    {errors.address?.zipCode && (
                      <FormHelperText>{errors.address.zipCode.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            {/* Settings Section */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                Location Settings
              </Typography>
            </Grid>

            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="settings.availableOnAllJobs"
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value || false}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    }
                    label="Available on All Jobs"
                  />
                )}
              />
            </Grid>

            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="settings.canPullInventory"
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value || false}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    }
                    label="Can Pull Inventory"
                  />
                )}
              />
            </Grid>

            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="settings.canTransferItems"
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value || false}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    }
                    label="Can Transfer Items"
                  />
                )}
              />
            </Grid>

            <Grid item xs={6} sx={{ minWidth: 0 }}>
              <Controller
                control={control}
                name="settings.canReceiveDeliveries"
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value || false}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    }
                    label="Can Receive Deliveries"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                control={control}
                name="settings.poFilter"
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.settings?.poFilter} sx={{ maxWidth: '100%' }}>
                    <InputLabel>PO Filter</InputLabel>
                    <Select
                      {...field}
                      label="PO Filter"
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
                      {poFilterOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.settings?.poFilter && (
                      <FormHelperText>{errors.settings.poFilter.message}</FormHelperText>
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
            : (isEditMode ? 'Update Location' : 'Create Location')
          }
        </Button>
      </DialogActions>
    </Dialog>
  );
}