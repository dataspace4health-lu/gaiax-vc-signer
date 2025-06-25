import { ActionIcon, Grid, JsonInput } from '@mantine/core'
import { IconTrash } from '@tabler/icons-react'
import React, { FC } from 'react'
import { UseFormReturnType } from '@mantine/form'

const CredentialComponent: FC<{
  credential: { id: string; data: string }
  form: UseFormReturnType<any>
  index: number
}> = ({ credential, form, index }) => {
  const handleOnRemove = () => {
    form.removeListItem('credentials', index)
  }

  return (
    <Grid key={`credential-${index}-${credential.id}`} mb="md">
      <Grid.Col span={11}>
        <JsonInput
          autosize={true}
          minRows={15}
          maxRows={20}
          inputSize="250px"
          formatOnBlur
          key={credential.id}
          {...form.getInputProps(`credentials.${index}.data`)}
        />
      </Grid.Col>

      <Grid.Col span={1}>
        <ActionIcon
          variant="light"
          color="red"
          aria-label="Trash"
          style={{ height: '100%', width: '100%' }}
          onClick={handleOnRemove}
        >
          <IconTrash style={{ width: '40%', height: '40%' }} stroke={1.5} />
        </ActionIcon>
      </Grid.Col>
    </Grid>
  )
}

export default CredentialComponent
