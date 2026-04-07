import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { ComplianceResult } from '../model/compliance-result'

@Injectable()
export class ComplianceService {
  private readonly logger = new Logger(ComplianceService.name)
  private readonly complianceApiUrl: string

  constructor(private readonly configService: ConfigService) {
    this.complianceApiUrl = this.configService.get<string>(
      'COMPLIANCE_API_URL',
      'https://compliance.lab.gaia-x.eu/main'
    )
  }

  /**
   * Check if a Verifiable Presentation JWT is compliant with Gaia-X standard compliance rules.
   * 
   * @param vpJwt The signed Verifiable Presentation JWT to check
   * @param vcid Optional credential ID for the resulting compliance credential
   * @returns ComplianceResult with the compliance status and credential or errors
   */
  async checkStandardCompliance(vpJwt: string, vcid?: string): Promise<ComplianceResult> {
    const endpoint = `${this.complianceApiUrl}/api/credential-offers/standard-compliance`
    const url = vcid ? `${endpoint}?vcid=${encodeURIComponent(vcid)}` : endpoint

    this.logger.log(`Checking standard compliance at ${url}`)
    this.logger.debug(`VP-JWT length: ${vpJwt?.length || 0}, starts with: ${vpJwt?.substring(0, 50)}...`)

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/jwt',
          'Accept': 'application/jwt, application/json, text/plain'
        },
        body: vpJwt
      })

      const responseText = await response.text()

      if (response.ok) {
        // Success - the response should be a compliance credential JWT
        this.logger.log('Compliance check successful')
        return {
          compliant: true,
          credential: responseText
        }
      }

      // Handle error responses
      this.logger.warn(`Compliance check failed with status ${response.status}`)
      this.logger.warn(`Response body: ${responseText}`)
      
      let errors: string[] = []
      try {
        // Try to parse as JSON error response
        const errorJson = JSON.parse(responseText)
        if (errorJson.message) {
          errors = Array.isArray(errorJson.message) ? errorJson.message : [errorJson.message]
        } else if (errorJson.error) {
          errors = [errorJson.error]
        } else if (errorJson.errors) {
          errors = Array.isArray(errorJson.errors) ? errorJson.errors : [errorJson.errors]
        } else {
          errors = [responseText]
        }
      } catch {
        // Not JSON, use raw response
        errors = [responseText || `Compliance check failed with status ${response.status}`]
      }

      return {
        compliant: false,
        errors,
        rawResponse: responseText
      }
    } catch (error) {
      this.logger.error(`Compliance check error: ${error.message}`)
      return {
        compliant: false,
        errors: [`Failed to connect to compliance service: ${error.message}`]
      }
    }
  }
}
