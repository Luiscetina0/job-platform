import { CollectionConfig } from 'payload'



const Terms: CollectionConfig = {
  slug: 'terms',
  fields: [
    { name: 'termsTitle', type: 'text', required: true }, 
    { name: 'termsDescription', type: 'text', required: true }, 
    { 
      name: 'createdBy', 
      type: 'relationship', 
      relationTo: 'users', 
      required: true,
      admin: {
        readOnly: true,
        hidden: true,
        description: 'Automatically set to the current user creating the terms'
      },
      hooks: {
        beforeChange: [
          ({ req, value }) => {
            // If no value is set, use the current user
            if (!value && req.user) {
              return req.user.id
            }
            return value
          }
        ]
      }
    },

  ],
}

export default Terms