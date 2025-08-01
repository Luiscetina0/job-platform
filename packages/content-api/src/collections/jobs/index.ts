import type { CollectionConfig } from 'payload'
import { getJobLocations, postJobLocation, getJobTeam, postJobTeamMember } from './endpoints'

const Jobs: CollectionConfig = {
  slug: 'jobs',
  admin: {
    useAsTitle: 'jobName',
  },
  endpoints: [
    {
      path: '/:id/locations',
      method: 'get',
      handler: getJobLocations
    },
    {
      path: '/:id/locations',
      method: 'post',
      handler: postJobLocation
    },
    {
      path: '/:id/team',
      method: 'get',
      handler: getJobTeam
    },
    {
      path: '/:id/team',
      method: 'post',
      handler: postJobTeamMember
    }
  ],
  fields: [
    { 
      name: 'jobName', 
      type: 'text', 
      required: true,
      admin: {
        description: 'Job Name - Primary identifier for the job'
      }
    }, 
    { 
      name: 'jobNumber', 
      type: 'text',
      admin: {
        description: 'Job Number - Unique job identifier'
      }
    }, 
    {
      name: 'organization',
      type: 'relationship',
      relationTo: 'organizations',
      required: true,
      admin: {
        description: 'Organization this job belongs to'
      }
    },
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      admin: {
        description: 'Associated project'
      }
    },
    { 
      name: 'location', 
      type: 'relationship', 
      relationTo: 'locations',
      admin: {
        description: 'Primary job location'
      }
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Planning', value: 'planning' },
        { label: 'Active', value: 'active' },
        { label: 'On Hold', value: 'on_hold' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' }
      ],
      defaultValue: 'planning',
      required: true
    },
    {
      name: 'startDate',
      type: 'date',
      admin: {
        description: 'Job start date'
      }
    },
    {
      name: 'endDate',
      type: 'date',
      admin: {
        description: 'Job end date'
      }
    },
    {
      name: 'estimatedTotalCost',
      type: 'number',
      admin: {
        description: 'Total estimated cost for the job',
        readOnly: true
      }
    },
    {
      name: 'actualTotalCost',
      type: 'number',
      admin: {
        description: 'Total actual cost for the job',
        readOnly: true
      }
    },
    { 
      name: 'access', 
      type: 'text',
      admin: {
        description: 'Access notes or requirements'
      }
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Job description and details'
      }
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: {
        description: 'Job tags for categorization'
      }
    },
    {
      name: 'settings',
      type: 'group',
      label: 'Settings',
      fields: [
        {
          name: 'defaultTaxCode',
          type: 'relationship',
          relationTo: 'taxCodes',
          label: 'Default Tax Code',
        },
        {
          name: 'defaultTermsAndConditions',
          type: 'relationship',
          relationTo: 'terms',
          label: 'Default Terms and Conditions',
        },
        {
          name: 'materialSubstitutions',
          type: 'group',
          label: 'Material Substitutions',
          fields: [
            {
              name: 'subsOk',
              type: 'checkbox',
              label: 'Default to "Subs Ok" when ordering in office or field for this job',
              admin: {
                description:
                  'Note: Users can still change this value from the set default for each item requested',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'jobPermissions',
      type: 'group',
      label: 'Job Permissions',
      fields: [
        {
          name: 'restrictFieldUserJobAccess',
          type: 'checkbox',
          label: 'Restrict Field User Job Access',
          admin: {
            description: 'Requires field users to request access to this job.\nHas no effect on permissions for other jobs.',
          },
        },
        {
          name: 'restrictProcurementUserJobAccess',
          type: 'checkbox',
          label: 'Restrict Procurement User Job Access',
          admin: {
            description: 'Requires procurement users to request access to this job.\nHas no effect on permissions for other jobs.',
          },
        },
      ],
    },
      
    
  ],
}

export default Jobs