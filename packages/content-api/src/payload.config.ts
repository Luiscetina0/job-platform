// storage-adapter-import-placeholder
import { postgresAdapter } from '@payloadcms/db-postgres'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import Buyers from './collections/Buyers'
import Media from './collections/Media'
import Personas from './collections/Personas'
import Products from './collections/Products'
import SellerProducts from './collections/SellerProducts'
import Sellers from './collections/Sellers'
import SellerProductPrices from './collections/SellerProductPrices'
import Users from './collections/users'
import Manufacturers from './collections/Manufacturers'
import Categories from './collections/Categories'
import Organizations from './collections/organizations/index'
import Tags from './collections/Tags'
import Requisitions from './collections/Requisitions'
import Orders from './collections/Orders'
import Locations from './collections/Locations'
import LocationsByOrg from './collections/LocationsByOrg'
import LocationsByJobs from './collections/LocationsByJobs'
import UsersByOrg from './collections/UsersByOrg'
import Jobs from './collections/jobs'
import JobItems from './collections/JobItems'
import Projects from './collections/Projects'
import Places from './collections/Places'
import OrganizationLocations from './collections/OrganizationLocations'
import Vendors from './collections/vendors'
import VendorsByOrg from './collections/VendorsByOrg'
import Teams from './collections/Teams'
import TaxCodes from './collections/TaxCodes'
import Terms from './collections/Terms'


const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  cors: '*',
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    Personas,
    Buyers,
    Sellers,
    SellerProducts,
    Products,
    Manufacturers,
    Categories,
    SellerProductPrices,
    Organizations,
    Tags,
    Requisitions,
    Orders,
    Locations,
    LocationsByOrg,
    LocationsByJobs,
    UsersByOrg,
    Jobs,
    JobItems,
    Projects,
    Places,
    OrganizationLocations,
    Vendors,
    VendorsByOrg,
    Teams,
    TaxCodes,
    Terms,
    
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  sharp,
  plugins: [
    payloadCloudPlugin(),
    // s3Storage({
    //   collections: {
    //     media: {
    //       prefix: 'media',
    //     },
    //   },
    //   bucket: process.env.S3_BUCKET || '',
    //   config: {
    //     forcePathStyle: true,
    //     credentials: {
    //       accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    //       secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    //     },
    //     endpoint: process.env.S3_ENDPOINT || '',
    //     region: process.env.S3_REGION || '',
    //   },
    // }),
  ],
})
