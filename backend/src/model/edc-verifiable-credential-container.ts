export default interface EdcVerifiableCredentialContainer {
  id: string
  participantContextId: string
  timestamp: number
  issuerId: string
  holderId: string
  state: number
  issuancePolicy: any | null
  reissuancePolicy: any | null
  verifiableCredentialContainer: {
    rawVc: string
    format: string
    credential: {
      type: string | string[]
      issuer: string
      issuanceDate?: string
      validFrom?: string
      credentialSubject: any
      [key: string]: any
    }
  }
}

/**
 * Detect the VC format based on the @context field.
 * - If context contains W3C VC v1 URL → "VC1_0_JWT"
 * - If context contains W3C VC v2 URL → "VC2_0_JWT"
 * - Default fallback: "VC1_0_JWT"
 */
export function detectVcFormat(context: string | string[] | any): string {
  const contexts: string[] = Array.isArray(context) ? context : [context]
  const contextStrings = contexts.filter((c) => typeof c === 'string')

  if (contextStrings.some((c) => c.includes('credentials/v2') || c.includes('ns/credentials/v2'))) {
    return 'VC2_0_JWT'
  }

  if (contextStrings.some((c) => c.includes('credentials/v1') || c.includes('2018/credentials'))) {
    return 'VC1_0_JWT'
  }

  return 'VC1_0_JWT'
}
