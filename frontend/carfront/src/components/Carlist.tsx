import { useMemo, useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import { DataGrid, GridToolbar } from '@mui/x-data-grid'
import type { GridColDef } from '@mui/x-data-grid'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteCar, getCars } from '../api/carapi'
import type { CarResponse } from '../api/carapi'
import CarDialog from './CarDialog'

const getRowId = (car: CarResponse) => car._links.self.href

function Carlist() {
  const [dialog, setDialog] = useState<'create' | CarResponse | null>(null)
  const [showDeleted, setShowDeleted] = useState(false)
  const queryClient = useQueryClient()
  const { data: cars = [], isLoading, isError } = useQuery({
    queryKey: ['cars'],
    queryFn: getCars,
  })
  const { mutate: removeCar, isLoading: isDeleting, isError: deleteFailed } = useMutation({
    mutationFn: deleteCar,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['cars'] })
      setShowDeleted(true)
    },
  })

  const columns = useMemo<GridColDef<CarResponse>[]>(() => [
    { field: 'brand', headerName: 'Brand', minWidth: 110, flex: 1 },
    { field: 'model', headerName: 'Model', minWidth: 110, flex: 1 },
    { field: 'color', headerName: 'Color', minWidth: 100, flex: 1 },
    { field: 'registrationNumber', headerName: 'Reg.nr.', minWidth: 110, flex: 1 },
    {
      field: 'modelYear',
      headerName: 'Model Year',
      type: 'number',
      width: 140,
      valueFormatter: ({ value }) => String(value),
    },
    { field: 'price', headerName: 'Price', type: 'number', width: 110 },
    {
      field: 'edit',
      headerName: '',
      width: 90,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      disableExport: true,
      renderCell: ({ row, tabIndex }) => (
        <Tooltip title="Edit car">
          <IconButton
            aria-label="edit"
            size="small"
            tabIndex={tabIndex}
            onClick={() => setDialog(row)}
          >
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
    {
      field: 'delete',
      headerName: '',
      width: 90,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      disableExport: true,
      renderCell: ({ row, tabIndex }) => (
        <Tooltip title="Delete car">
          <span>
            <IconButton
              aria-label="delete"
              size="small"
              tabIndex={tabIndex}
              disabled={isDeleting}
              onClick={() => {
                const message = `Are you sure you want to delete ${row.brand} ${row.model}?`
                if (window.confirm(message)) {
                  removeCar(row._links.car.href)
                }
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      ),
    },
  ], [isDeleting, removeCar])

  return (
    <Stack component="main" spacing={2} sx={{ py: 3 }}>
      <Button sx={{ alignSelf: 'flex-start' }} onClick={() => setDialog('create')}>
        New Car
      </Button>
      {isError && <Alert severity="error">Error when fetching cars.</Alert>}
      {deleteFailed && <Alert severity="error">Error when deleting the car.</Alert>}
      <DataGrid
        autoHeight
        rows={cars}
        columns={columns}
        getRowId={getRowId}
        loading={isLoading}
        disableRowSelectionOnClick
        initialState={{ pagination: { paginationModel: { page: 0, pageSize: 5 } } }}
        pageSizeOptions={[5, 10, 25]}
        slots={{ toolbar: GridToolbar }}
        slotProps={{ toolbar: { csvOptions: { fileName: 'cars' } } }}
      />
      <Snackbar
        open={showDeleted}
        onClose={() => setShowDeleted(false)}
        autoHideDuration={2000}
        message="Car deleted"
      />
      {dialog && (
        <CarDialog
          car={dialog === 'create' ? undefined : dialog}
          onClose={() => setDialog(null)}
        />
      )}
    </Stack>
  )
}

export default Carlist
