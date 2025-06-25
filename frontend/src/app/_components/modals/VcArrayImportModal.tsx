import { Button, Modal, Textarea } from '@mantine/core'
import React, { FC } from 'react'
import { useInputState } from '@mantine/hooks'
import VerifiableCredential from '@/types/verifiable-credential'
import { UseFormReturnType } from '@mantine/form'

const VcArrayImportModal: FC<{
  type?: 'VC' | 'EVC'
  opened: boolean
  onClose: () => void
  resetForm: () => void
  form: UseFormReturnType<any>
}> = ({ type = 'VC', opened, onClose, resetForm, form }) => {
  const [importedArray, setImportedArray] = useInputState('')

  const importVcArray = async () => {
    const verifiableCredentials: VerifiableCredential[] = JSON.parse(importedArray)

    resetForm()

    verifiableCredentials.forEach((credential) => {
      form.insertListItem('credentials', {
        id: Math.floor(Math.random() * 500).toString(),
        data: JSON.stringify(credential, null, 2)
      })
    })

    onClose()
  }

  return (
    <Modal ta="center" opened={opened} onClose={onClose} title={`Import ${type} array`} size="70%" centered>
      <Textarea
        data-autofocus
        placeholder={`Enter your ${type} array here...`}
        autosize
        minRows={6}
        maxRows={10}
        onChange={setImportedArray}
        value={importedArray}
      />
      <Button variant="light" mt="lg" onClick={importVcArray}>
        Import
      </Button>
    </Modal>
  )
}

export default VcArrayImportModal
