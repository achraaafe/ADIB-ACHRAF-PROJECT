import Card from './Card'

export default {
  title: 'UI/Card',
  component: Card,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'primary', 'success', 'danger', 'warning', 'info', 'glass', 'neon', 'cyber', 'solid', 'elevated'],
    },
    hover: {
      control: 'boolean',
    },
    gradient: {
      control: 'boolean',
    },
    glow: {
      control: 'boolean',
    },
  },
}

export const Default = {
  args: {
    variant: 'default',
    children: (
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-2">Default Card</h3>
        <p className="text-gray-400">This is a default card with glassmorphism effect.</p>
      </div>
    ),
  },
}

export const Primary = {
  args: {
    variant: 'primary',
    children: (
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-2">Primary Card</h3>
        <p className="text-gray-400">This is a primary card with orange accent.</p>
      </div>
    ),
  },
}

export const Neon = {
  args: {
    variant: 'neon',
    glow: true,
    children: (
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-2">Neon Card</h3>
        <p className="text-gray-400">This is a neon card with glowing effect.</p>
      </div>
    ),
  },
}

export const Cyber = {
  args: {
    variant: 'cyber',
    glow: true,
    children: (
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-2">Cyber Card</h3>
        <p className="text-gray-400">This is a cyber card with futuristic design.</p>
      </div>
    ),
  },
}

export const Gradient = {
  args: {
    variant: 'primary',
    gradient: true,
    children: (
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-2">Gradient Card</h3>
        <p className="text-gray-400">This is a card with gradient background.</p>
      </div>
    ),
  },
}

export const Interactive = {
  args: {
    variant: 'default',
    hover: true,
    onClick: () => console.log('Card clicked'),
    children: (
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-2">Interactive Card</h3>
        <p className="text-gray-400">Click this card to see the interaction effect.</p>
      </div>
    ),
  },
}
