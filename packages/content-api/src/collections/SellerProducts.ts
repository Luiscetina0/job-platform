import type { CollectionConfig } from 'payload'

const SellerProducts: CollectionConfig = {
  slug: 'seller-products',
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
    },
    {
      name: 'seller',
      type: 'relationship',
      relationTo: 'sellers',
      required: true,
    },
    {
      name: 'unitsOfMeasure',
      type: 'text',
    },
    {
      name: 'mpn',
      type: 'text',
    },
    {
      name: 'upc',
      type: 'text',
    },
  ],
}

export default SellerProducts
