import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

interface Habitacion {
  id: number;
  tipo: string;
  precioPorNoche: number;
  // agrega otros campos si tienes
}

interface Reservacion {
  nombreCompleto: string;
  correo: string;
  fechaLlegada: string;
  fechaSalida: string;
  precioTotal: number;
  habitaciones: Habitacion[];
}

const EditarReservacion: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [habitacionesDisponibles, setHabitacionesDisponibles] = useState<Habitacion[]>([]);
  const [reservacion, setReservacion] = useState<Reservacion>({
    nombreCompleto: "",
    correo: "",
    fechaLlegada: "",
    fechaSalida: "",
    precioTotal: 0,
    habitaciones: []
  });

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [resReservacion, resHabitaciones] = await Promise.all([
          axios.get<Reservacion>(`http://localhost:8080/api/reservas/${id}`),
          axios.get<Habitacion[]>("http://localhost:8080/api/habitaciones")
        ]);
        setReservacion(resReservacion.data);
        setHabitacionesDisponibles(resHabitaciones.data);
      } catch (error) {
        console.error("Error al cargar los datos:", error);
      }
    };
    if (id) {
      cargarDatos();
    }
  }, [id]);

  const calcularPrecioTotal = (habitacion: Habitacion): number => {
    const fechaInicio = new Date(reservacion.fechaLlegada);
    const fechaFin = new Date(reservacion.fechaSalida);
    const diferenciaDias = (fechaFin.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24);
    if (habitacion && !isNaN(diferenciaDias) && diferenciaDias > 0) {
      return diferenciaDias * habitacion.precioPorNoche;
    }
    return 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const nuevaReservacion = { ...reservacion, [name]: value };

    if (name === "fechaLlegada" || name === "fechaSalida") {
      const habitacionActual = reservacion.habitaciones[0];
      if (habitacionActual) {
        nuevaReservacion.precioTotal = calcularPrecioTotal(habitacionActual);
      }
    }

    setReservacion(nuevaReservacion);
  };

  const handleHabitacionSeleccionada = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const idHabitacion = parseInt(e.target.value);
    const habitacion = habitacionesDisponibles.find(h => h.id === idHabitacion);
    if (habitacion) {
      const precioNuevo = calcularPrecioTotal(habitacion);
      setReservacion({
        ...reservacion,
        habitaciones: [habitacion],
        precioTotal: precioNuevo
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (!id) return;
      await axios.put(`http://localhost:8080/api/reservas/${id}`, reservacion);
      alert("Reservación actualizada con éxito");
      navigate("/admin/reservaciones");
    } catch (error) {
      console.error("Error al actualizar la reservación:", error);
    }
  };

  return (
    <div className="container mt-4 d-flex justify-content-center">
      <div className="card p-4 shadow" style={{ width: '100%', maxWidth: '600px' }}>
        <h2 className="mb-4">Editar Reservación</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Nombre completo</label>
            <input
              type="text"
              className="form-control"
              name="nombreCompleto"
              value={reservacion.nombreCompleto}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Correo</label>
            <input
              type="email"
              className="form-control"
              name="correo"
              value={reservacion.correo}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Fecha de llegada</label>
            <input
              type="date"
              className="form-control"
              name="fechaLlegada"
              value={reservacion.fechaLlegada}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Fecha de salida</label>
            <input
              type="date"
              className="form-control"
              name="fechaSalida"
              value={reservacion.fechaSalida}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Seleccionar habitación</label>
            <select
              className="form-select"
              onChange={handleHabitacionSeleccionada}
              required
              value={reservacion.habitaciones[0]?.id || ""}
            >
              <option value="">Seleccionar habitación</option>
              {habitacionesDisponibles.map(h => (
                <option key={h.id} value={h.id}>
                  {h.tipo} - ${h.precioPorNoche} por noche
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label">Precio total</label>
            <input
              type="number"
              className="form-control"
              name="precioTotal"
              value={reservacion.precioTotal}
              readOnly
            />
          </div>
          <button type="submit" className="btn btn-primary">Actualizar</button>
        </form>
      </div>
    </div>
  );
};

export default EditarReservacion;
