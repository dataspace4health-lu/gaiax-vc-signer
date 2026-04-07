import { BACKEND_ENDPOINT } from '@/utils/data'

/**
 * Result of a Gaia-X compliance check
 */
export interface ComplianceResult {
  /**
   * Whether the credential is compliant with Gaia-X standards
   */
  compliant: boolean

  /**
   * The compliance credential JWT if the check was successful
   */
  credential?: string

  /**
   * Error messages if the compliance check failed
   */
  errors?: string[]

  /**
   * Raw response from the compliance API (for debugging)
   */
  rawResponse?: string
}

/**
 * Check if a VP-JWT is compliant with Gaia-X standard compliance rules
 * @param vpJwt The signed Verifiable Presentation JWT to check
 * @param vcid Optional credential ID for the resulting compliance credential
 * @returns ComplianceResult with the compliance status and credential or errors
 */
export const checkStandardCompliance = async (vpJwt: string, vcid?: string): Promise<ComplianceResult> => {
  const params = vcid ? `?vcid=${encodeURIComponent(vcid)}` : ''
  
  const response = await fetch(`${BACKEND_ENDPOINT}/compliance/standard-compliance${params}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain'
    },
    body: vpJwt
  })

  if (response.ok) {
    return await response.json()
  }

  // Handle error responses
  const errorText = await response.text()
  try {
    const errorJson = JSON.parse(errorText)
    return {
      compliant: false,
      errors: errorJson.message ? [errorJson.message] : [errorText]
    }
  } catch {
    return {
      compliant: false,
      errors: [errorText || `Request failed with status ${response.status}`]
    }
  }
}
