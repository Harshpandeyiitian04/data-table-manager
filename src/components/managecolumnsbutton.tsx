'use client'
import { useState } from 'react'
import { Button } from '@mui/material'
import ManageColumnsDialog from './managecolumnsdialog'

export default function ManageColumnsButton() {
    const [open, setOpen] = useState(false)
    return (
        <>
            <Button
                variant="outlined"
                onClick={e => {
                    (e.currentTarget as HTMLButtonElement).blur()
                    setOpen(true)
                }}
            >
                Manage Columns
            </Button>
            <ManageColumnsDialog open={open} onClose={() => setOpen(false)} />
        </>
    )
}
