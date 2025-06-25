'use client'

import React, { FC, useState, useEffect } from 'react'

import { Box, Button, Grid, Group, JsonInput, Notification, Paper, Textarea, Title } from '@mantine/core'
import { IconX } from '@tabler/icons-react'

import { useGlobalState } from '@/app/_context/GlobalStateProvider'

import { decode } from '@/utils/services'

const DecoderComponent: FC = () => {
  const { globalState, updateGlobalState } = useGlobalState()

  const [jwtValue, setJwtValue] = useState<string>('')
  const [error, setError] = useState<string>()
  const [vcArray, setVcArray] = useState<JSON[]>([])

  const onDecode = async () => {
    setError(undefined)

    try {
      const result = await decode(jwtValue)
      setVcArray(result)
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      setVcArray([])
    }
  }

  useEffect(() => {
    if (!!globalState.jwtToDecode) {
      setError(undefined)
      setVcArray([])

      setJwtValue(globalState.jwtToDecode)

      updateGlobalState({ jwtToDecode: null })
    }
  }, [globalState])

  return (
    <Grid>
      <Grid.Col span={{ base: 12, lg: 6 }}>
        <Paper shadow="xs" p="xl">
          <Title order={3} ta="center" mb="lg">
            VP JWT Decoder
          </Title>

          <Textarea rows={25} w="100%" value={jwtValue} onChange={(ev) => setJwtValue(ev.target.value)} />

          <Group mt="lg" justify="right">
            <Button onClick={onDecode} disabled={jwtValue === ''} variant="light">
              Decode
            </Button>
          </Group>
        </Paper>
      </Grid.Col>

      <Grid.Col span={{ base: 12, lg: 6 }}>
        <Paper shadow="xs" p="xl" style={{ height: '100%' }}>
          <Title order={3} ta="center" mb={20}>
            Result
          </Title>

          {error && (
            <Notification withBorder icon={<IconX size={20} />} color="red" title="Oh no!">
              {error}
            </Notification>
          )}

          {vcArray && (
            <Box mt="lg">
              {vcArray?.map((vc, index) => (
                <JsonInput
                  value={JSON.stringify(vc, null, 2)}
                  formatOnBlur
                  autosize={true}
                  minRows={20}
                  w="100%"
                  mb={'8px'}
                  key={`result.${index}`}
                />
              ))}
            </Box>
          )}
        </Paper>
      </Grid.Col>
    </Grid>
  )
}

export default DecoderComponent
