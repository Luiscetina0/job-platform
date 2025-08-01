import type { CollectionConfig } from 'payload'
import { getLocations, postLocations, putLocations, getUsers, postUsers, putUsers, getVendors, postVendors } from './endpoints'

const Organizations: CollectionConfig = {
  slug: 'organizations',
  admin: {
    useAsTitle: 'name',
  },
  hooks: {
    afterOperation: [
      async ({ operation, req, result }) => {
        // Only run after create operations
        if (operation === 'create') {
          // Update all locations created with this organization
          if (result.locations && result.locations.length > 0) {
            for (const locationId of result.locations) {
              await req.payload.update({
                collection: 'locations',
                id: locationId,
                data: { 
                  organization: result.id // Set the organization reference
                }
              });
            }
          }
        }
      }
    ]
  },
  endpoints: [
    {
      path: '/:id/locations',
      method: 'get',
      handler: getLocations,
    },
    {
      path: '/:id/locations',
      method: 'post',
      handler: postLocations,
    },
    {
      path: '/:id/locations/:locationId',
      method: 'put',
      handler: putLocations,
    },
    {
      path: '/:id/users',
      method: 'get',
      handler: getUsers,
    },
    {
      path: '/:id/users',
      method: 'post',
      handler: postUsers,
    },
    {
      path: '/:id/users/:userId',
      method: 'put',
      handler: putUsers,
    },
    {
      path: '/:id/vendors',
      method: 'get',
      handler: getVendors,
    },
    {
      path: '/:id/vendors',
      method: 'post',
      handler: postVendors,
    }
  ],
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'website',
      type: 'text',
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'email',
      type: 'text',
    },
    {
      name: 'color',
      type: 'text',
      admin: {
        description:
          'This color will appear in Job Platform and on Purchase Order pdf headers. Set as a hex value.',
      },
    },
    {
      name: 'settings',
      type: 'group',
      fields: [
        {
          name: 'tableSettings',
          type: 'group',
          label: 'Table Settings',
          fields: [
            {
              name: 'displayMPNColumn',
              type: 'checkbox',
              label: 'Display MPN Column',
              admin: {
                description: 'Enable a column for Manufacturer Part Number in your Item Table',
              },
            },
          ],
        },
        {
          name: 'orderSettings',
          type: 'group',
          label: 'Order Settings',
          fields: [
            {
              name: 'allowClosingOrders',
              type: 'checkbox',
              label: 'Allow Closing Orders',
              admin: {
                description: "Enable a 'Close Order' button on Order pages",
              },
            },
            {
              name: 'allowEditingPONumber',
              type: 'checkbox',
              label: 'Allow editing of Purchase Order number',
            },
            {
              name: 'allowEditNeedByAfterSend',
              type: 'checkbox',
              label: 'Allow editing of Need By Date after PO send',
            },
            {
              name: 'useDefaultUnitPrice',
              type: 'checkbox',
              label: 'Use default unit price for purchase order items',
              admin: {
                description:
                  'Will apply unit price of $0 when adding new items to a purchase order',
              },
            },
          ],
        },
        {
          name: 'userSettings',
          type: 'group',
          label: 'User Settings',
          fields: [
            {
              name: 'allowOfficeWarehouseAccess',
              type: 'checkbox',
              label: 'Allow office users to access warehouse and field',
            },
          ],
        },
        {
          name: 'approvals',
          type: 'group',
          label: 'Approvals',
          fields: [
            {
              name: 'enableRequisitionApprovals',
              type: 'checkbox',
              label: 'Enable Requisition Approvals',
            },
          ],
        },
        {
          name: 'customColumn',
          type: 'group',
          label: 'Custom Column',
          admin: {
            description:
              'This is a field that you can define and it will be available internally for all items in every order your organization makes. You will also be able to export it.',
          },
          fields: [
            {
              name: 'columnName',
              type: 'text',
              label: 'Column Name',
              required: true,
            },
            {
              name: 'autocompleteOptions',
              type: 'text',
              label: 'Autocomplete Options',
              admin: {
                placeholder: 'Add options that will autocomplete this field.',
              },
            },
            {
              name: 'includeInVendorDocs',
              type: 'checkbox',
              label: 'Include Custom Column in RFQs and Orders sent to vendors?',
            },
          ],
        },
      ],
    },
  ],
}

export default Organizations
