import Button from './Button'

export default {
  title: 'UI/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'ghost', 'outline', 'glass', 'neon'],
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    loading: {
      control: 'boolean',
    },
    disabled: {
      control: 'boolean',
    },
    fullWidth: {
      control: 'boolean',
    },
    iconPosition: {
      control: 'select',
      options: ['left', 'right'],
    },
  },
}

export const Primary = {
  args: {
    variant: 'primary',
    children: 'Primary Button',
  },
}

export const Secondary = {
  args: {
    variant: 'secondary',
    children: 'Secondary Button',
  },
}

export const Success = {
  args: {
    variant: 'success',
    children: 'Success Button',
  },
}

export const Danger = {
  args: {
    variant: 'danger',
    children: 'Danger Button',
  },
}

export const Neon = {
  args: {
    variant: 'neon',
    children: 'Neon Button',
  },
}

export const Sizes = {
  args: {
    children: 'Button',
  },
  render: (args) => (
    <div className="flex gap-4 items-end">
      <Button {...args} size="xs">XS</Button>
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
      <Button {...args} size="xl">XL</Button>
    </div>
  ),
}

export const Loading = {
  args: {
    loading: true,
    children: 'Loading...',
  },
}

export const Disabled = {
  args: {
    disabled: true,
    children: 'Disabled',
  },
}

export const FullWidth = {
  args: {
    fullWidth: true,
    children: 'Full Width Button',
  },
}
