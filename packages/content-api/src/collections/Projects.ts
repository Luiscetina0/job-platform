import type { CollectionConfig } from 'payload'

const Projects: CollectionConfig = {
  slug: 'projects',
  fields: [
    { name: 'name', type: 'text' },
    { name: 'description', type: 'text' },
  ],
}

export default Projects
