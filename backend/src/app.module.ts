import { Module } from '@nestjs/common'
import { DidModule } from './did/did.module'
import { ConfigModule } from '@nestjs/config'
import { VerifiableCredentialModule } from './verifiable-credential/verifiable-credential.module'
import { VerifiablePresentationModule } from './verifiable-presentation/verifiable-presentation.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DidModule,
    VerifiableCredentialModule,
    VerifiablePresentationModule
  ]
})
export class AppModule {}