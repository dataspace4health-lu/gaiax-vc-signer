import { BACKEND_ENDPOINT } from '@/utils/data'
import EdcVerifiableCredentialContainer from '@/types/edc-verifiable-credential-container'

/**
 * build Verifiable Credential JWT
 * @param params string
 * @param body JSON string
 * @returns VC JWT
 */
export const buildVcJwt = async (params: string, body: string): Promise<string> => {
  const response = await fetch(`${BACKEND_ENDPOINT}/verifiable-credentials?${params}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body
  })

  return await response.text()
}

/**
 * Decode JWT
 * @param body JWT string
 * @returns decoded JWT in JSON format
 */
export const decode = async (body: string): Promise<JSON[]> => {
  const response = await fetch(`${BACKEND_ENDPOINT}/verifiable-presentation/decode`, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain'
    },
    body
  })

  if (response.status === 201) {
    return await response.json()
  }

  throw 'Malformed Verifiable Presentation'
}

/**
 * Verify a VC
 * @param body JSON string
 * @returns verified VC in JSON format
 */
export const verifyVc = async (body: string): Promise<JSON[]> => {
  const response = await fetch(`${BACKEND_ENDPOINT}/verifiable-credentials/enveloped-vc-array`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body
  })

  if (response.status === 201) {
    return await response.json()
  }

  throw 'Something went wrong, please check your credentials and try again'
}

/**
 * Generate a verifiable presentation from a VC array
 * @param body JSON string
 * @returns verified VP in JSON format
 */
export const generateVerifiablePresentation = async (body: string): Promise<string> => {
  const response = await fetch(`${BACKEND_ENDPOINT}/verifiable-credentials/enveloped-vc-array-to-vp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body
  })

  if (response.status === 201) {
    return await response.text()
  }

  throw 'Something went wrong, please check your credentials and try again'
}

/**
 * Build EDC Verifiable Credential Containers
 * @param params query string params
 * @param body JSON string of VerifiableCredential[]
 * @returns array of EdcVerifiableCredentialContainer
 */
export const buildEdcContainer = async (
  params: string,
  body: string
): Promise<EdcVerifiableCredentialContainer[]> => {
  const response = await fetch(`${BACKEND_ENDPOINT}/verifiable-credentials/edc-container?${params}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body
  })

  if (response.status === 201) {
    return await response.json()
  }

  throw 'Something went wrong, please check your credentials and try again'
}
