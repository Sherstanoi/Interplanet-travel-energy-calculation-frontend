import { resolve } from 'node:path'
import { generateApi } from 'swagger-typescript-api'

await generateApi({
  input: resolve(process.cwd(), './swagger.json'),
  output: resolve(process.cwd(), './src/api/generated'),
  name: 'Api.ts',
  httpClientType: 'axios',
  moduleNameIndex: 1,
})
