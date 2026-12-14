import React, { useMemo, useState } from 'react'
import {
  ColorPicker as AriaColorPicker,
  DialogTrigger,
  Button,
  Popover,
  Dialog,
  ColorSwatch,
  ColorWheel,
  ColorWheelTrack,
  ColorThumb,
  ColorField,
  Input,
  Label,
  Radio,
  RadioGroup,
} from 'react-aria-components'
import { motion } from 'framer-motion'
import { THEME_VARIANTS, buildScheme, roleHex, randomSeedColor } from '@/utils/dynamicTheme'

const MotionButton = motion(Button)

const WHEEL_SIZE = 176
const WHEEL_THICKNESS = 22

// Primary / secondary / tertiary for a seed under one scheme variant.
const useVariantPreviews = (hex, darkMode) => useMemo(() => (
  THEME_VARIANTS.reduce((acc, v) => {
    const scheme = buildScheme(hex, v.id, darkMode)
    acc[v.id] = ['primary', 'secondary', 'tertiary'].map((role) => roleHex(scheme, role))
    return acc
  }, {})
), [hex, darkMode])

const ColorPicker = ({ currentColor, setCurrentColor, isCustom, variant, setVariant, darkMode }) => {

  const [open, setOpen] = useState(false)
  const [rolls, setRolls] = useState(0)
  const previews = useVariantPreviews(currentColor, darkMode)

  const handleChange = (newColor) => {
    setCurrentColor(newColor.toString('hex'))
  }

  const shuffle = () => {
    setCurrentColor(randomSeedColor(currentColor))
    setRolls((n) => n + 1)
  }

  return(
    <AriaColorPicker value={currentColor} onChange={handleChange}>
      <DialogTrigger isOpen={open} onOpenChange={setOpen}>
        <MotionButton
          aria-label="Customize theme"
          className="transition relative z-10 theme-item bg-themeInverseSurface text-themeInverseOnSurface text-2xl active:scale-95"
          style={isCustom ? { background: currentColor, color: '#fff' } : undefined}
          animate={{ scale: open ? 1.2 : 1 }}
          whileHover={{ scale: 1.1 }}
          transition={{ type: 'spring', duration: 0.12, bounce: 0.25 }}
        >
          <motion.svg
            xmlns="http://www.w3.org/2000/svg"
            height="24px"
            viewBox="0 -960 960 960"
            width="24px"
            fill="currentColor"
            className={isCustom ? 'drop-shadow' : undefined}
            animate={{ rotate: open ? -45 : 0 }}
            transition={{ type: 'spring', duration: 0.1, bounce: 0.25 }}
          >
            <path d="M440-440H240q-17 0-28.5-11.5T200-480q0-17 11.5-28.5T240-520h200v-200q0-17 11.5-28.5T480-760q17 0 28.5 11.5T520-720v200h200q17 0 28.5 11.5T760-480q0 17-11.5 28.5T720-440H520v200q0 17-11.5 28.5T480-200q-17 0-28.5-11.5T440-240v-200Z"/>
          </motion.svg>
        </MotionButton>
        <Popover placement="bottom" offset={12} className="cp-popover z-30">
          <Dialog aria-label="Customize theme" className="flex w-64 flex-col gap-4 rounded-2xl border border-themeOutlineVariant bg-themeSurface p-4 shadow-xl outline-none">

            <div className="relative mx-auto" style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
              <ColorWheel
                aria-label="Hue"
                outerRadius={WHEEL_SIZE / 2}
                innerRadius={WHEEL_SIZE / 2 - WHEEL_THICKNESS}
              >
                <ColorWheelTrack />
                <ColorThumb className="h-6 w-6 rounded-full border-2 border-white shadow ring-1 ring-black/20 cursor-grab transition-transform data-[dragging]:scale-110 data-[dragging]:cursor-grabbing data-[focus-visible]:ring-4 data-[focus-visible]:ring-themeOutline" />
              </ColorWheel>

              {/* Live preview of the resulting theme in the hole of the wheel */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 m-auto flex flex-col items-center justify-center gap-2 rounded-full bg-themePrimaryContainer text-themeOnPrimaryContainer transition-colors"
                style={{ width: WHEEL_SIZE - WHEEL_THICKNESS * 2 - 16, height: WHEEL_SIZE - WHEEL_THICKNESS * 2 - 16 }}
              >
                <span className="font-serif text-3xl leading-none">Aa</span>
                <span className="flex -space-x-1">
                  {previews[variant].map((c, i) => (
                    <span key={i} className="h-4 w-4 rounded-full ring-2 ring-[var(--md-sys-color-primary-container)]" style={{ background: c }} />
                  ))}
                </span>
              </div>
            </div>

            <RadioGroup
              aria-label="Theme style"
              value={variant}
              onChange={setVariant}
              className="flex flex-col gap-1"
            >
              {THEME_VARIANTS.map((v) => (
                <Radio
                  key={v.id}
                  value={v.id}
                  className="group flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-themeOnSurface outline-none transition hover:bg-themeSurfaceVariant data-[selected]:bg-themeSecondaryContainer data-[selected]:text-themeOnSecondaryContainer data-[focus-visible]:ring-2 data-[focus-visible]:ring-themeOutline"
                >
                  <span className="flex -space-x-1.5">
                    {previews[v.id].map((c, i) => (
                      <motion.span
                        key={i}
                        className="h-4 w-4 rounded-full ring-2 ring-[var(--md-sys-color-surface)] group-data-[selected]:ring-[var(--md-sys-color-secondary-container)]"
                        animate={{ backgroundColor: c }}
                        transition={{ duration: 0.15 }}
                      />
                    ))}
                  </span>
                  <span className="flex flex-col flex-1 items-start gap-0">
                    <span className="text-xs font-bold">{v.label}</span>
                    <span className="text-xs opacity-60">{v.description}</span>
                  </span>
                </Radio>
              ))}
            </RadioGroup>

            <div className="flex items-center gap-2 border-t border-themeOutlineVariant pt-3">
              <ColorSwatch className="h-7 w-7 flex-none rounded-full border border-themeOutlineVariant" />
              <ColorField className="flex flex-1 flex-col">
                <Label className="sr-only">Hex</Label>
                <Input className="w-full rounded-md bg-themeSurface px-2 py-1 text-sm text-themeOnSurface border border-themeOutlineVariant outline-none focus:ring-2 focus:ring-themeOutline" />
              </ColorField>
              <MotionButton
                aria-label="Random color"
                onPress={shuffle}
                className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-themeOutlineVariant text-themeOnSurfaceVariant outline-none transition-colors hover:bg-themeSurfaceVariant hover:text-themeOnSurface data-[focus-visible]:ring-2 data-[focus-visible]:ring-themeOutline"
                whileTap={{ scale: 0.9 }}
              >
                <motion.svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                  animate={{ rotate: rolls * 180 }}
                  transition={{ type: 'spring', duration: 0.4, bounce: 0.35 }}
                >
                  <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <circle cx="15.5" cy="8.5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="8.5" cy="15.5" r="1.5" />
                  <circle cx="15.5" cy="15.5" r="1.5" />
                </motion.svg>
              </MotionButton>
            </div>
          </Dialog>
        </Popover>
      </DialogTrigger>
    </AriaColorPicker>
  )
}

export default ColorPicker
