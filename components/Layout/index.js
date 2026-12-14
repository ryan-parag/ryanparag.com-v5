import React, { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { checkMode } from '@/utils/darkMode';
import { applyDynamicTheme, DEFAULT_VARIANT, isValidVariant } from '@/utils/dynamicTheme';
import ThemePicker from '@/components/ThemePicker';
import Footer from '@/components/Footer';
import Head from 'next/head';
import { motion } from 'framer-motion';
import Script from 'next/script'
import Navigation from '@/components/Navigation';
import GradientHeader from '@/components/GradientHeader';

const SITE_URL = 'https://ryanparag.com'
const DEFAULT_TITLE = 'Ryan Parag — Senior UX Designer & Design Engineer'
const DEFAULT_DESCRIPTION = 'Product Designer and Design Engineer specializing in UX design, complex B2B platforms, design systems, and product strategy.'

const Layout = ({ children, title = DEFAULT_TITLE, description = DEFAULT_DESCRIPTION, path = '/' }) => {

  const url = `${SITE_URL}${path}`

  const themeColors = [
    '#00d1b2',
    '#E684AF',
    '#EAC234',
    '#FF8A00',
    '#5D0FDD'
  ]

  const { theme, systemTheme } = useTheme();

  const [currentColor, setCurrentColor] = useState(themeColors[0])
  const [variant, setVariant] = useState(DEFAULT_VARIANT)
  const [darkMode, setDarkMode] = useState(checkMode(theme, systemTheme))

  useEffect(() => {
    const savedColor = localStorage.getItem('ryanparagTheme')
    const savedVariant = localStorage.getItem('ryanparagThemeVariant')
    if (savedColor) setCurrentColor(savedColor)
    if (isValidVariant(savedVariant)) setVariant(savedVariant)
  }, []);

  useEffect(() => {
    applyDynamicTheme(document.getElementById('body'), currentColor, variant, darkMode)
  }, [currentColor, variant, darkMode]);

  // The hue wheel updates on every drag frame, so persist only once it settles.
  useEffect(() => {
    const id = setTimeout(() => {
      localStorage.setItem('ryanparagTheme', currentColor)
      localStorage.setItem('ryanparagThemeVariant', variant)
    }, 300)
    return () => clearTimeout(id)
  }, [currentColor, variant]);

  return(
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description}/>
        <link rel="canonical" href={url}/>
        <meta property="og:title" content={title}/>
        <meta property="og:description" content={description}/>
        <meta property="og:url" content={url}/>
        <meta property="twitter:title" content={title}/>
        <meta property="twitter:description" content={description}/>
        <meta property="twitter:url" content={url}/>
      </Head>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${process.env.GA_TRACKING_ID}`} />
      <Script id="google-analytics">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
 
          gtag('config', '${process.env.GA_TRACKING_ID}');
        `}
      </Script>
      <GradientHeader/>
      <Navigation/>
      <main
        className={`w-full pt-40`}
      >
        <ThemePicker
          currentColor={currentColor}
          setCurrentColor={setCurrentColor}
          themeColors={themeColors}
          variant={variant}
          setVariant={setVariant}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
        {children}
      </main>
      <motion.footer
        className="bg-themeSurfaceVariant text-themeOnSurfaceVariant pt-16 pb-24 w-full mt-16"
        style={{
          background: 'linear-gradient(to top, var(--md-sys-color-surface-variant), transparent)'
        }}
        initial={{ opacity: 0 }}
        whileInView= {{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.1, type: "spring", stiffness: 100 }}
        viewport={{ once: true }}
      >
        <div className="section px-4 md:!px-0">
          <Footer/>
        </div>
      </motion.footer>
    </>
  )
}

export default Layout