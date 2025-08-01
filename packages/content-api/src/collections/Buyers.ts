import type { CollectionConfig } from 'payload'

const Buyers: CollectionConfig = {
  slug: 'buyers',
  fields: [
    {
      name: 'persona',
      type: 'relationship',
      relationTo: 'personas',
      required: true,
    },
    // Add buyer-specific fields here
  ],
}

export default Buyers
