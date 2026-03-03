import { env } from 'next-runtime-env'

export const BACKEND_ENDPOINT: string = env('NEXT_PUBLIC_BACKEND_HOST') || 'http://localhost:4000'

export enum TabIds {
  VC_VP_GENERATOR = 'vc-vp-generator',
  VC_TO_EVC = 'sign-vc-to-evc',
  VP_SIGNER = 'vp-signer',
  DECODER = 'decoder',
  EDC_CONTAINER = 'edc-container'
}

export const defaultCredential: string = JSON.stringify(
  {
    '@context': ['https://www.w3.org/ns/credentials/v2', 'https://www.w3.org/ns/credentials/examples/v2'],
    id: 'http://university.example/credentials/3732',
    type: ['VerifiableCredential', 'ExampleDegreeCredential'],
    issuer: 'https://university.example/issuers/565049',
    validFrom: '2010-01-01T00:00:00Z',
    credentialSubject: {
      id: 'did:example:ebfeb1f712ebc6f1c276e12ec21',
      degree: {
        type: 'ExampleBachelorDegree',
        name: 'Bachelor of Science and Arts'
      }
    }
  },
  null,
  2
)

export const defaultVp: string = JSON.stringify(
  {
    '@context': 'https://www.w3.org/ns/credentials/v2',
    id: 'data:application/vc+jwt,xxxxxxxxxxxxxxxxxx',
    type: 'EnvelopedVerifiableCredential'
  },
  null,
  2
)

export const validityUnits: { label: string; value: string }[] = [
  { label: 'Minutes', value: 'minutes' },
  { label: 'Hours', value: 'hours' },
  { label: 'Days', value: 'days' },
  { label: 'Weeks', value: 'weeks' },
  { label: 'Months', value: 'months' },
  { label: 'Years', value: 'years' }
]
