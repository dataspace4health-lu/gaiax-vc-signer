# 🛝 Verifiable Credential Playground

> A minimalistic verifiable credential utility application designed to sign VC-JWTs and expose a basic
> DID document based on Gaia-X standards.

## Getting Started

This project contains two main components:
- a backend which takes care of DID and signing related work
- a frontend giving a warm welcome to end-users

### Features

The playground offers five main tabs:

1. **VC & VP Generator** — Edit Verifiable Credentials, sign them, and generate a Verifiable Presentation JWT. Includes a "Check Compliance" button to verify Gaia-X compliance.
2. **Sign into EVC** — Sign Verifiable Credentials into Enveloped Verifiable Credentials.
3. **VP Signer** — Take Enveloped VCs and wrap them into a signed Verifiable Presentation JWT.
4. **VP JWT Decoder** — Paste a VP-JWT to decode and inspect individual Verifiable Credentials. Also supports Gaia-X compliance checking.
5. **EDC Container** — Sign Verifiable Credentials and wrap each into an EDC (Eclipse Dataspace Components) `VerifiableCredentialContainer` object. The output includes the raw VC-JWT, format (always `VC1_0_JWT`), decoded credential payload with JSON-LD fields normalized to plain JSON (`@id` → `id`, `@type` → `type`, `@context` removed), and metadata fields (participant context ID, holder ID, state). Metadata is auto-populated with sensible defaults but can be overridden via the Advanced Metadata section.

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/.well-known/did.json` | Returns the DID document |
| `GET` | `/.well-known/x509Certificate.pem` | Returns the X.509 certificate |
| `POST` | `/verifiable-credentials` | Signs VCs and returns a VP-JWT |
| `POST` | `/verifiable-credentials/enveloped-vc-array` | Signs VCs into Enveloped VCs |
| `POST` | `/verifiable-credentials/enveloped-vc-array-to-vp` | Wraps Enveloped VCs into a VP-JWT |
| `POST` | `/verifiable-credentials/edc-container` | Signs VCs into EDC VerifiableCredentialContainers |
| `POST` | `/verifiable-presentation/decode` | Decodes a VP-JWT into individual VCs |
| `POST` | `/compliance/standard-compliance` | Checks Gaia-X standard compliance for a VP-JWT |

The `/verifiable-credentials/edc-container` endpoint accepts the following optional query parameters:
- `neverExpires` — If `true`, omits the `validUntil` property
- `validUntil` — ISO date to override the default expiration
- `participantContextId` — Override the participant context ID (defaults to issuer DID)
- `holderId` — Override the holder ID (defaults to `credentialSubject.id` or issuer DID)
- `state` — Override the EDC credential state code (defaults to `500`)

#### Gaia-X Compliance Check

The `/compliance/standard-compliance` endpoint allows you to check if a signed Verifiable Presentation is compliant with Gaia-X standard compliance rules. It forwards the VP-JWT to the Gaia-X Compliance API and returns the result.

**Request:**
```bash
curl -X POST http://localhost:4000/compliance/standard-compliance \
  -H "Content-Type: text/plain" \
  -d "eyJhbGciOiJFUzI1NiIsInR5cCI6InZwK2p3dCIsImN0eSI6InZwIiwiaXNzIjoiZGlkOndlYjouLi4ifQ..."
```

**Optional Query Parameter:**
- `vcid` — Custom ID for the resulting compliance credential

**Response (Success):**
```json
{
  "compliant": true,
  "credential": "eyJhbGciOiJFUzI1NiIsInR5cCI6InZjK2p3dCJ9..."
}
```

**Response (Failure):**
```json
{
  "compliant": false,
  "errors": ["Error message from compliance API"],
  "rawResponse": "..."
}

## Run Locally

Before running anything, please build a basic backend `./backend/.env` file by running:

```bash
cd backend/
npm run generate-env
```

It will give you an `openssl` command to run to generate the required certificate which much
then be pasted in the newly created `./backend/.env`.

### With Docker Compose

To run this project with Docker Compose, you need to run the following command at the root of the project:

```bash
docker compose up -d --build
```

This will build and start two containers, one for the frontend and one for the backend.  
You can now use your very one Verifiable Credential Playground at: [http://localhost:3000/playground](http://localhost:3000/playground).

When you are finished, you can stop the services with this command:

```bash
docker compose down
```

### With NPM

The frontend can be run with:

```bash
cd frontend
npm run dev
```

And the backend can be run with:

```bash
cd backend
npm run start:dev
```

You can now use your very one Verifiable Credential Playground at: [http://localhost:3000/playground](http://localhost:3000/playground).

### Run the CI locally

Please use gitlab-ci-local to be able to test the CI locally.

On top, please deploy a local registry to allow gitlab-ci-local to run all the registry work locally as well

```shell
docker network create gitlab-ci-local-registry
docker run -d -p 127.0.0.1:5000:5000 --network gitlab-ci-local-registry --name gitlab-ci-local-registry registry:2
```

## Customizing

Each main component has environment variables that allow you to customize your playground.

### Frontend

| Variable Name            | Default Value         | Description                                                                |
|--------------------------|-----------------------|----------------------------------------------------------------------------|
| NEXT_PUBLIC_BACKEND_HOST | http://localhost:4000 | Defines the address of the playground backend to call through the frontend |

### Backend

| Variable Name         | Default Value                                            | Description                                                                                                                                 |
|-----------------------|----------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| DOMAIN                | my-domain.com                                            | Domain name on which the playground backend will be hosted, this is used in the DID document too                                            |
| PRIVATE_KEY           | *Random generated value see [Run Locally](#run-locally)* | Private key used to sign the VC-JWTs                                                                                                        |
| PRIVATE_KEY_ALGORITHM | ES256                                                    | Private key signing algorithm                                                                                                               |
| PUBLIC_KEY            | *Random generated value see [Run Locally](#run-locally)* | Public key derived from the signing private key referenced by the *PRIVATE_KEY* environment variable, this is also used in the DID document |
| CERTIFICATE           | *Random generated value see [Run Locally](#run-locally)* | Certificate used in the `x5u` attribute of the DID document to give more information about the owner of the DID                             |
| JWKS_KEY_NAME         | X509-JWK2020                                             | ID of the assertionMethod in the DID Document. Also referred in the signed VCs and VPs                                                      |
| COMPLIANCE_API_URL    | https://compliance.lab.gaia-x.eu/main                    | Base URL of the Gaia-X Compliance API used for compliance checks                                                                            |


## Deploying

Although this project is mainly for demonstration purposes, it can be used in a production environment and be hosted via
Kubernetes for example.

The instance at [vc-jwt.io](https://vc-jwt.io) is hosted on a Kubernetes cluster in the form of a deployment with two
frontend and backend containers.

The backend container is mapped to the `https://vc-jwt.io/` root URL as the `/.well-known/did.json` address must be 
linked to the root URL for DID resolving purposes. The frontend container is mapped to `https://vc-jwt.io/playground` so
 the URL corresponds to the one used for local execution.

> [!TIP]
> If you are using Let's Encrypt certificates we suggest you use the private key, public key and certificate in the 
> backend environment variables. Let's Encrypt certificates are allowed on the Gaia-X `development` environments.
> 
> Also, if you are using `cert-manager` you can use an init container to derive the public key from the certificate's 
> secret private key to then inject it as a backend environment variable.

#### Using Helm

To make the deployment task easier, a Helm chart has been provided in the [`helm/` folder](helm).

We recommend deploying this application via [ArgoCD](https://github.com/argoproj/argo-cd) but the vanilla Helm CLI is 
sufficient to get things running.

##### Variables

Please checkout the [`helm/values.yaml` file](helm/values.yaml) to find which variables you can customize for your 
deployment. The usual variables produced by the `helm create` command are available but some specific ones exist as 
described in the table below, modifying those is sufficient to get the application running.

| Variable                    | Default Value                                   | Description                                                                                                                                                                         |
|-----------------------------|-------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| useLetsEncryptCertificate   | true                                            | If you are using `cert-manager` and Let's Encrypt, you can set this variable to `true`, this will take care of setting up the private key, public key and certificate automatically |
| defaultCredentialExpiration | 90                                              | Number of days before the certificate expires                                                                                                                                       |
| backend.privateKeyAlgorithm | RS256                                           | Algorithm of the private key used to sign verifiable credentials                                                                                                                    |
| ingress.hosts               | see [`helm/values.yaml` file](helm/values.yaml) | Ingress hosts for the application                                                                                                                                                   |
| ingress.tls                 | see [`helm/values.yaml` file](helm/values.yaml) | TLS configuration for the application ingress                                                                                                                                       |
