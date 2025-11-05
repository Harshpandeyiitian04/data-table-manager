'use client'
import { useContext } from 'react'
import { AppBar, Toolbar, Typography, IconButton, Container } from '@mui/material'
import { DarkMode, LightMode } from '@mui/icons-material'
import { ColorModeContext } from '@/app/providers'

export default function TopBar() {
    const { mode, toggle } = useContext(ColorModeContext)
    return (
        <AppBar position="sticky" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider', backdropFilter: 'saturate(180%) blur(6px)' }}>
            <Container maxWidth="lg">
                <Toolbar disableGutters>
                    <Typography variant="h6" sx={{ flex: 1 }}>Data Table Manager</Typography>
                    <IconButton onClick={toggle} color="inherit" aria-label="toggle theme">
                        {mode === 'light' ? <DarkMode /> : <LightMode />}
                    </IconButton>
                </Toolbar>
            </Container>
        </AppBar>
    )
}
