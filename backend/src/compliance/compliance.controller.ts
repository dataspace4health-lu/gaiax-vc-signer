import { Body, Controller, Post, Query, Logger } from '@nestjs/common'
import { ComplianceService } from './compliance.service'
import { ComplianceResult } from '../model/compliance-result'

@Controller('compliance')
export class ComplianceController {
  private readonly logger = new Logger(ComplianceController.name)

  constructor(private readonly complianceService: ComplianceService) {}

  /**
   * Check if a Verifiable Presentation JWT is compliant with Gaia-X standard compliance rules.
   * 
   * @param vpJwt The signed VP-JWT string in the request body
   * @param vcid Optional ID for the resulting compliance credential
   * @returns ComplianceResult with compliant status, credential (if successful), or errors
   */
  @Post('standard-compliance')
  async checkStandardCompliance(
    @Body() vpJwt: string,
    @Query('vcid') vcid?: string
  ): Promise<ComplianceResult> {
    this.logger.log('Received standard compliance check request')
    this.logger.log(`Body type: ${typeof vpJwt}, length: ${vpJwt?.length || 0}`)
    return await this.complianceService.checkStandardCompliance(vpJwt, vcid)
  }
}
