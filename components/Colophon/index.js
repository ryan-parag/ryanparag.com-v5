import { SideProject } from "../Role";
import { sideProjects } from "@/data/sideProjects";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";
import { motion } from "framer-motion";
import { Toast } from "@base-ui-components/react";

const VIEWS = [
  { id: 'tokens', label: 'Tokens' },
  { id: 'css', label: 'CSS' },
]

// Reads the theme's CSS variables off #body (where Layout applies them) and
// re-reads whenever the inline style changes, so the code stays live.
const useThemeValues = (variables) => {
  const [values, setValues] = useState({})
  const key = variables.join(',')

  useEffect(() => {
    const names = key.split(',')
    const body = document.getElementById('body')
    if (!body) return
    const read = () => {
      const styles = getComputedStyle(body)
      setValues(Object.fromEntries(names.map((v) => [v, styles.getPropertyValue(`--md-sys-color-${v}`).trim()])))
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(body, { attributes: true, attributeFilter: ['style'] })
    return () => observer.disconnect()
  }, [key])

  return values
}

const ViewToggle = ({ view, setView }) => (
  <ToggleButtonGroup
    aria-label="Theme view"
    selectionMode="single"
    disallowEmptySelection
    selectedKeys={[view]}
    onSelectionChange={(keys) => setView([...keys][0])}
    className="flex rounded-full bg-themeSurface p-0.5 border border-themeOutlineVariant"
  >
    {VIEWS.map((v) => (
      <ToggleButton
        key={v.id}
        id={v.id}
        className="relative rounded-full px-3 py-1 text-xs outline-none cursor-pointer text-themeOnSurfaceVariant transition-colors data-[selected]:text-themeOnSecondaryContainer data-[focus-visible]:ring-2 data-[focus-visible]:ring-themeOutline"
      >
        {view === v.id && (
          <motion.span
            layoutId="theme-view-pill"
            className="absolute inset-0 rounded-full bg-themeSecondaryContainer"
            transition={{ type: 'spring', duration: 0.25, bounce: 0.2 }}
          />
        )}
        <span className="relative">{v.label}</span>
      </ToggleButton>
    ))}
  </ToggleButtonGroup>
)

const CodeView = ({ tokens }) => {
  const variables = tokens.flatMap((group) => group.values.map((c) => c.variable))
  const values = useThemeValues(variables)
  const toastManager = Toast.useToastManager()

  const css = [
    ':root {',
    ...tokens.flatMap((group, i) => [
      ...(i > 0 ? [''] : []),
      `  /* ${group.name} */`,
      ...group.values.map((c) => `  --md-sys-color-${c.variable}: ${values[c.variable] || ''};`),
    ]),
    '}',
  ].join('\n')

  const copy = async () => {
    await navigator.clipboard.writeText(css)
    toastManager.add({
      title: 'CSS Variables Copied 🎨',
      description: 'Your current theme is on your clipboard.',
    })
  }

  return (
    <div className="relative bg-themeBackground">
      <button
        onClick={copy}
        className="transition absolute top-3 right-3 z-10 rounded-md border border-themeOutlineVariant bg-themeSurface px-2 py-1 text-xs text-themeOnSurfaceVariant hover:text-themeOnSurface hover:bg-themeSurfaceVariant active:scale-95"
      >
        Copy
      </button>
      <pre className="overflow-x-auto p-4 text-xs leading-6 font-mono text-themeOnSurface">
        <code>
          <span className="text-themeTertiary">:root</span> {'{\n'}
          {tokens.map((group, i) => (
            <span key={group.name}>
              {i > 0 && '\n'}
              <span className="opacity-50">{`  /* ${group.name} */`}</span>{'\n'}
              {group.values.map((c) => (
                <span key={c.variable}>
                  {'  '}<span className="text-themePrimary">--md-sys-color-{c.variable}</span>:{' '}
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm border border-themeOutlineVariant align-middle mr-1 -mt-0.5"
                    style={{ background: `var(--md-sys-color-${c.variable})` }}
                  />
                  {values[c.variable]};{'\n'}
                </span>
              ))}
            </span>
          ))}
          {'}'}
        </code>
      </pre>
    </div>
  )
}

const Theme = () => {
  const [view, setView] = useState('tokens')
  const tokens = [
    {
      name: 'Primary',
      values: [
        {
          name: 'Primary',
          variable: 'primary'
        }, {
          name: 'On Primary',
          variable: 'on-primary'
        }, {
          name: 'Primary Container',
          variable: 'primary-container'
        }, {
          name: 'On Primary Container',
          variable: 'on-primary-container'
        }
      ]
    }, {
      name: 'Secondary',
      values: [
        {
          name: 'Secondary',
          variable: 'secondary'
        }, {
          name: 'On Secondary',
          variable: 'on-secondary'
        }, {
          name: 'Secondary Container',
          variable: 'secondary-container'
        }, {
          name: 'On Secondary Container',
          variable: 'on-secondary-container'
        }
      ]
    }, {
      name: 'Tertiary',
      values: [
        {
          name: 'Tertiary',
          variable: 'tertiary'
        }, {
          name: 'On Tertiary',
          variable: 'on-tertiary'
        }, {
          name: 'Tertiary Container',
          variable: 'tertiary-container'
        }, {
          name: 'On Tertiary Container',
          variable: 'on-tertiary-container'
        }
      ]
    }, {
      name: 'Surfaces',
      values: [
        {
          name: 'Surface',
          variable: 'surface'
        }, {
          name: 'On Surface',
          variable: 'on-surface'
        }, {
          name: 'Surface Variant',
          variable: 'surface-variant'
        }, {
          name: 'On Surface Variant',
          variable: 'on-surface-variant'
        }
      ]
    }, {
      name: 'Background',
      values: [
        {
          name: 'Background',
          variable: 'background'
        }, {
          name: 'On Background',
          variable: 'on-background'
        }
      ]
    }, {
      name: 'Borders',
      values: [
        {
          name: 'Outline',
          variable: 'outline'
        }, {
          name: 'Outline Variant',
          variable: 'outline-variant'
        }
      ]
    }
  ]
  return(
    <div className="my-8 w-full section">
      <div className="flex flex-col">
        <h3 className="spatial text-sm mb-4">Current theme</h3>
        <p>I wanted to take a different approach to theming my portfolio for v5 and thought using <a href="https://github.com/material-foundation/material-color-utilities" className="text-link--icon" target="_blank">Google&apos;s Material 3 dynamic color functions</a> could be a fun way to drive more personalized theming on the site. Check out your current theme below:</p>
      </div>
      <div className="grid grid-cols-1 gap-0 w-full max-w-4xl px-0 mx-auto overflow-hidden border border-themeOutlineVariant rounded-lg">
        <div className="flex items-center justify-between gap-3 p-3 bg-themeSurfaceVariant border-b border-themeOutlineVariant">
          <h4 className="text-lg">Current Theme Tokens</h4>
          <ViewToggle view={view} setView={setView}/>
        </div>
        {
          view === 'css' ? <CodeView tokens={tokens}/> : tokens.map((item, i) => (
            <div className={`flex flex-col gap-0 p-3 ${i !== (tokens.length - 1) && 'border-b'} border-themeOutlineVariant`} key={i}>
              <span className="flex spatial text-xs mb-2">{item.name}</span>
              <ul className="flex flex-row gap-2 flex-wrap">
              {
                item.values.map((color,i) => (
                  <li className="transition flex items-center gap-1.5 pr-2 text-themeOnBackground rounded-md border border-themeOutlineVariant overflow-hidden relative" key={i}>
                    <span className="h-6 w-6 rounded-none border-r border-themeOutlineVariant" style={{ background: `var(--md-sys-color-${color.variable})`}}/>
                    <span className="text-xs">{color.name}</span>
                    <span className="absolute top-0 bottom-0 left-0 right-0 z-0"/>
                  </li>
                ))
              }
              </ul>
            </div>
          ))
        }
      </div>
    </div>
  )
}

export const build = {
  storage: {
    name: 'GitHub',
    link: 'https://github.com/ryan-parag/ryanparag.com-v5'
  },
  built: {
    name: 'Next.js',
    link: 'https://nextjs.org/'
  },
  deploy: {
    name: 'Vercel',
    link: 'https://vercel.com/'
  },
  style: {
    name: 'TailwindCSS',
    link: 'https://tailwindcss.com/'
  },
  animation: {
    name: 'Framer Motion',
    link: 'https://www.framer.com/motion/'
  },
  typography: {
    name: 'Right Serif and Grotesk',
    link: 'https://pangrampangram.com/'
  }
}


const Colophon = () => {

  return(
    <div>
      <div className="section">
        <h2>Colophon</h2>
        <p>This is the 5th version of my portfolio and I designed and developed it using <a href={build.built.link} target="_blank" className="text-link--icon">{build.built.name}</a> to build, <a href={build.style.link} target="_blank" className="text-link--icon">{build.style.name}</a> for styling, <a href={build.animation.link} target="_blank" className="text-link--icon">{build.animation.name}</a> for animation, <a href={build.deploy.link} target="_blank" className="text-link--icon">{build.deploy.name}</a> for deploying/hosting, and <a href={build.storage.link} target="_blank" className="text-link--icon">{build.storage.name}</a> for storage. Typography is set in <a href={build.typography.link} target="_blank" className="text-link--icon">{build.typography.name}</a>.</p>
        <p>I began keeping track of the past versions of my portfolio in a timeline project – <Link href={'/projects/portfolio-timeline'} className="link-shadow transform active:scale-95 inline-flex items-center gap-1">take a look</Link> and see the changes I added through the years!</p>
      </div>
      <Theme/>
    </div>
  )
}

export default Colophon