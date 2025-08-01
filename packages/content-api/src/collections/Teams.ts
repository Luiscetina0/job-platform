import { CollectionConfig } from 'payload'

const Teams: CollectionConfig = {
  slug: 'users-by-job',
  labels: {
    singular: 'Team',
    plural: 'Teams',
  },
  admin: {
    useAsTitle: 'id',
    // hidden: true, // Can be visible for management
  },
  fields: [
    {
      name: 'jobId',
      type: 'relationship',
      relationTo: 'jobs',
      required: true,
    },
    {
      name: 'userId',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'jobRole',
      type: 'select',
      options: [
        { label: 'Project Manager', value: 'project_manager' },
        { label: 'Field Supervisor', value: 'field_supervisor' },
        { label: 'Field Worker', value: 'field_worker' },
        { label: 'Procurement Lead', value: 'procurement_lead' },
        { label: 'Quality Control', value: 'quality_control' },
        { label: 'Safety Officer', value: 'safety_officer' }
      ],
      required: true,
    },
    {
      name: 'permissions',
      type: 'group',
      fields: [
        { name: 'canApproveRequisitions', type: 'checkbox' },
        { name: 'canCreateRFQs', type: 'checkbox' },
        { name: 'canCreatePOs', type: 'checkbox' },
        { name: 'canManageFieldDeliveries', type: 'checkbox' },
        { name: 'canViewJobFinancials', type: 'checkbox' }
      ]
    },
    {
      name: 'assignedAt',
      type: 'date',
      defaultValue: () => new Date(),
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    }
  ],
}

export default Teams 