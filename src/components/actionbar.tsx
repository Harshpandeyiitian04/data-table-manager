'use client'
import { useState } from 'react'
import { Paper, Stack, Box, ToggleButton, ToggleButtonGroup } from '@mui/material'
import GlobalSearch from '@/components/globalsearch'
import ManageColumnsButton from '@/components/managecolumnsbutton'
import ImportCsv from '@/components/importcsv'
import ExportCsv from '@/components/exportcsv'

export default function ActionBar() {
    const [mode, setMode] = useState<'all' | 'page'>('all')
    return (
        <Paper
            elevation={0}
            sx={{
                position: 'sticky',
                top: 64,
                zIndex: 2,
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                backdropFilter: 'saturate(180%) blur(6px)',
                backgroundColor: 'background.paper'
            }}
        >
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
                <Box sx={{ flex: 1 }}>
                    <GlobalSearch />
                </Box>
                <ManageColumnsButton />
                <ImportCsv />
                <ToggleButtonGroup value={mode} exclusive onChange={(_, v) => v && setMode(v)} size="small">
                    <ToggleButton value="all">All</ToggleButton>
                    <ToggleButton value="page">Page</ToggleButton>
                </ToggleButtonGroup>
                <ExportCsv mode={mode} />
            </Stack>
        </Paper>
    )
}
