import { Controller, Get, Res, HttpException, HttpStatus, Logger } from '@nestjs/common'
import { createDidDocument } from '@gaia-x/did-web-generator'
import { ConfigService } from '@nestjs/config'
import { DID } from '@gaia-x/did-web-generator/dist/did'
import { Response } from 'express'
import { importSPKI, importJWK, exportJWK } from 'jose'

@Controller('.well-known/')
export class DidController {
  private readonly logger = new Logger(DidController.name)

  constructor(private readonly configService: ConfigService) {}

  @Get('did.json')
  async getDid(): Promise<DID> {
    const certificate = this.configService.get('CERTIFICATE')

    // If a certificate is available, use the standard Gaia-X DID generation
    if (certificate) {
      return await createDidDocument(
        `https://${this.configService.get('DOMAIN')}`,
        'x509Certificate.pem',
        certificate
      )
    }

    // Key-only mode: build a minimal DID document from the public key
    const publicKeyRaw = this.configService.get('PUBLIC_KEY')
    if (!publicKeyRaw) {
      throw new HttpException(
        'No CERTIFICATE or PUBLIC_KEY configured — cannot generate DID document',
        HttpStatus.SERVICE_UNAVAILABLE
      )
    }

    const algorithm = this.configService.get('PRIVATE_KEY_ALGORITHM', 'ES256')
    const domain = this.configService.get('DOMAIN', 'domain.com')
    const didWeb = this.configService.get('DID_WEB') || `did:web:${domain}`
    const keyName = this.configService.get('JWKS_KEY_NAME', 'JWK2020')

    try {
      // Auto-detect key format: JWK (JSON) or PEM (SPKI)
      let jwk: any
      if (publicKeyRaw.trim().startsWith('{')) {
        jwk = JSON.parse(publicKeyRaw)
      } else {
        const publicKey = await importSPKI(publicKeyRaw, algorithm)
        jwk = await exportJWK(publicKey)
      }
      jwk.alg = algorithm
      // x5u is intentionally omitted — no certificate available
      // jwk.x5u = `https://${domain}/.well-known/x509Certificate.pem`

      return {
        '@context': [
          'https://www.w3.org/ns/did/v1',
          'https://w3id.org/security/suites/jws-2020/v1'
        ],
        id: didWeb,
        verificationMethod: [
          {
            '@context': 'https://w3c-ccg.github.io/lds-jws2020/contexts/v1/',
            id: `${didWeb}#${keyName}`,
            type: 'JsonWebKey2020',
            controller: didWeb,
            publicKeyJwk: jwk
          }
        ],
        assertionMethod: [`${didWeb}#${keyName}`]
      } as unknown as DID
    } catch (error) {
      this.logger.error('Failed to build DID document from public key', error)
      throw new HttpException(
        'Failed to build DID document from PUBLIC_KEY',
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Get('x509Certificate.pem')
  async getCertificate(@Res() response: Response): Promise<void> {
    const certificate = this.configService.get('CERTIFICATE')
    if (!certificate) {
      response.status(404).json({ message: 'No certificate configured (key-only mode)' })
      return
    }
    response.header('Content-Type', 'text/plain').send(certificate)
  }
}
