'use client'

import React, { FC, useState, useEffect } from 'react'

import { Box, Button, Grid, Group, JsonInput, Notification, Paper, Textarea, Title } from '@mantine/core'
import { IconSparkles, IconX } from '@tabler/icons-react'

import { useGlobalState } from '@/app/_context/GlobalStateProvider'
import signedVPExemple from '@/utils/signed-VP-Exemple'
import { decode } from '@/utils/services'

const DecoderComponent: FC = () => {
  const { globalState, updateGlobalState } = useGlobalState()

  const [jwtValue, setJwtValue] = useState<string>('')
  const [vpExempleValue, setVPExempleValue] = useState<string>('')
  const [decoderAreaValue, setDecoderAreaValue] = useState<boolean>(true)
  const [error, setError] = useState<string>()
  const [vcArray, setVcArray] = useState<JSON[]>([])

  const onDecode = async (value:string) => {
    setError(undefined)
    try {
      const result = await decode(value)
      setVcArray(result)
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      setVcArray([])
    }
  }

const onDisplaySignedVPExample = () => {
  setError(undefined)
  setDecoderAreaValue(false)
  try {
    setVPExempleValue(signedVPExemple)
  } catch (error) {
    setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
    setVcArray([])
  }
}
const onDisplayDecoderArea= () => {
  setError(undefined)
  setDecoderAreaValue(true)

}

  useEffect(() => {
    if (globalState.jwtToDecode) {
      setError(undefined)
      setVcArray([])

      setJwtValue(globalState.jwtToDecode)

      updateGlobalState({ jwtToDecode: null })
    }
  }, [globalState, jwtValue, updateGlobalState])

  return (
    <Grid>
      <Grid.Col span={{ base: 12, lg: 6 }}>
        <Paper shadow="xs" p="xl">
          <Title order={3} ta="center" mb="lg">
            VP JWT Decoder
          </Title>
          <Group justify="center" mb="md">
            <Button variant="light" h="50px" onClick={onDisplayDecoderArea}>
              <IconSparkles size={18} />
              &nbsp; Decode a VP to JWT 
            </Button>
            <Button variant="light" h="50px" onClick={onDisplaySignedVPExample}>
              <IconSparkles size={18} />
              &nbsp; Signed verifiable presentation
            </Button>
          </Group>

          {decoderAreaValue && (
            <div>
              <Textarea rows={25} w="100%" value={jwtValue} onChange={(ev) => setJwtValue(ev.target.value)} />

              <Group mt="lg" justify="right">
                <Button onClick={() => onDecode(jwtValue)} disabled={jwtValue === ''} variant="light">
                  Decode
                </Button>
              </Group>
            </div>
          )}

          {!decoderAreaValue && (
            <div>
              <Textarea rows={25} w="100%" defaultValue={vpExempleValue} readOnly />
              <Group mt="lg" justify="right">
              <Button
                  onClick={() => navigator.clipboard.writeText(vpExempleValue)}
                  variant="light"
                >
                  Copy to Clipboard
                </Button>
                <Button onClick={() => onDecode(vpExempleValue)} disabled={vpExempleValue === ''} variant="light">
                  Decode
                </Button>
              </Group>
            </div>
          )}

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
