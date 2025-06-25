import { Button, Modal, Textarea } from '@mantine/core'
import React, { FC } from 'react'
import { useInputState } from '@mantine/hooks'
import { decodeJwt } from 'jose'
import VerifiableCredential from '@/types/verifiable-credential'
import EnvelopedVerifiableCredential from '@/types/enveloped-verifiable-credential'
import { UseFormReturnType } from '@mantine/form'

const VcJwtImportModal: FC<{
  opened: boolean
  onClose: () => void
  resetForm: () => void
  form: UseFormReturnType<any>
}> = ({ opened, onClose, resetForm, form }) => {
  const [importedVcJwt, setImportedVcJwt] = useInputState('')

  const importVcJwt = async () => {
    const verifiableCredentials: VerifiableCredential[] | EnvelopedVerifiableCredential[] = decodeJwt(importedVcJwt)
      .verifiableCredential as VerifiableCredential[] | EnvelopedVerifiableCredential[]

    resetForm()

    verifiableCredentials.forEach((credential) => {
      if (credential.type?.includes('EnvelopedVerifiableCredential')) {
        const vcJwt: string = (credential.id ?? credential['@id']!).replace('data:application/vc+jwt,', '')
        form.insertListItem('credentials', {
          id: Math.floor(Math.random() * 500).toString(),
          data: JSON.stringify(decodeJwt(vcJwt), null, 2)
        })
      } else {
        form.insertListItem('credentials', {
          id: Math.floor(Math.random() * 500).toString(),
          data: JSON.stringify(credential, null, 2)
        })
      }
    })

    onClose()
  }

  return (
    <Modal ta="center" opened={opened} onClose={onClose} title="Import from VC-JWT" size="70%" centered>
      <Textarea
        data-autofocus
        placeholder="Enter your VC-JWT here..."
        autosize
        minRows={6}
        maxRows={10}
        onChange={setImportedVcJwt}
        value={importedVcJwt}
      />
      <Button variant="light" mt="lg" onClick={importVcJwt}>
        Import
      </Button>
    </Modal>
  )
}

export default VcJwtImportModal
