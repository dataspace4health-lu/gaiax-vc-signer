import React, { FC, useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import { IconSparkles, IconX, IconArrowDownDashed, IconArrowUpDashed } from '@tabler/icons-react'
import { Box, Button, Grid, Group, CopyButton, Paper, Title, Notification, Select } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useDisclosure } from '@mantine/hooks'
import styles from './style/SignVcToEvc.module.css'

import { useGlobalState } from '@/app/_context/GlobalStateProvider'

import VcArrayImportModal from '@/app/_components/modals/VcArrayImportModal'
import VcJwtImportModal from '@/app/_components/modals/VcJwtImportModal'
import EditableCredentialsListComponent, {
  baseVisibleCredentialsThreshold
} from '@/app/_components/EditableCredentialsList'

import { defaultCredential, TabIds } from '@/utils/data'
import { verifyVc } from '@/utils/services'
import loireCredentialsExampleForLevel1 from '@/utils/loireExampleLevel1.json'
import loireCredentialsExampleForLevel2 from '@/utils/loireExampleLevel2.json'
import loireCredentialsExampleForLevel3 from '@/utils/loireExampleLevel3.json'
import participanExample from '@/utils/participantExample.json'

interface FormDto {
  credentials: [{ id: string; data: string }]
}

const VcVerifierComponent: FC = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { updateGlobalState } = useGlobalState()

  const UNSIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION = 'Unsigned Participant Verifiable Presentation Example'
  const UNSIGNED_VP_FOR_STANDARD_COMPLIANCE = 'Unsigned Standard Compliance Verifiable Presentation Example'
  const UNSIGNED_VP_FOR_LEVEL_1 = 'Unsigned Level 1 Verifiable Presentation Example'
  const UNSIGNED_VP_FOR_LEVEL_2 = 'Unsigned Level 2 Verifiable Presentation Example'
  const UNSIGNED_VP_FOR_LEVEL_3 = 'Unsigned Level 3 Verifiable Presentation Example'

  const [verifiedResult, setVerifiedResult] = useState<string>()
  const [error, setError] = useState<string>()
  const [visibleCredentialsThreshold, setVisibleCredentialsThreshold] = useState(baseVisibleCredentialsThreshold)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [isScrollToTop, setIsScrollToTop] = useState(false)
  const [selectedExample, setSelectedExample] = useState<string | null>(null)

  const [importVcJwtOpened, { open: openImportVcJwt, close: closeImportVcJwt }] = useDisclosure(false)
  const [importVcArrayOpened, { open: openImportVcArray, close: closeImportVcArray }] = useDisclosure(false)

  const form = useForm<FormDto>({
    mode: 'uncontrolled',
    initialValues: {
      credentials: [
        {
          id: Math.floor(Math.random() * 500).toString(),
          data: defaultCredential
        }
      ]
    }
  })

  const handleFormReset = useCallback(() => {
    form.reset()
    form.removeListItem('credentials', 0)
    setVisibleCredentialsThreshold(baseVisibleCredentialsThreshold)
    setVerifiedResult(undefined)
    setError(undefined)
  }, [form])

  const onUseLoireExampleForLevel1 = useCallback(() => {
    handleFormReset()

    for (const credential of loireCredentialsExampleForLevel1) {
      form.insertListItem('credentials', {
        id: Math.floor(Math.random() * 500).toString(),
        data: JSON.stringify(credential, null, 2)
      })
    }
  }, [handleFormReset, form])
  const onUseParticipantVPExample = useCallback(async () => {
    handleFormReset()
    for (const credential of participanExample) {
      form.insertListItem('credentials', {
        id: Math.floor(Math.random() * 500).toString(),
        data: JSON.stringify(credential, null, 2)
      })
    }
  }, [handleFormReset, form])

  const onUseLoireExampleForLevel2 = useCallback(() => {
    handleFormReset()

    for (const credential of loireCredentialsExampleForLevel2) {
      form.insertListItem('credentials', {
        id: Math.floor(Math.random() * 500).toString(),
        data: JSON.stringify(credential, null, 2)
      })
    }
  }, [handleFormReset, form])

  const onUseLoireExampleForLevel3 = useCallback(() => {
    handleFormReset()

    for (const credential of loireCredentialsExampleForLevel3) {
      form.insertListItem('credentials', {
        id: Math.floor(Math.random() * 500).toString(),
        data: JSON.stringify(credential, null, 2)
      })
    }
  }, [handleFormReset, form])

  useEffect(() => {
    const exampleParam = searchParams.get('example')
    if (exampleParam) {
      const lowerExample = exampleParam.toLowerCase()
      if (lowerExample === 'sc') {
        setSelectedExample(UNSIGNED_VP_FOR_STANDARD_COMPLIANCE)
        onUseLoireExampleForLevel1()
      } 
      else if (lowerExample === 'l1') {
        setSelectedExample(UNSIGNED_VP_FOR_LEVEL_1)
        onUseLoireExampleForLevel1()
      }
      else if (lowerExample === 'l2') {
        setSelectedExample(UNSIGNED_VP_FOR_LEVEL_2)
        onUseLoireExampleForLevel2()
      } else if (lowerExample === 'l3') {
        setSelectedExample(UNSIGNED_VP_FOR_LEVEL_3)
        onUseLoireExampleForLevel3()
      } else {
        setSelectedExample(UNSIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION)
        onUseParticipantVPExample()
      }
    } else if (window.location.hash === '#gaia-x-compliance-Example') {
      onUseLoireExampleForLevel1()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const onSubmitForm = async (values: FormDto) => {
    setError(undefined)

    try {
      const result = await verifyVc(
        JSON.stringify(values.credentials.map((credential) => JSON.parse(credential?.data)))
      )

      if (result.length) {
        setVerifiedResult(JSON.stringify(result, null, 2))
      }
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      setVerifiedResult(undefined)
    }
  }

  const handleCopyTo = () => {
    updateGlobalState({ verifiedCredentials: verifiedResult })
    router.push(`?tab=${TabIds.VP_SIGNER}`)
  }

  const updateVisibleCredentialsThreshold = (n: number) => setVisibleCredentialsThreshold(n)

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

  const handleSelectChange = async (value: string | null) => {
    setError(undefined)
    setSelectedExample(value)

    switch (value) {
      case UNSIGNED_VP_FOR_LEVEL_1:
      case UNSIGNED_VP_FOR_STANDARD_COMPLIANCE:
        try {
          onUseLoireExampleForLevel1()
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
        }
        break

      case UNSIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION:
        try {
          await onUseParticipantVPExample()
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
        }
        break

      case UNSIGNED_VP_FOR_LEVEL_2:
        try {
          onUseLoireExampleForLevel2()
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
        }
        break

      case UNSIGNED_VP_FOR_LEVEL_3:
        try {
          onUseLoireExampleForLevel3()
        } catch (error) {
          setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
        }
        break

      default:
        setError('Invalid selection')
        break
    }
  }

  return (
    <>
      <VcJwtImportModal opened={importVcJwtOpened} onClose={closeImportVcJwt} resetForm={handleFormReset} form={form} />
      <VcArrayImportModal
        opened={importVcArrayOpened}
        onClose={closeImportVcArray}
        resetForm={handleFormReset}
        form={form}
      />

      {showScrollButton && (
        <Button className={styles.scrollButton} variant="light" onClick={isScrollToTop ? scrollToTop : scrollToBottom}>
          {isScrollToTop ? <IconArrowUpDashed size={18} /> : <IconArrowDownDashed size={18} />}
        </Button>
      )}

      <Grid>
        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Paper shadow="xs" p="xl">
            <Title order={3} ta="center" mb="lg">
              Sign Verifiable Credential to Enveloped Verifiable Credential
            </Title>

            <form onSubmit={form.onSubmit(onSubmitForm)}>
              <Group justify="center" mb="md">
                <Button variant="light" h="50px" onClick={openImportVcJwt}>
                  <IconSparkles size={18} />
                  &nbsp; Import from VC-JWT
                </Button>

                <Button variant="light" h="50px" onClick={openImportVcArray}>
                  <IconSparkles size={18} />
                  &nbsp; Import VC array
                </Button>

                <Select
                  placeholder="Unsigned Verifiable Presentation Examples"
                  value={selectedExample}
                  data={[
                    { value: UNSIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION, label: UNSIGNED_PARTICIPANT_VERIFIABLE_PRESENTATION },
                    { value: UNSIGNED_VP_FOR_STANDARD_COMPLIANCE, label: UNSIGNED_VP_FOR_STANDARD_COMPLIANCE },
                    { value: UNSIGNED_VP_FOR_LEVEL_1, label: UNSIGNED_VP_FOR_LEVEL_1 },
                    { value: UNSIGNED_VP_FOR_LEVEL_2, label: UNSIGNED_VP_FOR_LEVEL_2 },
                    { value: UNSIGNED_VP_FOR_LEVEL_3, label: UNSIGNED_VP_FOR_LEVEL_3 }
                  ]}
                  onChange={handleSelectChange}
                  w="50%"
                />
              </Group>

              <EditableCredentialsListComponent
                form={form}
                defaultCredential={defaultCredential}
                visibleThreshold={visibleCredentialsThreshold}
                setVisibleThreshold={updateVisibleCredentialsThreshold}
              />

              <Group mt="lg" justify="right">
                <Button type="submit" variant="light">
                  Sign
                </Button>
              </Group>
            </form>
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

            {verifiedResult && (
              <>
                <Group mt="xl" justify="right">
                  <CopyButton value={verifiedResult}>
                    {({ copied, copy }) => (
                      <Button variant="light" color={copied ? 'teal' : 'blue'} onClick={copy}>
                        {copied ? 'Copied' : 'Copy to clipboard'}
                      </Button>
                    )}
                  </CopyButton>

                  <Button variant="light" onClick={handleCopyTo}>
                    Use in VP Signer
                  </Button>
                </Group>
                <Box mt="lg">
                  <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{verifiedResult}</pre>
                </Box>
              </>
            )}
          </Paper>
        </Grid.Col>
      </Grid>
    </>
  )
}

export default VcVerifierComponent
