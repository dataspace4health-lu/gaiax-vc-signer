'use client'

import React, { FC, useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './style/SignVcToEvc.module.css'

import { Box, Button, Grid, Group, CopyButton, Paper, Title, Notification } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useDisclosure } from '@mantine/hooks'
import { IconArrowDownDashed, IconArrowUpDashed, IconSparkles, IconX } from '@tabler/icons-react'

import { useGlobalState } from '@/app/_context/GlobalStateProvider'

import VcArrayImportModal from '@/app/_components/modals/VcArrayImportModal'
import JwtDisplayComponent from '@/app/_components/JwtDisplay'
import EditableCredentialsListComponent, {
  baseVisibleCredentialsThreshold
} from '@/app/_components/EditableCredentialsList'

import { generateVerifiablePresentation } from '@/utils/services'
import { defaultVp, TabIds } from '@/utils/data'

interface FormDto {
  credentials: [{ id: string; data: string }]
}

const VpGeneratorComponent: FC = () => {
  const router = useRouter()
  const { globalState, updateGlobalState } = useGlobalState()

  const [generatedResult, setGeneratedResult] = useState<string>()
  const [error, setError] = useState<string>()
  const [visibleCredentialsThreshold, setVisibleCredentialsThreshold] = useState(baseVisibleCredentialsThreshold)

  const [importVcArrayOpened, { open: openImportVcArray, close: closeImportVcArray }] = useDisclosure(false)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [isScrollToTop, setIsScrollToTop] = useState(false)

  useEffect(() => {
    if (globalState?.verifiedCredentials) {
      const data: JSON[] = JSON.parse(globalState.verifiedCredentials)

      handleFormReset()

      data.forEach((credential) => {
        form.insertListItem('credentials', {
          id: Math.floor(Math.random() * 500).toString(),
          data: JSON.stringify(credential, null, 2)
        })
      })

      setError(undefined)
      updateGlobalState({ verifiedCredentials: null })
    }
  }, [globalState])

  const form = useForm<FormDto>({
    mode: 'uncontrolled',
    initialValues: {
      credentials: [
        {
          id: Math.floor(Math.random() * 500).toString(),
          data: defaultVp
        }
      ]
    }
  })

  const handleFormReset = () => {
    form.reset()
    form.removeListItem('credentials', 0)
    setVisibleCredentialsThreshold(baseVisibleCredentialsThreshold)
    setGeneratedResult(undefined)
    setError(undefined)
  }

  const onSubmitForm = async (values: FormDto) => {
    setError(undefined)

    try {
      const result = await generateVerifiablePresentation(
        JSON.stringify(values.credentials.map((credential) => JSON.parse(credential?.data)))
      )

      if (result.length) {
        setGeneratedResult(result)
      }
    } catch (error) {
      setError(typeof error === 'string' ? error : 'Something went wrong, please check and try again')
      setGeneratedResult(undefined)
    }
  }

  const handleCopyTo = () => {
    updateGlobalState({ jwtToDecode: generatedResult })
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
      <VcArrayImportModal
        type="EVC"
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
              Sign a Verifiable Presentation
            </Title>

            <form onSubmit={form.onSubmit(onSubmitForm)}>
              <Group justify="space-around" mb="md">
                <Button variant="light" h="50px" onClick={openImportVcArray}>
                  <IconSparkles size={18} />
                  &nbsp; Import EVC array
                </Button>
              </Group>

              <EditableCredentialsListComponent
                form={form}
                defaultCredential={defaultVp}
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

            {generatedResult && (
              <>
                <Group mt="xl" justify="right">
                  <CopyButton value={generatedResult}>
                    {({ copied, copy }) => (
                      <Button variant="light" color={copied ? 'teal' : 'blue'} onClick={copy}>
                        {copied ? 'Copied' : 'Copy to clipboard'}
                      </Button>
                    )}
                  </CopyButton>

                  <Button variant="light" onClick={handleCopyTo}>
                    Use in Decoder
                  </Button>
                </Group>
                <Box mt="lg">
                  <JwtDisplayComponent value={generatedResult} />
                </Box>
              </>
            )}
          </Paper>
        </Grid.Col>
      </Grid>
    </>
  )
}

export default VpGeneratorComponent
