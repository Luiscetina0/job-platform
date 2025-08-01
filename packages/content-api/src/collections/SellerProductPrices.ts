const SellerProductPrices: CollectionConfig = {
  slug: 'seller-product-prices',
  fields: [
    {
      name: 'price',
      type: 'number',
    },
    {
      name: 'sellerProduct',
      type: 'relationship',
      relationTo: 'seller-products',
      required: true,
    },
    {
      name: 'buyer',
      type: 'relationship',
      relationTo: 'buyers',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      options: ['RFQ', 'OA', 'Invoice', 'Price Agreement'],
      required: true,
    },
    {
      name: 'source',
      type: 'select',
      options: ['EDI', 'OCR', 'Price Sheet'],
      required: true,
    },
  ],
}

export default SellerProductPrices
