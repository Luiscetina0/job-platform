export enum LocationType {
  BILLING = 'Billing',
  BRANCH = 'Branch',
  JOBSITE = 'Jobsite',
  OTHER = 'Other',
  INVENTORY = 'Inventory',
  WITH_CALL = 'With Call',
}

export enum InventoryLocationType {
  WAREHOUSE = 'Warehouse',
  SHIPPING_CONTAINER = 'Shipping Container',
  ON_SITE = 'On-Site',
  TRUCK_VAN = 'Truck/Van',
  YARD = 'Yard',
}

export enum POFilterType {
  SHOW_ALL = 'Show all',
  GENERAL_STOCK = 'Only show general stock POs',
  JOB_STOCK = 'Only show job stock POs',
}

export enum RoleOptions {
  BACK_OFFICE = 'Back Office',
  FIELD = 'Field',
  FIELD_ORDERING = 'Field Ordering',
  PROCUREMENT = 'Procurement',
  WAREHOUSE = 'Warehouse',
  SERVICE = 'Service',
}