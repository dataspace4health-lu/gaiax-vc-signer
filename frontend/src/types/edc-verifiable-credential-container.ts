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
