import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import * as bodyParser from 'body-parser'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.enableCors()
  app.use(bodyParser.json({ limit: '10mb' }))
  app.use(bodyParser.text({ limit: '10mb' }))
  app.use(bodyParser.raw({ limit: '10mb' }))
  await app.listen(4000)
}

bootstrap()