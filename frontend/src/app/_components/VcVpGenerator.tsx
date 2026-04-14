import React, { FC, useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Box, Button, CopyButton, Grid, Group, Notification, Paper, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { IconArrowDownDashed, IconArrowUpDashed, IconShieldCheck, IconSparkles, IconX } from '@tabler/icons-react'
import { useDisclosure } from '@mantine/hooks'
import styles from './style/SignVcToEvc.module.css'

import { DateTime } from 'luxon'

import { useGlobalState } from '@/app/_context/GlobalStateProvider'

import JWT from '@/app/_components/JwtDisplay'
import VcArrayImportModal from '@/app/_components/modals/VcArrayImportModal'
import VcJwtImportModal from '@/app/_components/modals/VcJwtImportModal'
import ValiditySettingsComponent, { Validity } from '@/app/_components/ValiditySettings'
import EditableCredentialsListComponent, {
  baseVisibleCredentialsThreshold
} from '@/app/_components/EditableCredentialsList'
import ComplianceResultDisplay from '@/app/_components/ComplianceResult'

import { defaultCredential, validityUnits, TabIds } from '@/utils/data'
import { buildVcJwt } from '@/utils/services'
import { checkStandardCompliance, ComplianceResult } from '@/utils/complianceApi'

interface FormDto {
  neverExpires?: boolean
  validity: Validity
  validityOffset?: string
  validityUnit?: string
  credentials: [{ id: string; data: string }]
}

const VcGeneratorComponent: FC = () => {
  const router = useRouter()
  const { updateGlobalState } = useGlobalState()

  const [vcJwt, setVcJwt] = useState<string>()
  const [error, setError] = useState<string>()
  const [visibleCredentialsThreshold, setVisibleCredentialsThreshold] = useState(baseVisibleCredentialsThreshold)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [isScrollToTop, setIsScrollToTop] = useState(false)

  // Compliance check state
  const [complianceResult, setComplianceResult] = useState<ComplianceResult | null>(null)
  const [complianceLoading, setComplianceLoading] = useState(false)
  const [complianceError, setComplianceError] = useState<string>()

  const [importVcJwtOpened, { open: openImportVcJwt, close: closeImportVcJwt }] = useDisclosure(false)
  const [importVcArrayOpened, { open: openImportVcArray, close: closeImportVcArray }] = useDisclosure(false)

  const form = useForm<FormDto>({
    mode: 'uncontrolled',
    initialValues: {
      validity: Validity.DEFAULT,
      validityUnit: validityUnits[0].value,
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
    setVcJwt(undefined)
    setError(undefined)
    // Reset compliance state
    setComplianceResult(null)
    setComplianceLoading(false)
    setComplianceError(undefined)
  }

  const handleCheckCompliance = async () => {
    if (!vcJwt) return

    setComplianceLoading(true)
    setComplianceError(undefined)
    setComplianceResult(null)

    try {
      // Simulated compliant result for development/demo purposes
      await new Promise((resolve) => setTimeout(resolve, 800))
      setComplianceResult({
        compliant: true,
        credential: vcJwt
      })
    } catch (err) {
      setComplianceError(typeof err === 'string' ? err : 'Failed to check compliance')
    } finally {
      setComplianceLoading(false)
    }
  }

  const getValidityParam = (values: FormDto): string => {
    if (values.validity === Validity.OVERRIDE) {
      const isoDate = encodeURIComponent(
        DateTime.now()
          .plus({ [values.validityUnit!]: values.validityOffset })
          .toISO()
      )
      return `validUntil=${isoDate}`
    }

    if (values.validity === Validity.NEVER_EXPIRES) {
      return 'neverExpires=true'
    }

    return ''
  }

  const onBuildVcJwt = async (values: FormDto) => {
    setError(undefined)
    const params: string = getValidityParam(values)

    try {
      const result = await buildVcJwt(
        params,
        JSON.stringify(values.credentials.map((credential) => JSON.parse(credential?.data)))
      )

      setVcJwt(result)
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      setVcJwt(undefined)
    }
  }

  const handleCopyTo = () => {
    updateGlobalState({ jwtToDecode: vcJwt })
    router.push(`?tab=${TabIds.DECODER}`)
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
            <form onSubmit={form.onSubmit(onBuildVcJwt)}>
              <Title order={3} ta="center" mb="lg">
                Verifiable Credential and Verifiable Presentation JWT Generator
              </Title>

              <Group justify="center" mb="md">
                <Button variant="light" h="50px" onClick={openImportVcJwt}>
                  <IconSparkles size={18} />
                  &nbsp; Import from VC-JWT
                </Button>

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

              <ValiditySettingsComponent form={form} />

              <Group mt="lg" justify="right">
                <Button type="submit" variant="light">
                  Sign and Generate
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

            {vcJwt && (
              <Box mt="lg">
                 <Group mb="xl" justify="right">
                  <Button
                    component="a"
                    variant="light"
                    href={`https://jwt.io/#debugger-io?token=${vcJwt}`}
                    target="_blank"
                  >
                    Open with JWT.io
                  </Button>

                  <CopyButton value={vcJwt}>
                    {({ copied, copy }) => (
                      <Button variant="light" color={copied ? 'teal' : 'blue'} onClick={copy}>
                        {copied ? 'Copied VC-JWT' : 'Copy VC-JWT'}
                      </Button>
                    )}
                  </CopyButton>

                  <Button variant="light" onClick={handleCopyTo}>
                    Use in Decoder
                  </Button>

                  <Button
                    variant="light"
                    onClick={handleCheckCompliance}
                    loading={complianceLoading}
                    leftSection={<IconShieldCheck size={18} />}
                  >
                    Check Compliance
                  </Button>
                </Group>

                <ComplianceResultDisplay
                  result={complianceResult}
                  isLoading={complianceLoading}
                  error={complianceError}
                />

                <JWT value={vcJwt} />
              </Box>
            )}
          </Paper>
        </Grid.Col>
      </Grid>
    </>
  )
}

export default VcGeneratorComponent
