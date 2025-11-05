'use client'
import { ReactNode, createContext, useEffect, useMemo, useState } from 'react'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { store, persistor } from '@/store'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { CssBaseline } from '@mui/material'

export const ColorModeContext = createContext({ mode: 'light', toggle: () => { } })

export default function Providers({ children }: { children: ReactNode }) {
    const [mode, setMode] = useState<'light' | 'dark'>('light')
    useEffect(() => {
        const saved = typeof window !== 'undefined' ? localStorage.getItem('mode') : null
        if (saved === 'light' || saved === 'dark') setMode(saved)
        else if (window?.matchMedia('(prefers-color-scheme: dark)').matches) setMode('dark')
    }, [])
    useEffect(() => {
        localStorage.setItem('mode', mode)
    }, [mode])
    const theme = useMemo(() => createTheme({ palette: { mode } }), [mode])
    const toggle = () => setMode(m => (m === 'light' ? 'dark' : 'light'))

    return (
        <Provider store={store}>
            <PersistGate persistor={persistor}>
                <ColorModeContext.Provider value={{ mode, toggle }}>
                    <ThemeProvider theme={theme}>
                        <CssBaseline />
                        {children}
                    </ThemeProvider>
                </ColorModeContext.Provider>
            </PersistGate>
        </Provider>
    )
}
