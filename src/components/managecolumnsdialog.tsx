'use client'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Stack, FormControlLabel, Checkbox, Divider, Typography, Box, Paper } from '@mui/material'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { toggleVisibility, addColumn, reorderColumns } from '@/store/columnsslice'

type Props = { open: boolean; onClose: () => void }

export default function ManageColumnsDialog({ open, onClose }: Props) {
    const dispatch = useAppDispatch()
    const cols = useAppSelector(s => s.columns)
    const ordered = useMemo(() => [...cols].sort((a, b) => a.order - b.order), [cols])
    const [visibleSet, setVisibleSet] = useState<Set<string>>(new Set())
    const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<{ label: string; key: string }>({ defaultValues: { label: '', key: '' } })

    useEffect(() => {
        setVisibleSet(new Set(ordered.filter(c => c.visible).map(c => c.key)))
    }, [ordered, open])

    const onDragEnd = (r: DropResult) => {
        if (!r.destination) return
        if (r.source.index === r.destination.index) return
        dispatch(reorderColumns({ startIndex: r.source.index, endIndex: r.destination.index }))
    }

    const onToggle = (k: string) => {
        const next = new Set(visibleSet)
        next.has(k) ? next.delete(k) : next.add(k)
        setVisibleSet(next)
    }

    const submit = handleSubmit(({ label, key }) => {
        const changed = ordered.filter(c => c.visible !== visibleSet.has(c.key)).map(c => c.key)
        changed.forEach(k => dispatch(toggleVisibility(k)))
        const trimmedKey = key.trim()
        const trimmedLabel = label.trim()
        if (trimmedKey || trimmedLabel) {
            const exists = ordered.some(c => c.key.toLowerCase() === trimmedKey.toLowerCase())
            if (!trimmedKey) { setError('key', { message: 'Required' }); return }
            if (!trimmedLabel) { setError('label', { message: 'Required' }); return }
            if (exists) { setError('key', { message: 'Key already exists' }); return }
            dispatch(addColumn({ key: trimmedKey, label: trimmedLabel }))
            reset({ label: '', key: '' })
        }
        onClose()
    })

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Manage Columns</DialogTitle>
            <DialogContent>
                <Stack spacing={2}>
                    <Box>
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>Show / Hide</Typography>
                        <Paper variant="outlined">
                            <DragDropContext onDragEnd={onDragEnd}>
                                <Droppable droppableId="cols">
                                    {p => (
                                        <Stack ref={p.innerRef} {...p.droppableProps} sx={{ p: 1 }}>
                                            {ordered.map((c, i) => (
                                                <Draggable draggableId={c.key} index={i} key={c.key}>
                                                    {d => (
                                                        <Box ref={d.innerRef} {...d.draggableProps} {...d.dragHandleProps} sx={{ px: 1, py: 0.5, display: 'flex', alignItems: 'center', gap: 1, borderRadius: 1, '&:hover': { backgroundColor: 'action.hover' } }}>
                                                            <FormControlLabel
                                                                control={<Checkbox checked={visibleSet.has(c.key)} onChange={() => onToggle(c.key)} />}
                                                                label={`${c.label}`}
                                                            />
                                                        </Box>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {p.placeholder}
                                        </Stack>
                                    )}
                                </Droppable>
                            </DragDropContext>
                        </Paper>
                    </Box>
                    <Divider />
                    <Box>
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>Add New Column</Typography>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <TextField
                                autoFocus
                                label="Label"
                                fullWidth
                                {...register('label')}
                                error={!!errors.label}
                                helperText={errors.label?.message}
                            />
                            <TextField
                                label="Key"
                                fullWidth
                                {...register('key')}
                                error={!!errors.key}
                                helperText={errors.key?.message}
                            />

                        </Stack>
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={submit}>Save</Button>
            </DialogActions>
        </Dialog>
    )
}
