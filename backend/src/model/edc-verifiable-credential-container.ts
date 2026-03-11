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
 * Return the fixed VC format for EDC containers.
 * Format is always "VC1_0_JWT" regardless of input context.
 */
export function detectVcFormat(context: string | string[] | any): string {
  return 'VC1_0_JWT'
}

/**
 * Recursively normalize JSON-LD fields to plain JSON format.
 * - Converts @id to id
 * - Converts @type to type
 * - Removes @context fields
 * - Handles @value by replacing the object with its value
 */
export function normalizeJsonLdToJson(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map((item) => normalizeJsonLdToJson(item))
  }

  // Handle non-object primitives
  if (typeof obj !== 'object') {
    return obj
  }

  // Handle @value objects by returning just the value
  if ('@value' in obj) {
    return obj['@value']
  }

  // Handle objects
  const normalized: any = {}

  for (const key in obj) {
    if (!obj.hasOwnProperty(key)) continue

    // Skip @context fields
    if (key === '@context') continue

    // Convert @id to id
    if (key === '@id') {
      normalized['id'] = obj[key]
      continue
    }

    // Convert @type to type
    if (key === '@type') {
      normalized['type'] = obj[key]
      continue
    }

    // Recursively normalize nested objects/arrays
    normalized[key] = normalizeJsonLdToJson(obj[key])
  }

  return normalized
}
