import { RoleOptions } from '../enums';

// Utility function to convert RoleOptions enum to select options
export function getRoleSelectOptions(): { value: string; label: string }[] {
  return Object.entries(RoleOptions).map(([key, value]) => ({
    value: key.toLowerCase(),
    label: value,
  }));
}