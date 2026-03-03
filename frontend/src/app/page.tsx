'use client'

import React, { FC, JSX } from 'react'
import { useSearchParams } from 'next/navigation'
import { Tabs } from '@mantine/core'
import { IconCode, IconFilePencil, IconChecklist, IconFileCertificate, IconDatabase } from '@tabler/icons-react'
import VcVpGeneratorComponent from '@/app/_components/VcVpGenerator'
import SignVcToEvcComponent from '@/app/_components/SignVcToEvc'
import DecoderComponent from '@/app/_components/Decoder'
import VpSignerComponent from '@/app/_components/VpSigner'
import EdcContainerGeneratorComponent from '@/app/_components/EdcContainerGenerator'
import { TabIds } from '@/utils/data'

const navigation: { [key in TabIds]: { title: string; icon: JSX.Element } } = {
  [TabIds.VC_VP_GENERATOR]: {
    title: 'VC & VP Generator',
    icon: <IconFilePencil size={16} />
  },
  [TabIds.VC_TO_EVC]: {
    title: 'Sign into EVC',
    icon: <IconChecklist size={16} />
  },
  [TabIds.VP_SIGNER]: {
    title: 'VP signer',
    icon: <IconFileCertificate size={16} />
  },
  [TabIds.DECODER]: {
    title: 'VP JWT Decoder',
    icon: <IconCode size={16} />
  },
  [TabIds.EDC_CONTAINER]: {
    title: 'EDC Container',
    icon: <IconDatabase size={16} />
  }
}

const defaultTabId = TabIds.VC_VP_GENERATOR

const HomePage: FC = () => {
  const searchParams = useSearchParams()
  const activeTab = searchParams.get('tab')

  const handleOnTabChange = (value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', value || defaultTabId)
    window.history.pushState(null, '', `?${params.toString()}`)
  }

  return (
    <Tabs value={activeTab || defaultTabId} onChange={handleOnTabChange}>
      <Tabs.List justify="space-between" mb={16}>
        {Object.entries(navigation).map(([key, { title, icon }]) => (
          <Tabs.Tab key={key} value={key} leftSection={icon}>
            {title}
          </Tabs.Tab>
        ))}
      </Tabs.List>

      <Tabs.Panel value={TabIds.VC_VP_GENERATOR}>
        <VcVpGeneratorComponent />
      </Tabs.Panel>

      <Tabs.Panel value={TabIds.VC_TO_EVC}>
        <SignVcToEvcComponent />
      </Tabs.Panel>

      <Tabs.Panel value={TabIds.VP_SIGNER}>
        <VpSignerComponent />
      </Tabs.Panel>

      <Tabs.Panel value={TabIds.DECODER}>
        <DecoderComponent />
      </Tabs.Panel>

      <Tabs.Panel value={TabIds.EDC_CONTAINER}>
        <EdcContainerGeneratorComponent />
      </Tabs.Panel>
    </Tabs>
  )
}

export default HomePage
