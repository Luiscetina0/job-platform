//Buyers: Use a relationship to the buyers collection.
//Sellers/Vendors: Use a relationship to the sellers collection.
//Users: For fields like createdBy.
//Projects/Jobs: Use a relationship to the projects collection for the "Job Name" and "Job #" fields.
//Requisitions: If you want to link an order to a requisition, use a relationship to the requisitions collection.
//Products: If you want to store line items, use an array of relationships to products.
//Organizations: If you want to scope orders to organizations.

import { CollectionConfig } from 'payload'



const Orders: CollectionConfig = {
  slug: 'orders',
  fields: [
    { name: 'poNumber', type: 'text', required: true }, // PO #
    { name: 'title', type: 'text' }, // Title
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true },
    { name: 'job', type: 'relationship', relationTo: 'projects' }, // Job #
    { name: 'jobName', type: 'text' }, // Job Name (or use project relationship)
    { name: 'vendor', type: 'relationship', relationTo: 'sellers' }, // Vendor
    { name: 'type', type: 'select', options: ['Standard', 'OtherType'] }, // Type
    { name: 'status', type: 'select', options: ['Draft', 'Submitted', 'Closed'] }, // Status
    { name: 'boQty', type: 'number' }, // BO Qty
    { name: 'createdOn', type: 'date' }, // Created On
    { name: 'createdBy', type: 'relationship', relationTo: 'users' },
    { name: 'needBy', type: 'date' }, // Need By
    { name: 'InvoicedSubtotal', type: 'number' }, // Invoiced Subtotal
    { name: 'requisitionTitle', type: 'text' }, // Requisition Title
    { name: 'requisition', type: 'relationship', relationTo: 'requisitions' }, // Requisition #
    { name: 'poTotal', type: 'number' }, // PO Total
  ],
}

export default Orders