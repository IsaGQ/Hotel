import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { obtenerHabitacion, actualizarHabitacion } from "../services/HabitaciService";
import axios from "axios";

const EditarHabitacion = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [habitacion, setHabitacion] = useState({
    tipo: "",
    descripcion: "",
    precioPorNoche: "",
    capacidad: "",
    imagenUrl: ""
  });

  const [imagenFile, setImagenFile] = useState(null);

  useEffect(() => {
    const cargarHabitacion = async () => {
      try {
        const res = await obtenerHabitacion(id);
        setHabitacion(res.data);
      } catch (error) {
        console.error("Error al cargar la habitación:", error);
      }
    };

    cargarHabitacion();
  }, [id]);

  const handleChange = (e) => {
    setHabitacion({ ...habitacion, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setImagenFile(e.target.files[0]);
  };

  const subirImagen = async () => {
    if (!imagenFile) return habitacion.imagenUrl; // No se cambia la imagen

    const formData = new FormData();
    formData.append("file", imagenFile);

    try {
      const response = await axios.post("http://localhost:8080/api/habitaciones/upload", formData);
      return response.data; // ruta de imagen subida
    } catch (error) {
      console.error("Error al subir la imagen:", error);
      return habitacion.imagenUrl;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const imagenUrlSubida = await subirImagen();

    const habitacionActualizada = {
      ...habitacion,
      imagenUrl: imagenUrlSubida
    };

    try {
      await actualizarHabitacion(id, habitacionActualizada);
      alert("Habitación actualizada con éxito");
      navigate("/admin/habitaciones");
    } catch (error) {
      console.error("Error al actualizar la habitación:", error);
    }
  };

  return (
    <div className="container mt-4 d-flex justify-content-center">
      <div className="card p-4 shadow" style={{ width: '100%', maxWidth: '600px' }}>
        <h2 className="mb-4">Editar Habitación</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Tipo</label>
            <input type="text" className="form-control" name="tipo" value={habitacion.tipo} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Descripción</label>
            <input type="text" className="form-control" name="descripcion" value={habitacion.descripcion} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Precio por noche</label>
            <input type="number" className="form-control" name="precioPorNoche" value={habitacion.precioPorNoche} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Capacidad</label>
            <input type="number" className="form-control" name="capacidad" value={habitacion.capacidad} onChange={handleChange} required />
          </div>

          <div className="mb-3">
            <label className="form-label">Imagen actual</label>
            {habitacion.imagenUrl && (
              <div>
                <img src={`http://localhost:8080${habitacion.imagenUrl}`} alt="Imagen actual" className="img-fluid mb-2" style={{ maxHeight: "200px" }} />
              </div>
            )}
            <label className="form-label">Cambiar imagen (opcional)</label>
            <input type="file" className="form-control" onChange={handleFileChange} accept="image/*" />
          </div>

          <button type="submit" className="btn btn-primary">Actualizar</button>
        </form>
      </div>
    </div>
  );
};

export default EditarHabitacion;