'use client'

import React, { FC, useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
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
import { IconArrowDownDashed, IconArrowUpDashed, IconShieldCheck, IconSparkles, IconX } from '@tabler/icons-react'

import { useGlobalState } from '@/app/_context/GlobalStateProvider'
import ComplianceResultDisplay from '@/app/_components/ComplianceResult'

import { decode, generateVerifiablePresentation, verifyVc } from '@/utils/services'
import { checkStandardCompliance, ComplianceResult } from '@/utils/complianceApi'
import participanExample from '@/utils/participantExample.json'
import loireCredentialsExampleForLevel1 from '@/utils/loireExampleLevel1.json'
import loireCredentialsExampleForLevel2 from '@/utils/loireExampleLevel2.json'
import loireCredentialsExampleForLevel3 from '@/utils/loireExampleLevel3.json'

const DecoderComponent: FC = () => {
  const searchParams = useSearchParams()
  const { globalState, updateGlobalState } = useGlobalState()

  const [jwtValue, setJwtValue] = useState<string>('')
  const [vpExampleValue, setVPExampleValue] = useState<string>('')
  const [decoderAreaValue, setDecoderAreaValue] = useState<boolean>(true)
  const [error, setError] = useState<string>()
  const [vcArray, setVcArray] = useState<JSON[]>([])
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [isScrollToTop, setIsScrollToTop] = useState(false)
  const [selectedExample, setSelectedExample] = useState<string | null>(null)

  // Compliance check state
  const [complianceResult, setComplianceResult] = useState<ComplianceResult | null>(null)
  const [complianceLoading, setComplianceLoading] = useState(false)
  const [complianceError, setComplianceError] = useState<string>()

  const SIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION = 'Signed Participant Verifiable Presentation Example'
  const SIGNED_VP_FOR_STANDARD_COMPLIANCE = 'Signed Standard Compliance Verifiable Presentation Example'
  const SIGNED_VP_FOR_LEVEL_1 = 'Signed Level 1 Verifiable Presentation Example'
  const SIGNED_VP_FOR_LEVEL_2 = 'Signed Level 2 Verifiable Presentation Example'
  const SIGNED_VP_FOR_LEVEL_3 = 'Signed Level 3 Verifiable Presentation Example'
  const onDecode = async (value: string) => {
    setError(undefined)
    // Reset compliance state when decoding a new VP
    setComplianceResult(null)
    setComplianceError(undefined)
    try {
      const result = await decode(value)
      setVcArray(result)
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      setVcArray([])
    }
  }

  const handleCheckCompliance = async (vpJwt: string) => {
    if (!vpJwt) return

    setComplianceLoading(true)
    setComplianceError(undefined)
    setComplianceResult(null)

    try {
      const result = await checkStandardCompliance(vpJwt)
      setComplianceResult(result)
    } catch (err) {
      setComplianceError(typeof err === 'string' ? err : 'Failed to check compliance')
    } finally {
      setComplianceLoading(false)
    }
  }

  const onDisplayDecoderArea = () => {
    setError(undefined)
    setDecoderAreaValue(true)
  }

  const signVCExample = async (vcJson: any): Promise<string> => {
    try {
      const result = await verifyVc(JSON.stringify(vcJson))
      return generateVerifiablePresentation(JSON.stringify(result)) ?? ''
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      throw error
    }
  }

  const handleSelectChange = async (value: string | null) => {
    setError(undefined)
    setDecoderAreaValue(false)
    setSelectedExample(value)
    switch (value) {
      case SIGNED_VP_FOR_LEVEL_1:
      case SIGNED_VP_FOR_STANDARD_COMPLIANCE:
        try {
          const signedStandardComplianceVPExample = await signVCExample(loireCredentialsExampleForLevel1)
          setVPExampleValue(signedStandardComplianceVPExample)
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
          setVcArray([])
        }
        break

      case SIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION:
        try {
          const signedParticipantVPExample = await signVCExample(participanExample)
          setVPExampleValue(signedParticipantVPExample)
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
          setVcArray([])
        }
        break

      case SIGNED_VP_FOR_LEVEL_2:
        try {
          const signedLevel2VPExample = await signVCExample(loireCredentialsExampleForLevel2)
          setVPExampleValue(signedLevel2VPExample)
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
          setVcArray([])
        }
        break

      case SIGNED_VP_FOR_LEVEL_3:
        try {
          const signedLevel3VPExample = await signVCExample(loireCredentialsExampleForLevel3)
          setVPExampleValue(signedLevel3VPExample)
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
    const exampleParam = searchParams.get('example')
    if (exampleParam) {
      const lowerExample = exampleParam.toLowerCase()
      if (lowerExample === 'sc') {
        setSelectedExample(SIGNED_VP_FOR_STANDARD_COMPLIANCE)
        handleSelectChange(SIGNED_VP_FOR_STANDARD_COMPLIANCE)
      } else if (lowerExample === 'l1') {
        setSelectedExample(SIGNED_VP_FOR_LEVEL_1)
        handleSelectChange(SIGNED_VP_FOR_LEVEL_1)
      } else if (lowerExample === 'l2') {
        setSelectedExample(SIGNED_VP_FOR_LEVEL_2)
        handleSelectChange(SIGNED_VP_FOR_LEVEL_2)
      } else if (lowerExample === 'l3') {
        setSelectedExample(SIGNED_VP_FOR_LEVEL_3)
        handleSelectChange(SIGNED_VP_FOR_LEVEL_3)
      } else {
        setSelectedExample(SIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION)
        handleSelectChange(SIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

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
              value={selectedExample}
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
                <Button
                  onClick={() => handleCheckCompliance(jwtValue)}
                  disabled={jwtValue === ''}
                  variant="light"
                  loading={complianceLoading}
                  leftSection={<IconShieldCheck size={18} />}
                >
                  Check Compliance
                </Button>
                <Button onClick={() => onDecode(jwtValue)} disabled={jwtValue === ''} variant="light">
                  Decode
                </Button>
              </Group>
            </>
          )}

          {!decoderAreaValue && (
            <>
              <Textarea rows={25} w="100%" value={vpExampleValue} readOnly />
              <Group mt="lg" justify="right">
                <Button onClick={() => navigator.clipboard.writeText(vpExampleValue)} variant="light">
                  Copy to Clipboard
                </Button>
                <Button
                  onClick={() => handleCheckCompliance(vpExampleValue)}
                  disabled={vpExampleValue === ''}
                  variant="light"
                  loading={complianceLoading}
                  leftSection={<IconShieldCheck size={18} />}
                >
                  Check Compliance
                </Button>
                <Button onClick={() => onDecode(vpExampleValue)} disabled={vpExampleValue === ''} variant="light">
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

          <ComplianceResultDisplay
            result={complianceResult}
            isLoading={complianceLoading}
            error={complianceError}
          />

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
