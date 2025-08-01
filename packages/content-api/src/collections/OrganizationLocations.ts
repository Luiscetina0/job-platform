import type { CollectionConfig } from 'payload'

const OrganizationLocations: CollectionConfig = {
  slug: 'organization-locations',
  fields: [
    {
      name: 'organization',
      type: 'relationship',
      relationTo: 'organizations',
      required: true,
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
    },
  ],
}

export default OrganizationLocations
