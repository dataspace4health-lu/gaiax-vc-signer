import { Injectable } from '@nestjs/common'

import { CompactSign, importPKCS8, importJWK, KeyLike } from 'jose'
import { DateTime } from 'luxon'
import { ConfigService } from '@nestjs/config'
import VerifiableCredential from '../model/verifiable-credential'
import VerifiablePresentation from '../model/verifiable-presentation'
import EdcVerifiableCredentialContainer, { detectVcFormat, normalizeJsonLdToJson } from '../model/edc-verifiable-credential-container'
import { VcJwt } from '../model/vc-jwt'
import { VpJwt } from '../model/vp-jwt'

@Injectable()
export class SigningService {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Sign a VC and wrap it in an EDC VerifiableCredentialContainer.
   */
  async signToEdcContainer(
    document: VerifiableCredential,
    index: number,
    neverExpires: boolean,
    validUntil: DateTime | null,
    overrides?: {
      participantContextId?: string
      holderId?: string
      state?: number
    }
  ): Promise<EdcVerifiableCredentialContainer> {
    const rawVc: VcJwt = await this.signDocument(document, neverExpires, validUntil)
    const format = detectVcFormat(document['@context'])

    const issuerId = document.issuer || `did:web:${this.configService.get('DOMAIN', 'domain.com')}`
    const holderId =
      overrides?.holderId ||
      document.credentialSubject?.id ||
      document.credentialSubject?.['@id'] ||
      issuerId
    const participantContextId = overrides?.participantContextId || issuerId
    const state = overrides?.state ?? 500

    // Build the credential object (the decoded payload for the container)
    const credential: any = {}
    if (document.type || document['@type']) {
      credential.type = document.type || document['@type']
    }
    credential.issuer = document.issuer
    if (document.issuanceDate) {
      credential.issuanceDate = document.issuanceDate
    }
    if (document.validFrom) {
      credential.validFrom = document.validFrom
    }
    credential.credentialSubject = document.credentialSubject

    // Normalize JSON-LD fields to plain JSON (@id -> id, @type -> type, remove @context)
    const normalizedCredential = normalizeJsonLdToJson(credential)

    return {
      id: (index + 1).toString(),
      participantContextId,
      timestamp: Date.now(),
      issuerId,
      holderId,
      state,
      issuancePolicy: null,
      reissuancePolicy: null,
      verifiableCredentialContainer: {
        rawVc,
        format,
        credential: normalizedCredential
      }
    }
  }

  async signDocument(
    document: VerifiableCredential | VerifiablePresentation,
    neverExpires: boolean,
    validUntil: DateTime | null
  ): Promise<VcJwt | VpJwt> {
    const didWeb: string = `did:web:${this.configService.get('DOMAIN', 'domain.com')}`
    const privateKeyRaw: string = this.configService.get('PRIVATE_KEY')
    const algorithm: string = this.configService.get('PRIVATE_KEY_ALGORITHM', 'ES256')

    // Auto-detect key format: JWK (JSON) or PEM (PKCS#8)
    let privateKey: KeyLike
    if (privateKeyRaw.trim().startsWith('{')) {
      privateKey = (await importJWK(JSON.parse(privateKeyRaw), algorithm)) as KeyLike
    } else {
      privateKey = await importPKCS8(privateKeyRaw, algorithm)
    }

    document.issuer = didWeb
    document.validFrom = DateTime.now().toISO()

    if (neverExpires) {
      delete document.validUntil
    } else if (validUntil) {
      document.validUntil = validUntil.toISO()
    } else {
      document.validUntil = DateTime.now()
        .plus({ days: this.configService.get<number>('EXPIRATION_DAYS', 90) })
        .toISO()
    }

    return await new CompactSign(new TextEncoder().encode(JSON.stringify(document)))
      .setProtectedHeader({
        alg: `${this.configService.get('PRIVATE_KEY_ALGORITHM', 'ES256')}`,
        typ: 'credentialSubject' in document ? 'vc+jwt' : 'vp+jwt',
        cty: 'credentialSubject' in document ? 'vc' : 'vp',
        iss: didWeb,
        kid: `${didWeb}#${this.configService.get('JWKS_KEY_NAME', 'X509-JWK2020')}`
      })
      .sign(privateKey)
  }
}
