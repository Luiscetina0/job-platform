import type { Field } from 'payload'

export const addressFields: Field[] = [
  // {
  //   name: 'name',
  //   type: 'text',
  //   required: true,
  //   label: 'Name',
  //   admin: {
  //     description: 'Some description that helps to easily identify this address',
  //   },
  // },
  {
    name: 'address1',
    type: 'text',
    required: true,
    label: 'Address Line 1',
  },
  {
    name: 'address2',
    type: 'text',
    label: 'Address Line 2',
  },
  {
    name: 'city',
    type: 'text',
    required: true,
  },
  {
    name: 'state',
    type: 'text',
    required: true,
  },
  {
    name: 'zipCode',
    type: 'text',
    required: true,
  },
  {
    name: 'country',
    type: 'text',
    required: true,
    defaultValue: 'United States',
  },
  {
    name: 'latitude',
    type: 'number',
    admin: {
      description: 'Optional: Latitude coordinate for mapping',
    },
  },
  {
    name: 'longitude',
    type: 'number',
    admin: {
      description: 'Optional: Longitude coordinate for mapping',
    },
  },
]
