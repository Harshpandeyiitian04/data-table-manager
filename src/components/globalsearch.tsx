'use client'
import { useEffect, useState } from 'react'
import { TextField } from '@mui/material'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setSearch } from '@/store/tableuislice'

export default function GlobalSearch() {
    const dispatch = useAppDispatch()
    const valueFromStore = useAppSelector(s => s.tableUi.search)
    const [value, setValue] = useState(valueFromStore)
    useEffect(() => setValue(valueFromStore), [valueFromStore])
    useEffect(() => {
        const t = setTimeout(() => dispatch(setSearch(value)), 200)
        return () => clearTimeout(t)
    }, [value, dispatch])
    return (
        <TextField
            fullWidth
            size="small"
            placeholder="Search across all fields"
            value={value}
            onChange={e => setValue(e.target.value)}
        />
    )
}
