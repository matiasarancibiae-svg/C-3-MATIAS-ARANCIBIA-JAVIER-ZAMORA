export const crearArriendo = async (req: any, res: any) => {
  const { fechaInicio, fechaFin, usuarioEmail, vehiculoId } = req.body;

  try {
    // 1. Validar que los datos requeridos estén presentes
    if (!fechaInicio || !fechaFin || !usuarioEmail || !vehiculoId) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    // 2. Crear el registro en la base de datos
    const nuevoArriendo = await prisma.arriendo.create({
      data: {
        fechaInicio: new Date(fechaInicio),
        fechaFin: new Date(fechaFin),
        usuario: {
          connect: { email: usuarioEmail }
        },
        vehiculo: {
          connect: { id: vehiculoId }
        }
      },
      // Opcional: incluir los datos relacionados en la respuesta
      include: {
        usuario: true,
        vehiculo: true
      }
    });

    return res.status(201).json(nuevoArriendo);
  } catch (error: any) {
    console.error("Error al crear arriendo:", error);
    return res.status(500).json({ error: "Error interno al crear el arriendo" });
  }
};