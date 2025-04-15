import { Body, Controller, Post } from '@nestjs/common'
import VerifiableCredential from '../model/verifiable-credential'
import { decodeJwt } from 'jose'
import VerifiablePresentation from '../model/verifiable-presentation'
import EnvelopedVerifiableCredential from '../model/enveloped-verifiable-credential'

@Controller('verifiable-presentation')
export class VerifiablePresentationController {
  constructor() {}

  @Post('decode')
  async decodeVerifiablePresentation(@Body() jwtVerifiablePresentation: string): Promise<VerifiableCredential[]> {
    const verifiablePresentation: VerifiablePresentation = decodeJwt(jwtVerifiablePresentation)
    const envelopedVerifiableCredentials: EnvelopedVerifiableCredential[] = verifiablePresentation.verifiableCredential
    return envelopedVerifiableCredentials
      .map((envelopedVC) => envelopedVC.id.split(',')[1])
      .map((vcJwt) => decodeJwt(vcJwt))
  }
}
