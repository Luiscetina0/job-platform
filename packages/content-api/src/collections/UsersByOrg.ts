import type { CollectionConfig } from 'payload'

const UsersByOrg: CollectionConfig = {
  slug: 'users-by-org',
  admin: {
    useAsTitle: 'id',
    description: 'Junction table for Users and Organizations many-to-many relationship'
  },
  fields: [
    {
      name: 'organization',
      type: 'relationship',
      relationTo: 'organizations',
      required: true,
      admin: {
        description: 'The organization this user belongs to'
      }
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        description: 'The user associated with this organization'
      }
    },
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Back Office', value: 'back_office' },
        { label: 'Field', value: 'field' },
        { label: 'Field Ordering', value: 'field_ordering' },
        { label: 'Procurement', value: 'procurement' },
        { label: 'Warehouse', value: 'warehouse' },
        { label: 'Service', value: 'service' },
      ],
      required: true,
      admin: {
        description: 'User role',
      },
    },
    {
      name: 'isAdmin',
      type: 'checkbox',
      label: 'Is Admin',
      defaultValue: false,
      admin: {
        description: 'Check if the user is an admin',
      },
    },
  ],
  hooks: {
    afterRead: [
      (args) => {
        // Only apply ID-only logic for REST API requests (originalUrl is defined)
        if ((args.req as any).originalUrl) {
          if (!(args.req as any).depth || Number((args.req as any).depth) === 0) {
            if (args.doc.organization && typeof args.doc.organization === 'object' && args.doc.organization.id) {
              args.doc.organization = args.doc.organization.id;
            }
            if (args.doc.user && typeof args.doc.user === 'object' && args.doc.user.id) {
              args.doc.user = args.doc.user.id;
            }
          }
        }
        return args.doc;
      }
    ],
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

export default UsersByOrg 