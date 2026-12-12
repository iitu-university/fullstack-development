import type { ChangeEvent } from 'react'
import Alert from '@mui/material/Alert'
import DialogContent from '@mui/material/DialogContent'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import type { Car } from '../api/carapi'

type CarDialogContentProps = {
  car: Record<keyof Car, string>
  handleChange: (event: ChangeEvent<HTMLInputElement>) => void
  disabled: boolean
  isError: boolean
}

const fields = [
  { name: 'brand', label: 'Brand', type: 'text' },
  { name: 'model', label: 'Model', type: 'text' },
  { name: 'color', label: 'Color', type: 'text' },
  { name: 'modelYear', label: 'Year', type: 'number' },
  { name: 'registrationNumber', label: 'Reg.nr.', type: 'text' },
  { name: 'price', label: 'Price', type: 'number' },
] as const

function CarDialogContent({ car, handleChange, disabled, isError }: CarDialogContentProps) {
  return (
    <DialogContent>
      <Stack spacing={2} mt={1}>
        {isError && <Alert severity="error">Error when saving the car.</Alert>}
        {fields.map(({ name, label, type }) => (
          <TextField
            key={name}
            name={name}
            label={label}
            type={type}
            value={car[name]}
            onChange={handleChange}
            inputProps={type === 'number' ? { min: 0, max: 2147483647 } : undefined}
            disabled={disabled}
            required
          />
        ))}
      </Stack>
    </DialogContent>
  )
}

export default CarDialogContent
