"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import OutlinedInput from "@mui/material/OutlinedInput";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import useSWR from "swr";
import { fetcher } from "@/utils/axios";
import { PayloadResponse } from "@/types/common";
import { FilterButton, FilterPopover, useFilterContext } from "@/components/core/filter-button";
import { DataTable } from "@/components/core/data-table";
import type { ColumnDef } from "@/components/core/data-table";

// Dynamic filter content based on filter type
function DynamicFilterContent({ filterConfig, onApply }: { 
  filterConfig: FilterOption;
  onApply: (value: unknown) => void;
}): React.JSX.Element {
  const { anchorEl, onClose, open, value = "" } = useFilterContext();
  const [inputValue, setInputValue] = React.useState<string | boolean | undefined>(value as string | boolean | undefined);
  
  React.useEffect(() => {
    setInputValue(value as string | boolean | undefined);
  }, [value]);
  
  const handleApply = () => {
    onApply(inputValue);
    onClose();
  };
  
  return (
    <FilterPopover
      anchorEl={anchorEl}
      onClose={onClose}
      open={open}
      title={filterConfig.label}
    >
      {filterConfig.type === 'select' && filterConfig.options ? (
        <FormControl fullWidth size="small">
          <Select
            value={inputValue || ""}
            onChange={(e) => setInputValue(e.target.value)}
            displayEmpty
          >
            <MenuItem value="">
              <em>All</em>
            </MenuItem>
            {filterConfig.options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ) : filterConfig.type === 'text' ? (
        <OutlinedInput
          fullWidth
          placeholder={`Filter by ${filterConfig.label.toLowerCase()}`}
          value={inputValue || ""}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleApply();
            }
          }}
        />
      ) : filterConfig.type === 'boolean' ? (
        <FormControl fullWidth size="small">
          <Select
            value={inputValue === undefined ? "" : String(inputValue)}
            onChange={(e) => {
              const val = e.target.value;
              setInputValue(val === "" ? undefined : val === "true");
            }}
            displayEmpty
          >
            <MenuItem value="">
              <em>Any</em>
            </MenuItem>
            <MenuItem value="true">Yes</MenuItem>
            <MenuItem value="false">No</MenuItem>
          </Select>
        </FormControl>
      ) : null}
      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
        <Button
          size="small"
          variant="outlined"
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          size="small"
          variant="contained"
          onClick={handleApply}
        >
          Apply
        </Button>
      </Stack>
    </FilterPopover>
  );
}

export interface SortOption {
  label: string;
  value: string;
}

export interface FilterOption {
  field: string;  // The field name for the API query
  label: string;  // Display label for the filter
  type: 'text' | 'select' | 'boolean';  // Filter input type
  operator?: 'equals' | 'contains' | 'in' | 'gt' | 'gte' | 'lt' | 'lte';  // PayloadCMS operator
  options?: { value: string; label: string }[];  // For select type
}

export interface ServerDataTableProps<T> {
  endpoint: string;
  columns: ColumnDef<T>[];
  pageSize?: number;
  emptyMessage?: string;
  controlledPage?: number;
  onPageChange?: (page: number) => void;
  onSortByChange?: (sort: string) => void;
  sortOptions?: SortOption[];
  whereClause?: Record<string, unknown>;
  filterOptions?: FilterOption[];  // Dynamic filter configuration
}

export function ServerDataTable<T>({
  endpoint,
  columns,
  pageSize = 10,
  emptyMessage = "No data found",
  controlledPage,
  onPageChange,
  sortOptions = [],
  whereClause = {},
  filterOptions = []
}: ServerDataTableProps<T>): React.JSX.Element {
  // Use controlled props if provided, otherwise use internal state
  const [internalPage, setInternalPage] = React.useState(1);
  const page = controlledPage ?? internalPage
  const setPage = onPageChange ?? setInternalPage;
  const [sort, setSort] = React.useState<string>("");
  const [activeFilters, setActiveFilters] = React.useState<Record<string, string | boolean | undefined>>({});

  
  // Build API URL with server-side filtering and pagination
  const apiUrl = React.useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('limit', pageSize.toString());
    
    // Add sort parameter
    if (sort) {
      params.set('sort', sort);
    }

    // Build where clause combining prop and dynamic filters
    const combinedWhereClause = { ...whereClause };
    
    // Add dynamic filters to where clause
    for (const [field, value] of Object.entries(activeFilters)) {
      if (value !== undefined && value !== null && value !== "") {
        const filterConfig = filterOptions.find(f => f.field === field);
        const operator = filterConfig?.operator || 'equals';
        
        if (filterConfig?.type === 'text' && operator === 'contains') {
          combinedWhereClause[field] = {
            contains: value
          };
        } else if (filterConfig?.type === 'boolean') {
          combinedWhereClause[field] = {
            equals: value
          };
        } else {
          combinedWhereClause[field] = {
            [operator]: value
          };
        }
      }
    }
    
    if (Object.keys(combinedWhereClause).length > 0) {
      params.set('where', JSON.stringify(combinedWhereClause));
    }

    return `${endpoint}?${params.toString()}`;
  }, [endpoint, page, pageSize, sort, whereClause, activeFilters, filterOptions]);

  const { data, error, isLoading } = useSWR<PayloadResponse<T>>(
    apiUrl,
    fetcher,
    {
      revalidateIfStale: false,
    }
  );

  // Use server response directly (server handles filtering, sorting, pagination)
  const displayData = data?.data || [];
  const totalPages = data?.totalPages || 1;
  const totalDocs = data?.totalDocs || 0;


  // No need for automatic revalidation - SWR handles caching

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error" sx={{ textAlign: "center" }}>
          Error loading data
        </Typography>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="text.secondary" sx={{ textAlign: "center" }}>
          Loading...
        </Typography>
      </Box>
    );
  }

  // totalPages and totalDocs come from server response (already defined above)

  return (
    <Stack spacing={2}>
      {/* Table Container with Integrated Header */}
      <Box sx={{ 
        width: "100%", 
        overflowX: "auto",
        border: "1px solid",
        borderColor: "grey.300",
        borderRadius: 2,
        bgcolor: "background.paper"
      }}>
        {/* Filter Header */}
        <Box sx={{ 
          borderBottom: "1px solid", 
          borderBottomColor: "grey.200",
          px: 2,
          py: 1
        }}>
          <Stack spacing={2}>

            {/* Filter Controls Row */}
            <Stack direction="row" spacing={2} sx={{ alignItems: "center", justifyContent: "space-between" }}>
              {/* Dynamic Filter Buttons */}
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                {filterOptions.map((filterConfig) => {
                  const currentValue = activeFilters[filterConfig.field];
                  const displayValue = currentValue !== undefined && currentValue !== null && currentValue !== "" 
                    ? (filterConfig.type === 'select' && filterConfig.options 
                        ? filterConfig.options.find(opt => opt.value === currentValue)?.label || String(currentValue)
                        : filterConfig.type === 'boolean'
                        ? currentValue ? 'Yes' : 'No'
                        : String(currentValue))
                    : "";
                  
                  return (
                    <FilterButton
                      key={filterConfig.field}
                      label={filterConfig.label}
                      displayValue={displayValue}
                      value={currentValue}
                      onFilterApply={(value: unknown) => {
                        setActiveFilters(prev => ({
                          ...prev,
                          [filterConfig.field]: value as string | boolean | undefined
                        }));
                        setPage(1);
                      }}
                      onFilterDelete={() => {
                        setActiveFilters(prev => {
                          const newFilters = { ...prev };
                          delete newFilters[filterConfig.field];
                          return newFilters;
                        });
                        setPage(1);
                      }}
                      popover={<DynamicFilterContent filterConfig={filterConfig} onApply={(value: unknown) => {
                        setActiveFilters(prev => ({
                          ...prev,
                          [filterConfig.field]: value as string | boolean | undefined
                        }));
                        setPage(1);
                      }} />}
                    />
                  );
                })}
              </Stack>

              {/* Filter and Sort Dropdowns */}
              <Stack direction="row" spacing={2} alignItems="center">

                {/* Sort Dropdown with Label */}
                {sortOptions.length > 0 && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      Sort by
                    </Typography>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <Select
                        value={sort}
                        onChange={(e) => {
                          setSort(e.target.value);
                          setPage(1);
                        }}
                        displayEmpty
                        sx={{
                          "& .MuiSelect-select": {
                            py: 1,
                            fontSize: "0.875rem",
                          }
                        }}
                      >
                        <MenuItem value="">
                          <em>None</em>
                        </MenuItem>
                        {sortOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Stack>
                )}
              </Stack>
            </Stack>
          </Stack>
        </Box>

        {/* Data Table */}
        <Box sx={{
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
          <DataTable<T>
            columns={columns.map(col => ({
              ...col,
              formatter: col.formatter || ((row: T) => (
                <Typography variant="body2">
                  {String(row[col.name as keyof T] || '')}
                </Typography>
              ))
            }))}
            rows={displayData}
          />
        </Box>

        {/* Empty State */}
        {displayData.length === 0 && (
          <Box sx={{ p: 3 }}>
            <Typography color="text.secondary" sx={{ textAlign: "center" }}>
              {emptyMessage}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Showing {displayData.length} of {totalDocs} items
          </Typography>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, newPage) => setPage(newPage)}
            color="primary"
            showFirstButton
            showLastButton
          />
        </Box>
      )}
    </Stack>
  );
}