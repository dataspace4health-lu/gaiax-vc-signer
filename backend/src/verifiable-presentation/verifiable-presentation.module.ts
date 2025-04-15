import { Module } from '@nestjs/common'
import { VerifiablePresentationController } from './verifiable-presentation.controller'

@Module({
  controllers: [VerifiablePresentationController]
})
export class VerifiablePresentationModule {}