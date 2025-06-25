import { Text } from '@mantine/core'
import React, { FC } from 'react'

const JwtDisplayComponent: FC<{ value: string }> = ({ value }) => {
  const splittedValue: string[] = value.split('.')

  return (
    <>
      <Text component="span" c="blue" fw="600" style={{ overflowWrap: 'anywhere' }}>
        {splittedValue[0]}
      </Text>

      <Text component="span">.</Text>

      <Text component="span" c="green" fw="600" style={{ overflowWrap: 'anywhere' }}>
        {splittedValue[1]}
      </Text>

      <Text component="span">.</Text>

      <Text component="span" c="orange" fw="600" style={{ overflowWrap: 'anywhere' }}>
        {splittedValue[2]}
      </Text>
    </>
  )
}

export default JwtDisplayComponent
