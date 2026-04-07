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

export default ComplianceResult
