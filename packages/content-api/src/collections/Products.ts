import type { CollectionConfig } from 'payload'

const Products: CollectionConfig = {
  slug: 'products',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'text',
      required: true,
    },
    {
      name: 'extendedDescription',
      type: 'richText',
    },
    {
      name: 'brand',
      type: 'text',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'manufacturer',
      type: 'relationship',
      relationTo: 'manufacturers',
    },
    {
      name: 'manufacturerPartNumber',
      type: 'text',
    },
    {
      name: 'upc',
      type: 'text',
    },
    {
      name: 'unitsOfMeasure',
      type: 'text',
    },
  ],
}

export default Products
