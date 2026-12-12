import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogTitle from '@mui/material/DialogTitle'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import CarDialogContent from './CarDialogContent'
import { addCar, updateCar } from '../api/carapi'
import type { Car, CarResponse } from '../api/carapi'

type CarDialogProps = {
  car?: CarResponse
  onClose: () => void
}

function CarDialog({ car, onClose }: CarDialogProps) {
  const [values, setValues] = useState({
    brand: car?.brand ?? '',
    model: car?.model ?? '',
    color: car?.color ?? '',
    registrationNumber: car?.registrationNumber ?? '',
    modelYear: car?.modelYear.toString() ?? '',
    price: car?.price.toString() ?? '',
  })
  const queryClient = useQueryClient()
  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (values: Car) => car ? updateCar(car._links.car.href, values) : addCar(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['cars'] })
      onClose()
    },
  })

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setValues({ ...values, [name]: value })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    mutate({
      ...values,
      modelYear: Number(values.modelYear),
      price: Number(values.price),
    })
  }

  return (
    <Dialog
      open
      onClose={isLoading ? undefined : onClose}
      aria-labelledby="car-dialog-title"
      fullWidth
      maxWidth="xs"
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle id="car-dialog-title">{car ? 'Edit car' : 'New car'}</DialogTitle>
        <CarDialogContent
          car={values}
          handleChange={handleChange}
          disabled={isLoading}
          isError={isError}
        />
        <DialogActions>
          <Button onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" disabled={isLoading}>Save</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default CarDialog
