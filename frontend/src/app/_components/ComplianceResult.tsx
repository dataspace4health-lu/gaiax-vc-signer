'use client'

import React, { FC } from 'react'
import { Alert, Box, Button, CopyButton, Group, Loader, Paper, Text, Collapse, Code } from '@mantine/core'
import { IconCheck, IconX, IconChevronDown, IconChevronUp, IconShieldCheck, IconShieldX } from '@tabler/icons-react'
import { useDisclosure } from '@mantine/hooks'
import { ComplianceResult } from '@/utils/complianceApi'

interface ComplianceResultDisplayProps {
  result: ComplianceResult | null
  isLoading: boolean
  error?: string
}

const ComplianceResultDisplay: FC<ComplianceResultDisplayProps> = ({ result, isLoading, error }) => {
  const [showCredential, { toggle: toggleCredential }] = useDisclosure(false)

  if (isLoading) {
    return (
      <Paper shadow="xs" p="md" mt="md" withBorder>
        <Group justify="center" gap="sm">
          <Loader size="sm" />
          <Text size="sm">Checking Gaia-X compliance...</Text>
        </Group>
      </Paper>
    )
  }

  if (error) {
    return (
      <Alert
        variant="light"
        color="red"
        title="Compliance Check Error"
        icon={<IconX size={16} />}
        mt="md"
      >
        {error}
      </Alert>
    )
  }

  if (!result) {
    return null
  }

  if (result.compliant) {
    return (
      <Paper shadow="xs" p="md" mt="md" withBorder style={{ borderColor: 'var(--mantine-color-green-6)' }}>
        <Group gap="sm" mb="sm">
          <IconShieldCheck size={24} color="var(--mantine-color-green-6)" />
          <Text fw={600} c="green">Gaia-X Compliant</Text>
        </Group>
        
        <Text size="sm" c="dimmed" mb="md">
          Your Verifiable Presentation passed the Gaia-X standard compliance check.
        </Text>

        {result.credential && (
          <>
            <Group gap="sm" mb="sm">
              <Button
                variant="subtle"
                size="xs"
                onClick={toggleCredential}
                rightSection={showCredential ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
              >
                {showCredential ? 'Hide' : 'Show'} Compliance Credential
              </Button>

              <CopyButton value={result.credential}>
                {({ copied, copy }) => (
                  <Button
                    variant="light"
                    size="xs"
                    color={copied ? 'teal' : 'blue'}
                    onClick={copy}
                    leftSection={copied ? <IconCheck size={14} /> : null}
                  >
                    {copied ? 'Copied!' : 'Copy Credential JWT'}
                  </Button>
                )}
              </CopyButton>
            </Group>

            <Collapse in={showCredential}>
              <Box
                style={{
                  backgroundColor: 'var(--mantine-color-dark-7)',
                  borderRadius: 'var(--mantine-radius-sm)',
                  padding: 'var(--mantine-spacing-sm)',
                  overflow: 'auto',
                  maxHeight: '200px'
                }}
              >
                <Code block style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                  {result.credential}
                </Code>
              </Box>
            </Collapse>
          </>
        )}
      </Paper>
    )
  }

  // Not compliant
  return (
    <Paper shadow="xs" p="md" mt="md" withBorder style={{ borderColor: 'var(--mantine-color-red-6)' }}>
      <Group gap="sm" mb="sm">
        <IconShieldX size={24} color="var(--mantine-color-red-6)" />
        <Text fw={600} c="red">Not Gaia-X Compliant</Text>
      </Group>
      
      <Text size="sm" c="dimmed" mb="md">
        Your Verifiable Presentation did not pass the Gaia-X standard compliance check.
      </Text>

      {result.errors && result.errors.length > 0 && (
        <Alert
          variant="light"
          color="red"
          title="Compliance Errors"
          icon={<IconX size={16} />}
        >
          <Box component="ul" style={{ margin: 0, paddingLeft: '1.2rem' }}>
            {result.errors.map((err, index) => (
              <li key={index}>
                <Text size="sm">{err}</Text>
              </li>
            ))}
          </Box>
        </Alert>
      )}
    </Paper>
  )
}

export default ComplianceResultDisplay
