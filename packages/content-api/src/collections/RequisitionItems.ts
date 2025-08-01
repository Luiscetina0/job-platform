import type { CollectionConfig } from 'payload'

enum RequisitionItemStatus {
  PENDING = 'pending',
  RECEIVED = 'received',
  CANCELLED = 'cancelled',
}

const RequisitionItems: CollectionConfig = {
  slug: 'requisition-items',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'product', type: 'relationship', relationTo: 'products', required: true },
    { name: 'quantity', type: 'number', required: true },
    { name: 'unitOfMeasure', type: 'text', required: true },
    { name: 'unitPrice', type: 'number', required: true },
    { name: 'notes', type: 'textarea' },
    { name: 'status', type: 'select', options: Object.values(RequisitionItemStatus) },
    { name: 'receivedQuantity', type: 'number' },
    { name: 'receivedAt', type: 'date' },
  ],
}

export default RequisitionItems
