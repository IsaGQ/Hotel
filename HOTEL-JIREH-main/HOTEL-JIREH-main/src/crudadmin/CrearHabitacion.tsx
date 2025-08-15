import React, { useState, ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { crearHabitacion } from "@/services/HabitaciService";

// Definir tipo de datos para una habitación
interface Habitacion {
  tipo: string;
  descripcion: string;
  precioPorNoche: string;
  capacidad: string;
  imagenUrl: string;
}

const CrearHabitacion: React.FC = () => {
  const [habitacion, setHabitacion] = useState<Habitacion>({
    tipo: "",
    descripcion: "",
    precioPorNoche: "",
    capacidad: "",
    imagenUrl: "",
  });

  const [imagenFile, setImagenFile] = useState<File | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setHabitacion({ ...habitacion, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImagenFile(file || null);
  };

  const subirImagen = async (): Promise<string> => {
    if (!imagenFile) return "";

    const formData = new FormData();
    formData.append("file", imagenFile);

    try {
      const response = await axios.post<string>("http://localhost:8080/api/habitaciones/upload", formData);
      return response.data;
      // Ruta de la imagen, por ejemplo "/uploads/imagen.jpg"
    } catch (error) {
      console.error("Error al subir imagen:", error);
      return "";
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const imagenUrlSubida = await subirImagen();

    const habitacionConImagen: Habitacion = {
      ...habitacion,
      imagenUrl: imagenUrlSubida,
    };

    try {
      await crearHabitacion(habitacionConImagen);
      alert("Habitación creada con éxito");

      // Resetear campos
      setHabitacion({
        tipo: "",
        descripcion: "",
        precioPorNoche: "",
        capacidad: "",
        imagenUrl: "",
      });
      setImagenFile(null);
    } catch (error) {
      console.error("Error al crear habitación:", error);
    }
  };

  return (
    <div className="container mt-4 d-flex justify-content-center">
      <div className="card p-4 shadow" style={{ width: '100%', maxWidth: '600px' }}>
        <h2 className="mb-4">Crear Habitación</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Tipo</label>
            <input
              type="text"
              className="form-control"
              name="tipo"
              value={habitacion.tipo}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Descripción</label>
            <input
              type="text"
              className="form-control"
              name="descripcion"
              value={habitacion.descripcion}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Precio por noche</label>
            <input
              type="number"
              className="form-control"
              name="precioPorNoche"
              value={habitacion.precioPorNoche}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Capacidad</label>
            <input
              type="number"
              className="form-control"
              name="capacidad"
              value={habitacion.capacidad}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Imagen (archivo)</label>
            <input
              type="file"
              className="form-control"
              onChange={handleFileChange}
              accept="image/*"
            />
          </div>
          <button type="submit" className="btn btn-primary">Crear</button>
          <button className="btn btn-primary">Prueba Bootstrap</button>

        </form>
      </div>
    </div>
  );
};

export default CrearHabitacion;
