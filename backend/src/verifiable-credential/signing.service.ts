import { Injectable, Logger, OnModuleInit } from '@nestjs/common'

import { CompactSign, importPKCS8, importJWK, KeyLike } from 'jose'
import { DateTime } from 'luxon'
import { ConfigService } from '@nestjs/config'
import VerifiableCredential from '../model/verifiable-credential'
import VerifiablePresentation from '../model/verifiable-presentation'
import EdcVerifiableCredentialContainer, { detectVcFormat, normalizeJsonLdToJson } from '../model/edc-verifiable-credential-container'
import { VcJwt } from '../model/vc-jwt'
import { VpJwt } from '../model/vp-jwt'

@Injectable()
export class SigningService implements OnModuleInit {
  private readonly logger = new Logger(SigningService.name)
  private resolvedKid: string | null = null

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const didWeb = this.configService.get('DID_WEB')
    if (!didWeb) return

    try {
      const kid = await this.resolveKidFromDid(didWeb)
      if (kid) {
        this.resolvedKid = kid
        this.logger.log(`Resolved kid from DID document: ${kid}`)
      }
    } catch (error) {
      this.logger.warn(`Failed to resolve kid from DID document, falling back to JWKS_KEY_NAME: ${error.message}`)
    }
  }

  /**
   * Resolve the DID document for a did:web identifier and return the first verificationMethod id.
   */
  private async resolveKidFromDid(didWeb: string): Promise<string | null> {
    // Convert did:web to URL: did:web:example.com:path:to -> https://example.com/path/to/did.json
    const parts = didWeb.replace('did:web:', '').split(':')
    const domain = decodeURIComponent(parts[0])
    const path = parts.slice(1).map(decodeURIComponent).join('/')
    const url = path
      ? `https://${domain}/${path}/did.json`
      : `https://${domain}/.well-known/did.json`

    this.logger.log(`Fetching DID document from ${url}`)
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} fetching ${url}`)
    }

    const didDocument = await response.json()
    const verificationMethods = didDocument.verificationMethod
    if (!Array.isArray(verificationMethods) || verificationMethods.length === 0) {
      throw new Error('No verificationMethod found in DID document')
    }

    return verificationMethods[0].id
  }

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

    const issuerId = document.issuer || this.configService.get('DID_WEB') || `did:web:${this.configService.get('DOMAIN', 'domain.com')}`
    const holderId =
      overrides?.holderId ||
      document.credentialSubject?.participantDid ||
      document.credentialSubject?.id ||
      document.credentialSubject?.['@id'] ||
      issuerId
    const participantContextId = overrides?.participantContextId || holderId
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
    const didWeb: string = this.configService.get('DID_WEB') || `did:web:${this.configService.get('DOMAIN', 'domain.com')}`
    const privateKeyRaw: string = this.configService.get('PRIVATE_KEY')
    const algorithm: string = this.configService.get('PRIVATE_KEY_ALGORITHM', 'ES256')

    // Auto-detect key format: JWK (JSON) or PEM (PKCS#8)
    let privateKey: KeyLike
    if (privateKeyRaw.trim().startsWith('{')) {
      privateKey = (await importJWK(JSON.parse(privateKeyRaw), algorithm)) as KeyLike
    } else {
      privateKey = await importPKCS8(privateKeyRaw, algorithm)
    }

    const kid = this.resolvedKid || `${didWeb}#${this.configService.get('JWKS_KEY_NAME', 'X509-JWK2020')}`

    const isVc = 'credentialSubject' in document

    let payload: any

    if (isVc) {
      // Build the W3C VC-JWT payload: JWT claims at top level, VC content nested under "vc"
      document.issuer = didWeb

      // Compute expiration without mutating the document
      let expirationIso: string | undefined
      if (!neverExpires) {
        if (validUntil) {
          expirationIso = validUntil.toISO()
        } else {
          expirationIso = DateTime.now()
            .plus({ days: this.configService.get<number>('EXPIRATION_DAYS', 90) })
            .toISO()
        }
      }

      // VC content: original document without top-level validUntil (belongs only at JWT level)
      const vcContent: any = { ...document }
      delete vcContent.validUntil

      // Derive subject DID from credentialSubject
      const cs = (document as VerifiableCredential).credentialSubject
      const subjectDid: string =
        cs?.participantDid ?? cs?.['@id'] ?? cs?.id ?? didWeb

      payload = {
        iss: didWeb,
        sub: subjectDid,
        vc: vcContent,
        issuer: didWeb,
        validFrom: DateTime.now().toISO(),
        ...(expirationIso ? { validUntil: expirationIso } : {})
      }
    } else {
      // VP path: mutate document and sign directly (existing behavior)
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

      payload = document
    }

    return await new CompactSign(new TextEncoder().encode(JSON.stringify(payload)))
      .setProtectedHeader({
        alg: `${this.configService.get('PRIVATE_KEY_ALGORITHM', 'ES256')}`,
        typ: isVc ? 'vc+jwt' : 'vp+jwt',
        cty: isVc ? 'vc' : 'vp',
        iss: didWeb,
        kid
      })
      .sign(privateKey)
  }
}
