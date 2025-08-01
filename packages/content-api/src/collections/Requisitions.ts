import type { CollectionConfig } from 'payload'

enum RequisitionStatus {
  ACKNOWLEDGED = 'acknowledged',
  CLOSED = 'closed',
  DRAFT = 'draft',
  IN_REVIEW = 'in_review',
  OPEN = 'open',
  PARTIALLY_FULFILLED = 'partially_fulfilled',
  SCHEDULED = 'scheduled',
}

enum NeedByType {
  ASAP = 'asap',
  FIXED_DATE = 'fixed_date',
  RANGE_OF_DATES = 'range_of_dates',
  HOLD_FOR_RELEASE = 'hold_for_release',
}

const Requisitions: CollectionConfig = {
  slug: 'requisitions',
  fields: [
    { name: 'organization', type: 'relationship', relationTo: 'organizations', required: true },
    { name: 'title', type: 'text' },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true },
    { name: 'status', type: 'select', options: Object.values(RequisitionStatus) },
    { name: 'project', type: 'relationship', relationTo: 'projects' }, // Formerly called "job"
    { name: 'createdBy', type: 'relationship', relationTo: 'users' },
    { name: 'updatedBy', type: 'relationship', relationTo: 'users' },
    { name: 'sentAt', type: 'date' },
    { name: 'needByType', type: 'select', options: Object.values(NeedByType) },
    {
      name: 'needByDate', // Only used if needByType is FIXED_DATE
      type: 'date',
      admin: {
        condition: (data) => data?.needByType === NeedByType.FIXED_DATE,
      },
    },
    {
      name: 'needByDateStart', // Only used if needByType is RANGE_OF_DATES
      type: 'date',
      admin: {
        condition: (data) => data?.needByType === NeedByType.RANGE_OF_DATES,
      },
    },
    {
      name: 'needByDateEnd', // Only used if needByType is RANGE_OF_DATES
      type: 'date',
      admin: {
        condition: (data) => data?.needByType === NeedByType.RANGE_OF_DATES,
      },
    },
    { name: 'deliveryAddress', type: 'relationship', relationTo: 'places' },

    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        { name: 'quantity', type: 'number', required: true },
        { name: 'unitOfMeasure', type: 'text', required: true },
        { name: 'unitPrice', type: 'number', required: true },
      ],
    },
  ],
}

export default Requisitions
