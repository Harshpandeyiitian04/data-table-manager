'use client'
import Papa from 'papaparse'
import { Button } from '@mui/material'
import { useAppSelector } from '@/store/hooks'
import { Row } from '@/types/user'

type Mode = 'all' | 'page'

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

export default function ExportCsv({ mode = 'all' }: { mode?: Mode }) {
    const columns = useAppSelector(s => s.columns).filter(c => c.visible).sort((a, b) => a.order - b.order)
    const rows = useAppSelector(s => s.rows)
    const { sort, search, page } = useAppSelector(s => s.tableUi)

    const q = search.trim().toLowerCase()
    const filtered = q
        ? rows.filter(r => Object.keys(r).some(k => String((r as any)[k] ?? '').toLowerCase().includes(q)))
        : rows

    const sorted = sort?.key ? [...filtered].sort((a, b) => compare(a, b, sort.key, sort.direction)) : filtered

    const rowsPerPage = 10
    const dataset = mode === 'page' ? sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage) : sorted

    const fields = columns.map(c => c.label)
    const data = dataset.map(r =>
        Object.fromEntries(columns.map(c => [c.label, (r as any)[c.key] ?? '']))
    )

    const onExport = () => {
        const csv = Papa.unparse({ fields, data })
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        const stamp = new Date().toISOString().replace(/[:.]/g, '-')
        a.href = url
        a.download = `export-${mode}-${stamp}.csv`
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
    }

    return <Button variant="outlined" onClick={onExport}>Export CSV</Button>
}
