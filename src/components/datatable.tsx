'use client'
import { useMemo, useState } from 'react'
import {
    Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    TablePagination, TableSortLabel, Box, TextField, Toolbar, Button, Stack,
    Dialog, DialogTitle, DialogContent, DialogActions, Typography, IconButton, Tooltip, Alert
} from '@mui/material'
import { Edit, Delete, Save, Close } from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setPage, setSort } from '@/store/tableuislice'
import { updateCell, deleteRow } from '@/store/rowsslice'
import { Row } from '@/types/user'

function normalize(v: unknown) {
    if (v === null || v === undefined) return ''
    if (typeof v === 'number') return v
    return String(v).toLowerCase()
}

function compare(a: Row, b: Row, key: string, dir: 'asc' | 'desc') {
    const av = normalize((a as any)[key])
    const bv = normalize((b as any)[key])
    if (typeof av === 'number' && typeof bv === 'number') return dir === 'asc' ? av - bv : bv - av
    if (av < bv) return dir === 'asc' ? -1 : 1
    if (av > bv) return dir === 'asc' ? 1 : -1
    return 0
}

export default function DataTable() {
    const dispatch = useAppDispatch()
    const columnsAll = useAppSelector(s => s.columns)
    const visibleColumns = useMemo(() => columnsAll.filter(c => c.visible).sort((a, b) => a.order - b.order), [columnsAll])
    const rows = useAppSelector(s => s.rows)
    const { sort, search, page } = useAppSelector(s => s.tableUi)

    const [editingRows, setEditingRows] = useState<Set<string>>(new Set())
    const [drafts, setDrafts] = useState<Record<string, Partial<Row>>>({})
    const [errors, setErrors] = useState<string[]>([])
    const [confirmId, setConfirmId] = useState<string | null>(null)

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        if (!q) return rows
        return rows.filter(r =>
            Object.keys(r).some(k => String((r as any)[k] ?? '').toLowerCase().includes(q))
        )
    }, [rows, search])

    const sorted = useMemo(() => {
        if (!sort?.key) return filtered
        const copy = [...filtered]
        copy.sort((a, b) => compare(a, b, sort.key, sort.direction))
        return copy
    }, [filtered, sort])

    const rowsPerPage = 10
    const start = page * rowsPerPage
    const paged = sorted.slice(start, start + rowsPerPage)

    const handleSort = (key: string) => {
        if (sort.key === key) {
            const next = sort.direction === 'asc' ? 'desc' : 'asc'
            dispatch(setSort({ key, direction: next }))
        } else {
            dispatch(setSort({ key, direction: 'asc' }))
        }
    }

    const enterEdit = (id: string) => {
        const next = new Set(editingRows)
        next.add(id)
        const base = rows.find(r => r.id === id) || ({} as Row)
        setDrafts(d => ({ ...d, [id]: { ...base } }))
        setEditingRows(next)
    }

    const exitEdit = (id: string) => {
        const next = new Set(editingRows)
        next.delete(id)
        const d = { ...drafts }
        delete d[id]
        setDrafts(d)
        setEditingRows(next)
    }

    const changeDraft = (id: string, key: string, val: string) => {
        setDrafts(d => ({ ...d, [id]: { ...(d[id] || {}), [key]: key === 'age' ? Number(val) : val } }))
    }

    const validateAll = () => {
        const errs: string[] = []
        Object.entries(drafts).forEach(([id, row]) => {
            const n = String((row.name ?? '')).trim()
            const e = String((row.email ?? '')).trim()
            const a = row.age as number
            const r = String((row.role ?? '')).trim()
            if (!n) errs.push(`Row ${id}: name is required`)
            if (!/.+@.+\..+/.test(e)) errs.push(`Row ${id}: email is invalid`)
            if (Number.isNaN(a)) errs.push(`Row ${id}: age must be numeric`)
            if (!r) errs.push(`Row ${id}: role is required`)
        })
        setErrors(errs)
        return errs.length === 0
    }

    const saveAll = () => {
        if (!validateAll()) return
        Object.entries(drafts).forEach(([id, row]) => {
            Object.entries(row).forEach(([k, v]) => {
                if (k !== 'id') dispatch(updateCell({ id, key: k, value: v as any }))
            })
        })
        setEditingRows(new Set())
        setDrafts({})
        setErrors([])
    }

    const cancelAll = () => {
        setEditingRows(new Set())
        setDrafts({})
        setErrors([])
    }

    const EmptyState = (
        <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
            <Typography variant="h6">Nothing to show</Typography>
            <Typography variant="body2">No matches for your filters. Try a different search or import new data.</Typography>
        </Box>
    )


    return (
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Box sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1, borderBottom: '1px solid', borderColor: 'divider', position: 'sticky', top: 136, zIndex: 1, backgroundColor: 'background.paper' }}>
                {editingRows.size > 0 && (
                    <Toolbar disableGutters sx={{ gap: 1, minHeight: 'auto' }}>
                        <Button variant="contained" startIcon={<Save />} onClick={saveAll}>Save All</Button>
                        <Button variant="text" startIcon={<Close />} onClick={cancelAll}>Cancel All</Button>
                        <Typography variant="body2">{editingRows.size} row(s) in edit</Typography>
                    </Toolbar>
                )}
                {errors.length > 0 && (
                    <Stack spacing={1} sx={{ width: '100%' }}>
                        {errors.map((e, i) => <Alert key={i} severity="error">{e}</Alert>)}
                    </Stack>
                )}
            </Box>

            <TableContainer sx={{ borderRadius: 2 }}>
                <Table stickyHeader size="small" sx={{
                    '& thead th': { fontWeight: 600, backgroundColor: 'background.default' },
                    '& tbody tr:nth-of-type(odd)': { backgroundColor: 'action.hover' }
                }}>
                    <TableHead>
                        <TableRow>
                            {visibleColumns.map(col => (
                                <TableCell
                                    key={col.key}
                                    sortDirection={sort.key === col.key ? sort.direction : false}
                                >
                                    <TableSortLabel
                                        active={sort.key === col.key}
                                        direction={sort.key === col.key ? sort.direction : 'asc'}
                                        onClick={() => handleSort(col.key)}
                                    >
                                        {col.label}
                                    </TableSortLabel>
                                </TableCell>
                            ))}
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {paged.map(row => {
                            const isEditing = editingRows.has(row.id)
                            return (
                                <TableRow key={row.id} hover>
                                    {visibleColumns.map(col => {
                                        const val = isEditing ? (drafts[row.id] as any)?.[col.key] : (row as any)[col.key]
                                        return (
                                            <TableCell key={col.key} onDoubleClick={() => enterEdit(row.id)} sx={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {isEditing ? (
                                                    <TextField
                                                        size="small"
                                                        fullWidth
                                                        type={col.key === 'age' ? 'number' : 'text'}
                                                        value={val ?? ''}
                                                        onChange={e => changeDraft(row.id, col.key, e.target.value)}
                                                    />
                                                ) : (
                                                    String(val ?? '')
                                                )}
                                            </TableCell>
                                        )
                                    })}
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        {!isEditing ? (
                                            <Tooltip title="Edit">
                                                <IconButton aria-label="edit row" onClick={() => enterEdit(row.id)}><Edit /></IconButton>
                                            </Tooltip>
                                        ) : (
                                            <Tooltip title="Stop Editing">
                                                <IconButton aria-label="stop editing row" onClick={() => exitEdit(row.id)}><Close /></IconButton>
                                            </Tooltip>
                                        )}
                                        <Tooltip title="Delete">
                                            <IconButton aria-label="delete row" color="error" onClick={() => setConfirmId(row.id)}><Delete /></IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                        {paged.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={visibleColumns.length + 1}>{EmptyState}</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {sorted.length} result{sorted.length === 1 ? '' : 's'}
                </Typography>
                <TablePagination
                    component="div"
                    page={page}
                    onPageChange={(_, p) => dispatch(setPage(p))}
                    rowsPerPage={rowsPerPage}
                    rowsPerPageOptions={[rowsPerPage]}
                    count={sorted.length}
                />
            </Box>

            <Dialog open={!!confirmId} onClose={() => setConfirmId(null)}>
                <DialogTitle>Remove this record?</DialogTitle>
                <DialogContent>
                    <Typography>This action can’t be undone.</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmId(null)}>Cancel</Button>
                    <Button color="error" variant="contained" onClick={() => { if (confirmId) dispatch(deleteRow(confirmId)); setConfirmId(null) }}>Delete</Button>
                </DialogActions>
            </Dialog>
        </Paper>
    )
}
