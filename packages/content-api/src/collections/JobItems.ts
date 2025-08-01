import type { CollectionConfig } from 'payload'

const JobItems: CollectionConfig = {
  slug: 'job-items',
  admin: {
    useAsTitle: 'id',
    description: 'Bill of Materials (BOM) items for jobs'
  },
  fields: [
    {
      name: 'job',
      type: 'relationship',
      relationTo: 'jobs',
      required: true,
      admin: {
        description: 'The job this BOM item belongs to'
      }
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
      admin: {
        description: 'The product/catalog item'
      }
    },
    {
      name: 'itemDescription',
      type: 'text',
      required: true,
      admin: {
        description: 'BOM Item Description'
      }
    },
    {
      name: 'estimatedQuantity',
      type: 'number',
      required: true,
      admin: {
        description: 'Est. Qty - Estimated quantity needed'
      }
    },
    {
      name: 'usedQuantity',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Used Qty - Actual quantity used'
      }
    },
    {
      name: 'remainingQuantity',
      type: 'number',
      admin: {
        description: 'Remain Qty - Calculated as Est. Qty - Used Qty',
        readOnly: true
      },
      hooks: {
        beforeChange: [
          ({ siblingData }) => {
            const estimated = siblingData?.estimatedQuantity || 0
            const used = siblingData?.usedQuantity || 0
            return estimated - used
          }
        ]
      }
    },
    {
      name: 'unitOfMeasure',
      type: 'text',
      required: true,
      admin: {
        description: 'UOM - Unit of Measure (EA, FT, etc.)'
      }
    },
    {
      name: 'estimatedUnitCost',
      type: 'number',
      admin: {
        description: 'Est. Unit Cost - Estimated cost per unit'
      }
    },
    {
      name: 'averageUnitCost',
      type: 'number',
      admin: {
        description: 'Avg. Unit Cost - Average historical cost'
      }
    },
    {
      name: 'estimatedTotalCost',
      type: 'number',
      admin: {
        description: 'Est. Total Cost - Calculated as Est. Qty × Est. Unit Cost',
        readOnly: true
      },
      hooks: {
        beforeChange: [
          ({ siblingData }) => {
            const qty = siblingData?.estimatedQuantity || 0
            const unitCost = siblingData?.estimatedUnitCost || 0
            return qty * unitCost
          }
        ]
      }
    },
    {
      name: 'actualTotalCost',
      type: 'number',
      admin: {
        description: 'Act. Total Cost - Actual total cost incurred'
      }
    },
    {
      name: 'upc',
      type: 'text',
      admin: {
        description: 'UPC - Universal Product Code'
      }
    },
    {
      name: 'isLinkedToCatalog',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Whether this item is linked to the product catalog'
      }
    },

    {
      name: 'notes',
      type: 'textarea',
      admin: {
        description: 'Additional notes about this BOM item'
      }
    }
  ],
  hooks: {
    beforeOperation: [
      async ({ operation, args }) => {
        if (operation === 'create' && args) {
          args.data = args.data || {}
          // Auto-populate from product if linked
          if (args.data.product && !args.data.itemDescription) {
            const product = await args.req.payload.findByID({
              collection: 'products',
              id: args.data.product
            })
            if (product) {
              args.data.itemDescription = product.name
              args.data.unitOfMeasure = product.unitsOfMeasure
              args.data.upc = product.upc
            }
          }
        }
      }
    ]
  }
}

export default JobItems 