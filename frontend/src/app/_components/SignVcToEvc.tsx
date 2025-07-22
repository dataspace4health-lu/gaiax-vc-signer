import React, { FC, useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

import { IconSparkles, IconX,IconArrowDownDashed, IconArrowUpDashed } from '@tabler/icons-react'
import { Box, Button, Grid, Group, CopyButton, Paper, Title, Notification } from '@mantine/core'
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
import loireCredentialsExample from '@/utils/loireExample.json'

interface FormDto {
  credentials: [{ id: string; data: string }]
}

const VcVerifierComponent: FC = () => {
  const router = useRouter()
  const { updateGlobalState } = useGlobalState()

  const [verifiedResult, setVerifiedResult] = useState<string>()
  const [error, setError] = useState<string>()
  const [visibleCredentialsThreshold, setVisibleCredentialsThreshold] = useState(baseVisibleCredentialsThreshold)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [isScrollToTop, setIsScrollToTop] = useState(false)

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

  const onUseLoireExample = useCallback(() => {
    handleFormReset()

    loireCredentialsExample.forEach((credential) => {
      form.insertListItem('credentials', {  
        id: Math.floor(Math.random() * 500).toString(),
        data: JSON.stringify(credential, null, 2)
      })
    })
  }, [handleFormReset, form])

  useEffect(() => {
    if (window.location.hash === '#gaia-x-compliance-exemple') {
      onUseLoireExample()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

    // Toggle button functionality based on scroll position (80% of the page)
    if (scrollTop + windowHeight >= documentHeight * 0.8) {
      setIsScrollToTop(true) // Change to "Scroll to Top"
    } else {
      setIsScrollToTop(false) // Change to "Scroll to Bottom"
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
        <Button
          className={styles.scrollButton}
          variant="light"
          onClick={isScrollToTop ? scrollToTop : scrollToBottom}
        >
          {
            isScrollToTop ? <IconArrowUpDashed size={18} />: <IconArrowDownDashed size={18} />
          }
        </Button>
      )}

      <Grid>
        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Paper shadow="xs" p="xl">
            <Title order={3} ta="center" mb="lg">
              Sign Verifiable Credential to Enveloped Verifiable Credential
            </Title>

            <form onSubmit={form.onSubmit(onSubmitForm)}>
              <Group justify="space-around" mb="md">
                <Button variant="light" h="50px" onClick={openImportVcJwt}>
                  <IconSparkles size={18} />
                  &nbsp; Import from VC-JWT
                </Button>

                <Button variant="light" h="50px" onClick={openImportVcArray}>
                  <IconSparkles size={18} />
                  &nbsp; Import VC array
                </Button>

                <Button variant="light" h="50px" onClick={onUseLoireExample}>
                  <IconSparkles size={18} />
                  &nbsp; Use Gaia-X Compliance Example
                </Button>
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
                <Box mt="lg">
                  <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{verifiedResult}</pre>
                </Box>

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
              </>
            )}
          </Paper>
        </Grid.Col>
      </Grid>
    </>
  )
}

export default VcVerifierComponent
