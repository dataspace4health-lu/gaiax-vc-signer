import { Group, NumberInput, Radio, Select } from '@mantine/core'
import React from 'react'
import { validityUnits } from '@/utils/data'
import { UseFormReturnType } from '@mantine/form'

export enum Validity {
  DEFAULT = 'default',
  OVERRIDE = 'override',
  NEVER_EXPIRES = 'neverExpires'
}

const ValiditySettingsComponent = (props: { form: UseFormReturnType<any> }) => {
  return (
    <>
      <Radio.Group
        name="validity"
        label="VC/VP Validity"
        key={props.form.key('validity')}
        {...props.form.getInputProps('validity')}
      >
        <Group mt="lg">
          <Radio
            label="Default"
            description="Default value set in the backend"
            variant="outline"
            value={Validity.DEFAULT}
          />
        </Group>
        <Group mt="lg">
          <Radio
            label="Override Validity"
            description="Overrides the default validUntil property value"
            variant="outline"
            value={Validity.OVERRIDE}
          />
          <NumberInput
            placeholder="Validity"
            min={1}
            key={props.form.key('validityOffset')}
            w="100"
            {...props.form.getInputProps('validityOffset')}
          />
          <Select
            data={validityUnits}
            key={props.form.key('validityUnit')}
            w="150"
            {...props.form.getInputProps('validityUnit')}
          />
        </Group>
        <Group mt="lg">
          <Radio
            label="Never Expires"
            description="Doesn't set a validUntil property"
            variant="outline"
            value={Validity.NEVER_EXPIRES}
          />
        </Group>
      </Radio.Group>
    </>
  )
}

export default ValiditySettingsComponent
