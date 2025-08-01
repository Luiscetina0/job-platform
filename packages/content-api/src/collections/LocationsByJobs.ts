import type { CollectionConfig } from 'payload'

const LocationsByJobs: CollectionConfig = {
  slug: 'locations-by-jobs',
  admin: {
    useAsTitle: 'id',
    description: 'Junction table for Jobs and Locations many-to-many relationship'
  },
  fields: [
    {
      name: 'jobId',
      type: 'relationship',
      relationTo: 'jobs',
      required: true,
      admin: {
        description: 'The job this location is associated with'
      }
    },
    {
      name: 'locationId',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
      admin: {
        description: 'The location associated with this job'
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

export default LocationsByJobs 