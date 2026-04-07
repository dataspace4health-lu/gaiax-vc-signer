import { Module } from '@nestjs/common'
import { DidModule } from './did/did.module'
import { ConfigModule } from '@nestjs/config'
import { VerifiableCredentialModule } from './verifiable-credential/verifiable-credential.module'
import { VerifiablePresentationModule } from './verifiable-presentation/verifiable-presentation.module'
import { HealthModule } from './health/health.module'
import { ComplianceModule } from './compliance/compliance.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DidModule,
    HealthModule,
    VerifiableCredentialModule,
    VerifiablePresentationModule,
    ComplianceModule
  ]
})
export class AppModule {}