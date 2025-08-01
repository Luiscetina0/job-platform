import { CollectionConfig } from 'payload'




const TaxCodes: CollectionConfig = {
  slug: 'taxCodes',
  fields: [
    { name: 'Code', type: 'text', required: true }, // PO #
    { name: 'Percentage', type: 'text' }, 
    { name: 'Description', type: 'text' }, 

  ],
}

export default TaxCodes