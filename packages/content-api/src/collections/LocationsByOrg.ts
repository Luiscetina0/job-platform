import type { CollectionConfig } from 'payload'

const LocationsByOrg: CollectionConfig = {
  slug: 'locations-by-org',
  admin: {
    useAsTitle: 'id',
    description: 'Junction table for Organizations and Locations many-to-many relationship'
  },
  fields: [
    {
      name: 'orgId',
      type: 'relationship',
      relationTo: 'organizations',
      required: true,
      admin: {
        description: 'The organization this location belongs to'
      }
    },
    {
      name: 'locationId',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
      admin: {
        description: 'The location associated with this organization'
      }
    },
    {
      name: 'createdAt',
      type: 'date',
      admin: {
        readOnly: true,
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'draft' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    }
  ],
  hooks: {
    beforeOperation: [
      async ({ operation, args }) => {
        if (operation === 'create' && args) {
          args.data = args.data || {}
          args.data.createdAt = new Date()
        }
      }
    ]
  },
}

export default LocationsByOrg 