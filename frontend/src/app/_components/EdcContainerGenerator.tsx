import React, { FC, useCallback, useEffect, useState } from 'react'

import {
  Accordion,
  Box,
  Button,
  CopyButton,
  Grid,
  Group,
  Notification,
  NumberInput,
  Paper,
  TextInput,
  Title
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { IconArrowDownDashed, IconArrowUpDashed, IconSparkles, IconX } from '@tabler/icons-react'
import { useDisclosure } from '@mantine/hooks'
import styles from './style/SignVcToEvc.module.css'

import { DateTime } from 'luxon'

import VcArrayImportModal from '@/app/_components/modals/VcArrayImportModal'
import ValiditySettingsComponent, { Validity } from '@/app/_components/ValiditySettings'
import EditableCredentialsListComponent, {
  baseVisibleCredentialsThreshold
} from '@/app/_components/EditableCredentialsList'

import { defaultCredential, validityUnits } from '@/utils/data'
import { buildEdcContainer } from '@/utils/services'

interface FormDto {
  validity: Validity
  validityOffset?: string
  validityUnit?: string
  participantContextId?: string
  holderId?: string
  state?: number
  credentials: [{ id: string; data: string }]
}

const EdcContainerGeneratorComponent: FC = () => {
  const [result, setResult] = useState<string>()
  const [error, setError] = useState<string>()
  const [visibleCredentialsThreshold, setVisibleCredentialsThreshold] = useState(baseVisibleCredentialsThreshold)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [isScrollToTop, setIsScrollToTop] = useState(false)

  const [importVcArrayOpened, { open: openImportVcArray, close: closeImportVcArray }] = useDisclosure(false)

  const form = useForm<FormDto>({
    mode: 'uncontrolled',
    initialValues: {
      validity: Validity.DEFAULT,
      validityUnit: validityUnits[0].value,
      participantContextId: '',
      holderId: '',
      state: 500,
      credentials: [
        {
          id: Math.floor(Math.random() * 500).toString(),
          data: defaultCredential
        }
      ]
    }
  })

  const handleFormReset = () => {
    form.reset()
    form.removeListItem('credentials', 0)
    setVisibleCredentialsThreshold(baseVisibleCredentialsThreshold)
    setResult(undefined)
    setError(undefined)
  }

  const getValidityParam = (values: FormDto): string => {
    const params: string[] = []

    if (values.validity === Validity.OVERRIDE) {
      const isoDate = encodeURIComponent(
        DateTime.now()
          .plus({ [values.validityUnit!]: values.validityOffset })
          .toISO()
      )
      params.push(`validUntil=${isoDate}`)
    } else if (values.validity === Validity.NEVER_EXPIRES) {
      params.push('neverExpires=true')
    }

    if (values.participantContextId?.trim()) {
      params.push(`participantContextId=${encodeURIComponent(values.participantContextId.trim())}`)
    }
    if (values.holderId?.trim()) {
      params.push(`holderId=${encodeURIComponent(values.holderId.trim())}`)
    }
    if (values.state !== undefined && values.state !== null) {
      params.push(`state=${values.state}`)
    }

    return params.join('&')
  }

  const onSubmitForm = async (values: FormDto) => {
    setError(undefined)
    const params: string = getValidityParam(values)

    try {
      const containers = await buildEdcContainer(
        params,
        JSON.stringify(values.credentials.map((credential) => JSON.parse(credential?.data)))
      )

      setResult(JSON.stringify(containers, null, 2))
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      setResult(undefined)
    }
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

  return (
    <>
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
              EDC Verifiable Credential Container
            </Title>

            <form onSubmit={form.onSubmit(onSubmitForm)}>
              <Group justify="center" mb="md">
                <Button variant="light" h="50px" onClick={openImportVcArray}>
                  <IconSparkles size={18} />
                  &nbsp; Import VC array
                </Button>
              </Group>

              <EditableCredentialsListComponent
                form={form}
                defaultCredential={defaultCredential}
                visibleThreshold={visibleCredentialsThreshold}
                setVisibleThreshold={updateVisibleCredentialsThreshold}
              />

              <Box mt="lg">
                <ValiditySettingsComponent form={form} />
              </Box>

              <Accordion variant="contained" mt="lg">
                <Accordion.Item value="metadata">
                  <Accordion.Control>Advanced Metadata (Optional Overrides)</Accordion.Control>
                  <Accordion.Panel>
                    <TextInput
                      label="Participant Context ID"
                      description="Defaults to the VC holder DID if left empty"
                      placeholder="did:web:example.com"
                      key={form.key('participantContextId')}
                      {...form.getInputProps('participantContextId')}
                      mb="md"
                    />
                    <TextInput
                      label="Holder ID"
                      description="Defaults to credentialSubject.id or holder DID if left empty"
                      placeholder="did:web:example.com"
                      key={form.key('holderId')}
                      {...form.getInputProps('holderId')}
                      mb="md"
                    />
                    <NumberInput
                      label="State"
                      description="EDC credential state code (default: 500)"
                      min={0}
                      key={form.key('state')}
                      {...form.getInputProps('state')}
                    />
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion>

              <Group mt="lg" justify="right">
                <Button type="submit" variant="light">
                  Generate EDC Container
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

            {result && (
              <>
                <Group mt="xl" justify="right">
                  <CopyButton value={result}>
                    {({ copied, copy }) => (
                      <Button variant="light" color={copied ? 'teal' : 'blue'} onClick={copy}>
                        {copied ? 'Copied' : 'Copy to clipboard'}
                      </Button>
                    )}
                  </CopyButton>
                </Group>
                <Box mt="lg">
                  <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{result}</pre>
                </Box>
              </>
            )}
          </Paper>
        </Grid.Col>
      </Grid>
    </>
  )
}

export default EdcContainerGeneratorComponent
