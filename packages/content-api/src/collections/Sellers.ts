import type { CollectionConfig } from 'payload'

const Sellers: CollectionConfig = {
  slug: 'sellers',
  fields: [
    {
      name: 'persona',
      type: 'relationship',
      relationTo: 'personas',
      required: true,
    },
    // Add seller-specific fields here
  ],
}

export default Sellers
