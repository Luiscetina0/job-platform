import { CollectionConfig } from 'payload'
import { addressFields } from '../fields/address'

const Places: CollectionConfig = {
  slug: 'places',
  fields: [
    { name: 'organization', type: 'relationship', relationTo: 'organizations', required: true },
    ...addressFields,
    { name: 'phone', type: 'text' },
    { name: 'taxCode', type: 'text' },
  ],
}

export default Places
