import React, { FC } from 'react'

import { Button, Group } from '@mantine/core'
import { UseFormReturnType } from '@mantine/form'

import Credential from '@/app/_components/Credential'

export const baseVisibleCredentialsThreshold = 5

const EditableCredentialsListComponent: FC<{
  form: UseFormReturnType<any>
  defaultCredential: string
  visibleThreshold: number
  setVisibleThreshold: (n: number) => void
}> = ({ form, defaultCredential, visibleThreshold, setVisibleThreshold }) => {
  const totalCredentials = form.getValues().credentials.length
  const visiblePart = form.getValues().credentials.slice(0, visibleThreshold)
  const canShowMore = visibleThreshold < totalCredentials

  const handleOnAddDefaultCredential = () => {
    form.insertListItem('credentials', {
      id: Math.floor(Math.random() * 500).toString(),
      data: defaultCredential
    })

    // when we manually add more we don't hide them
    const totalCredentials = form.getValues().credentials.length
    if (visibleThreshold < totalCredentials) {
      setVisibleThreshold(totalCredentials)
    }
  }

  const onShowAllCredentials = () => {
    setVisibleThreshold(form.getValues().credentials.length)
  }

  return (
    <>
      {visiblePart.map((credential: { id: string; data: string }, index: number) => (
        <Credential key={`credential_${index}_${credential.id}`} credential={credential} index={index} form={form} />
      ))}

      {canShowMore && (
        <Group mt="lg" justify="center">
          <Button variant="default" fullWidth onClick={onShowAllCredentials}>
            Show all {totalCredentials} credentials
          </Button>
        </Group>
      )}

      <Group mt="lg" justify="center" className="action-buttons">
        <Button variant="light" onClick={handleOnAddDefaultCredential}>
          +
        </Button>
      </Group>
    </>
  )
}

export default EditableCredentialsListComponent
