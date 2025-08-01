import type { CollectionConfig } from 'payload'

const Personas: CollectionConfig = {
  slug: 'personas',
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'address',
      type: 'text',
    },
  ],
}

export default Personas
