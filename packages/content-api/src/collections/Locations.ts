import { CollectionConfig } from 'payload'
import { addressFields } from '@/fields/address'
import { LocationType, InventoryLocationType, POFilterType } from '@/enums'


const Locations: CollectionConfig = {
  slug: 'locations',
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'type',
      type: 'select',
      options: Object.values(LocationType),
      required: true,
    },
    {
      name: 'subType',
      type: 'select',
      options: Object.values(InventoryLocationType),
      required: true,
      admin: {
        // Only show this field if the location type is inventory
        condition: (data, siblingData) => siblingData?.type === LocationType.INVENTORY,
      },
    },
    {
      name: 'settings',
      type: 'group',
      fields: [
        {
          name: 'availableOnAllJobs',
          type: 'checkbox',
          label: 'Available on All Jobs',
          defaultValue: false,
        },
        {
          name: 'canPullInventory',
          type: 'checkbox',
          label: 'Field can pull inventory from this location without the help of a warehouse user',
          defaultValue: false,
        },
        {
          name: 'canTransferItems',
          type: 'checkbox',
          label: 'Field is able to transfer items into this location',
          defaultValue: false,
        },
        {
          name: 'canReceiveDeliveries',
          type: 'checkbox',
          label: 'Field is able to receive deliveries into this location',
          defaultValue: false,
        },
        {
          name: 'canTransferBetweenWarehouses',
          type: 'checkbox',
          label: 'Field is able to transfer between warehouse locations without issuing a request',
          defaultValue: false,
        },
        {
          name: 'poFilter',
          type: 'radio',
          options: Object.values(POFilterType),
          defaultValue: POFilterType.SHOW_ALL,
          required: true,
        },
      ],
      admin: {
        condition: (data, siblingData) => siblingData?.type === LocationType.INVENTORY,
      },
    },
    {
      name: 'address',
      type: 'group',
      fields: [
        ...addressFields,
      ],
    },
  ],
}

export default Locations