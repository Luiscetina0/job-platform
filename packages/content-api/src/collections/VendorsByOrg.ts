import { CollectionConfig } from 'payload'

const VendorsByOrg: CollectionConfig = {
  slug: 'vendors-by-org',
  admin: {
    useAsTitle: 'id',
    // hidden: true, // Commented out to make visible in admin UI
  },
  fields: [
    {
      name: 'orgId',
      type: 'relationship',
      relationTo: 'organizations',
      required: true,
    },
    {
      name: 'vendorId',
      type: 'relationship',
      relationTo: 'vendors',
      required: true,
    },
    {
      name: 'createdAt',
      type: 'date',
      admin: {
        readOnly: true,
      },
      defaultValue: () => new Date(),
    },
  ],
}

export default VendorsByOrg 