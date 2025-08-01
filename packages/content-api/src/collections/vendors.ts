import { CollectionConfig } from 'payload'
import { addressFields } from '../fields/address'



const Vendors: CollectionConfig = {
  slug: 'vendors',
  fields: [
    { name: 'vendorName', type: 'text', required: true }, 
    { name: 'vendorCode', type: 'text' }, 
  {
    name: 'address',
    type: 'group',
    fields: [
      ...addressFields,
    ],
  },
  ],
}

export default Vendors