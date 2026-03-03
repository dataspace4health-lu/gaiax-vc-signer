import { exportPKCS8, exportSPKI, generateKeyPair } from 'jose'
import { writeFileSync, readFileSync } from 'fs'
import { execSync } from 'child_process'

const generate = async () => {
  console.log('Generating key pair...')

  const { privateKey, publicKey } = await generateKeyPair('ES256')

  let privateKeyPem = await exportPKCS8(privateKey)
  let publicKeyPem = await exportSPKI(publicKey)

  writeFileSync('private-key.pem', privateKeyPem)
  writeFileSync('public-key.pem', publicKeyPem)

  console.log('👉 Private key: ./private-key.pem')
  console.log('👉 Public key: ./public-key.pem')

  // Automatically generate the X.509 certificate
  console.log('\nGenerating X.509 certificate...')
  try {
    execSync(
      'openssl req -new -x509 -key private-key.pem -out certificate.pem -days 365 -subj "/C=US/ST=State/L=City/O=Organization/CN=my-domain.com"',
      { stdio: 'inherit' }
    )
    console.log('👉 Certificate: ./certificate.pem')
  } catch (error) {
    console.error('❌ Error generating certificate:', error)
    console.log('\nℹ️ Please run manually:')
    console.log('\n\topenssl req -new -x509 -key private-key.pem -out certificate.pem\n')
    console.log("Then paste the content of certificate.pem as the value of .env's CERTIFICATE variable")
    return
  }

  // Read the generated certificate
  const certificatePem = readFileSync('certificate.pem', 'utf8')

  writeFileSync(
    '.env',
    `DOMAIN=my-domain.com
PRIVATE_KEY="${privateKeyPem.trim()}"
PRIVATE_KEY_ALGORITHM="ES256"
PUBLIC_KEY="${publicKeyPem.trim()}"
CERTIFICATE="${certificatePem.trim()}"
JWKS_KEY_NAME="X509-JWK2020"
EXPIRATION_DAYS="90"
`
  )

  console.log('👉 Environment file: ./.env')
  console.log('\n✅ Setup complete! Certificate automatically generated and added to .env')
}

generate().then()
