'use client'

import React, { FC, useState, useEffect, useCallback } from 'react'
import styles from './style/SignVcToEvc.module.css'

import {
  Box,
  Button,
  CopyButton,
  Grid,
  Group,
  JsonInput,
  Notification,
  Paper,
  Select,
  Textarea,
  Title
} from '@mantine/core'
import { IconArrowDownDashed, IconArrowUpDashed, IconSparkles, IconX } from '@tabler/icons-react'

import { useGlobalState } from '@/app/_context/GlobalStateProvider'
import signedVPExemple from '@/utils/signed-VP-Exemple'
import signedLevel2VPExemple from '@/utils/signed-Level2-VP-Exemple'
import signedLevel3VPExemple from '@/utils/signed-Level3-VP-Exemple'
import { decode } from '@/utils/services'
import signedParticipantVPExemple from '@/utils/signed-Participant-VP-Exemple'

const DecoderComponent: FC = () => {
  const { globalState, updateGlobalState } = useGlobalState()

  const [jwtValue, setJwtValue] = useState<string>('')
  const [vpExempleValue, setVPExempleValue] = useState<string>('')
  const [decoderAreaValue, setDecoderAreaValue] = useState<boolean>(true)
  const [error, setError] = useState<string>()
  const [vcArray, setVcArray] = useState<JSON[]>([])
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [isScrollToTop, setIsScrollToTop] = useState(false)

  const SIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION = 'Signed Participant Verifiable Presentation Example'
  const SIGNED_VP_FOR_STANDARD_COMPLIANCE = 'Signed Standard Compliance Verifiable Presentation Example'
  const SIGNED_VP_FOR_LEVEL_1 = 'Signed Level 1 Verifiable Presentation Example'
  const SIGNED_VP_FOR_LEVEL_2 = 'Signed Level 2 Verifiable Presentation Example'
  const SIGNED_VP_FOR_LEVEL_3 = 'Signed Level 3 Verifiable Presentation Example'
  const onDecode = async (value: string) => {
    setError(undefined)
    try {
      const result = await decode(value)
      setVcArray(result)
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      setVcArray([])
    }
  }

  const onDisplayDecoderArea = () => {
    setError(undefined)
    setDecoderAreaValue(true)
  }

  const handleSelectChange = (value: string | null) => {
    setError(undefined)
    setDecoderAreaValue(false)
    switch (value) {
      case SIGNED_VP_FOR_LEVEL_1:
      case SIGNED_VP_FOR_STANDARD_COMPLIANCE:
        try {
          setVPExempleValue(signedVPExemple)
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
          setVcArray([])
        }
        break

      case SIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION:
        try {
          setVPExempleValue(signedParticipantVPExemple)
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
          setVcArray([])
        }
        break

      case SIGNED_VP_FOR_LEVEL_2:
        try {
          setVPExempleValue(signedLevel2VPExemple)
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
          setVcArray([])
        }
        break

      case SIGNED_VP_FOR_LEVEL_3:
        try {
          setVPExempleValue(signedLevel3VPExemple)
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
          setVcArray([])
        }
        break

      default:
        setError('Invalid selection')
        setVcArray([])
        break
    }
  }

  const handleScroll = useCallback(() => {
    const scrollTop = window.scrollY
    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight

    if (scrollTop > 200) {
      setShowScrollButton(true)
    } else {
      setShowScrollButton(false)
    }

    if (scrollTop + windowHeight >= documentHeight * 0.8) {
      setIsScrollToTop(true)
    } else {
      setIsScrollToTop(false)
    }
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [handleScroll])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToBottom = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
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
          {showScrollButton && (
            <Button
              className={styles.scrollButton}
              variant="light"
              onClick={isScrollToTop ? scrollToTop : scrollToBottom}
            >
              {isScrollToTop ? <IconArrowUpDashed size={18} /> : <IconArrowDownDashed size={18} />}
            </Button>
          )}
          <Group justify="center" mb="md">
            <Button variant="light" h="50px" onClick={onDisplayDecoderArea}>
              <IconSparkles size={18} />
              &nbsp; Decode a VP to JWT
            </Button>

            <Select
              placeholder="Signed Verifiable Presentation Examples"
              data={[
                {
                  value: SIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION,
                  label: SIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION
                },
                { value: SIGNED_VP_FOR_STANDARD_COMPLIANCE, label: SIGNED_VP_FOR_STANDARD_COMPLIANCE },
                { value: SIGNED_VP_FOR_LEVEL_1, label: SIGNED_VP_FOR_LEVEL_1 },
                { value: SIGNED_VP_FOR_LEVEL_2, label: SIGNED_VP_FOR_LEVEL_2 },
                { value: SIGNED_VP_FOR_LEVEL_3, label: SIGNED_VP_FOR_LEVEL_3 }
              ]}
              onChange={handleSelectChange}
              w="50%"
            />
          </Group>

          {decoderAreaValue && (
            <>
              <Textarea rows={25} w="100%" value={jwtValue} onChange={(ev) => setJwtValue(ev.target.value)} />
              <Group mt="lg" justify="right">
                <Button onClick={() => onDecode(jwtValue)} disabled={jwtValue === ''} variant="light">
                  Decode
                </Button>
              </Group>
            </>
          )}

          {!decoderAreaValue && (
            <>
              <Textarea rows={25} w="100%" value={vpExempleValue} readOnly />
              <Group mt="lg" justify="right">
                <Button onClick={() => navigator.clipboard.writeText(vpExempleValue)} variant="light">
                  Copy to Clipboard
                </Button>
                <Button onClick={() => onDecode(vpExempleValue)} disabled={vpExempleValue === ''} variant="light">
                  Decode
                </Button>
              </Group>
            </>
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

          {vcArray.length > 0 && (
            <>
              <Group mt="lg" justify="right">
                {/* <Button onClick={() => navigator.clipboard.writeText(JSON.stringify(vcArray, null, 2))} variant="light">
                  Copy to Clipboard
                </Button> */}
                <CopyButton value={vcArray.map((vc) => JSON.stringify(vc, null, 2)).join('\n')}>
                  {({ copied, copy }) => (
                    <Button variant="light" color={copied ? 'teal' : 'blue'} onClick={copy}>
                      {copied ? 'Copied' : 'Copy to clipboard'}
                    </Button>
                  )}
                </CopyButton>
              </Group>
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
            </>
          )}
        </Paper>
      </Grid.Col>
    </Grid>
  )
}

export default DecoderComponent
