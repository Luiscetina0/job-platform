import type { CollectionConfig, FieldHook, CollectionAfterReadHook } from 'payload'

// 🔒 Hook to prevent circular parent-child relationships
const preventCircularParent: FieldHook = async ({ value, req, operation, originalDoc }) => {
  console.log('preventCircularParent', value, operation, originalDoc)
  if (!value || typeof value !== 'string') return value

  // Get the current document ID (depends on if creating or updating)
  const currentDocId = operation === 'create' ? undefined : originalDoc?.id

  let currentParentId: string | undefined = value

  while (currentParentId) {
    if (currentParentId === currentDocId) {
      throw new Error('Circular parent relationship detected.')
    }

    try {
      const parentDoc: any = await req.payload.findByID({
        collection: 'categories',
        id: currentParentId,
      })

      if (!parentDoc?.parent) {
        currentParentId = undefined
      } else {
        currentParentId =
          typeof parentDoc.parent === 'string' ? parentDoc.parent : parentDoc.parent.id
      }
    } catch (error) {
      // If the parent cannot be found, break the loop
      currentParentId = undefined
    }
  }

  return value
}

const populateChildrenOnRead: CollectionAfterReadHook = async ({ doc, req }) => {
  if (!doc?.id) return doc

  const children = await req.payload.find({
    collection: 'categories',
    where: {
      parent: {
        equals: doc.id,
      },
    },
    depth: 0,
  })

  doc.children = children.docs.map((child) => child.id)
  return doc
}

const getDescendantCategoryIds = async (categoryId: string, req: any): Promise<string[]> => {
  const descendants: string[] = []

  const children = await req.payload.find({
    collection: 'categories',
    where: {
      parent: {
        equals: categoryId,
      },
    },
    depth: 0,
    limit: 100, // adjust as needed
  })

  for (const child of children.docs) {
    descendants.push(child.id)
    const childDescendants = await getDescendantCategoryIds(child.id, req)
    descendants.push(...childDescendants)
  }

  return descendants
}

const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'parent'],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      required: false,
      hooks: {
        beforeChange: [preventCircularParent],
      },
      filterOptions: async ({ data, req }) => {
        const currentId = data?.id
        if (!currentId) return true

        const excludedIds = [currentId]
        const descendants = await getDescendantCategoryIds(currentId, req)
        excludedIds.push(...descendants)

        return {
          id: {
            not_in: excludedIds,
          },
        }
      },
    },
    {
      name: 'children',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: {
        readOnly: true,
      },
    },
  ],
  hooks: {
    afterRead: [populateChildrenOnRead],
  },
}

export default Categories
