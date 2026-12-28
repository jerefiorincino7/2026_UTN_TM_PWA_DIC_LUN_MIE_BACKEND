/* 
    Controller de espacios de trabajo.
    Los errores esperables se lanzan como ServerError y los maneja el error middleware de main.js.
*/

import {
    crearMembresia,
    obtenerEspaciosConCantidadMiembrosPorUsuario
} from "../repository/membresia.repository.js"
import { crearEspacio as crearEspacioRepository } from "../repository/espacioTrabajo.repository.js"
import ServerError from "../utils/serverError.utils.js"
import { validarStringRequerido } from "../utils/validation.utils.js"

class WorkspaceController {
    /*
    GET /api/workspaces
    Devuelve los espacios de trabajo a los que pertenece el usuario autenticado,
    incluyendo la cantidad de miembros de cada uno.
    */
    async obtenerEspacios(request, response) {
        const espacios = await obtenerEspaciosConCantidadMiembrosPorUsuario(request.user.id)

        return response.status(200).json({
            ok: true,
            message: "Espacios de trabajo obtenidos correctamente",
            data: {
                espacios
            }
        });
    }

    async crearEspacio(request, response) {
        const { title, description } = request.body || {};

        if (!validarStringRequerido(title)) {
            throw new ServerError("El campo title es requerido", 400)
        }

        const espacioCreado = await crearEspacioRepository(
            title.trim(),
            description
        );

        await crearMembresia(
            "dueño",
            request.user.id,
            espacioCreado._id
        );

        return response.status(201).json({
            ok: true,
            message: "Espacio de trabajo creado correctamente",
            data: {
                espacio: espacioCreado
            }
        });
    }
}

const workspaceController = new WorkspaceController()
export default workspaceController