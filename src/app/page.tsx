import { Container, Box } from '@mui/material'
import ActionBar from '@/components/actionbar'
import DataTable from '@/components/datatable'

export default function Page() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 3, display: 'grid', gap: 2 }}>
        <ActionBar />
        <DataTable />
      </Box>
    </Container>
  )
}
