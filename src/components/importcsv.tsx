'use client'
import { useRef, useState } from 'react'
import Papa from 'papaparse'
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Stack, Typography } from '@mui/material'
import { useAppDispatch } from '@/store/hooks'
import { setRows } from '@/store/rowsslice'
import { Row } from '@/types/user'

const REQUIRED = ['name', 'email', 'age', 'role'] as const

export default function ImportCsv() {
    const dispatch = useAppDispatch()
    const inputRef = useRef<HTMLInputElement | null>(null)
    const [errors, setErrors] = useState<string[]>([])
    const [open, setOpen] = useState(false)
    const [busy, setBusy] = useState(false)

    const pickFile = () => inputRef.current?.click()

    const onFile = (file: File) => {
        setBusy(true)
        setErrors([])
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results: { data: Record<string, unknown>[] }) => {
                const rows = results.data as Record<string, unknown>[]
                const headerKeys = Object.keys(rows[0] || {})
                const missing = REQUIRED.filter(k => !headerKeys.includes(k))
                if (missing.length) {
                    setErrors([`Missing columns: ${missing.join(', ')}`])
                    setOpen(true)
                    setBusy(false)
                    return
                }
                const rowErrors: string[] = []
                const parsed: Row[] = rows.map((r, i) => {
                    const id = crypto.randomUUID()
                    const name = String(r.name ?? '').trim()
                    const email = String(r.email ?? '').trim()
                    const ageRaw = String(r.age ?? '').trim()
                    const role = String(r.role ?? '').trim()
                    const age = Number(ageRaw)
                    if (!name) rowErrors.push(`Row ${i + 2}: name is required`)
                    if (!email || !/.+@.+\..+/.test(email)) rowErrors.push(`Row ${i + 2}: email is invalid`)
                    if (!ageRaw || Number.isNaN(age)) rowErrors.push(`Row ${i + 2}: age must be numeric`)
                    if (!role) rowErrors.push(`Row ${i + 2}: role is required`)
                    const extras: Record<string, string | number> = {}
                    Object.keys(r).forEach(k => {
                        if (!REQUIRED.includes(k as any)) extras[k] = (r as any)[k] as any
                    })
                    return { id, name, email, age, role, ...extras }
                })
                if (rowErrors.length) {
                    setErrors(rowErrors)
                    setOpen(true)
                    setBusy(false)
                    return
                }
                dispatch(setRows(parsed))
                setBusy(false)
            },
            error: (err: { message: any }) => {
                setErrors([`Parse error: ${err.message}`])
                setOpen(true)
                setBusy(false)
            }
        })
    }

    return (
        <>
            <input
                aria-label="hidden-file-input"
                ref={inputRef}
                type="file"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                onChange={e => {
                    const f = e.target.files?.[0]
                    if (f) onFile(f)
                    e.currentTarget.value = ''
                }}
            />

            <Stack direction="row" spacing={1} alignItems="center">
                <Button variant="contained" onClick={pickFile} disabled={busy}>Import CSV</Button>
                <Typography variant="body2">{busy ? 'Parsing…' : ''}</Typography>
            </Stack>
            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle>Import Errors</DialogTitle>
                <DialogContent>
                    <Stack spacing={1}>
                        {errors.map((e, i) => (
                            <Alert key={i} severity="error">{e}</Alert>
                        ))}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </>
    )
}
