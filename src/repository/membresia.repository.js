import mongoose from "mongoose";
import Membresia from "../models/membresias.model.js";
import EspacioTrabajo from "../models/espacioTrabajo.model.js";



export async function crearMembresia (rol, id_usuario, id_espacio){
    await Membresia.create({
        rol: rol,
        fk_id_usuario: id_usuario,
        fk_id_espacio_trabajo: id_espacio
    })
}

export async function obtenerMembresiasPorEspacioTrabajo(id_espacio){

    /* 
    populate nos permite traer datos de otra coleccion
    Solo podemos aplicar populate a datos que el model hayan sido declarados como referencia. SI no son referencias NO se puede aplicar populate
    */

    const result = await Membresia
    .find({fk_id_espacio_trabajo: id_espacio})
    .populate('fk_id_usuario', 'nombre email')
    
    return result
}

/*
    Obtiene en una sola consulta (aggregation pipeline) los espacios de trabajo
    a los que pertenece el usuario y calcula en la base de datos la cantidad
    de miembros de cada espacio.
*/
export async function obtenerEspaciosConCantidadMiembrosPorUsuario(id_usuario){
    return await Membresia.aggregate([
        {
            $match: {
                fk_id_usuario: new mongoose.Types.ObjectId(id_usuario)
            }
        },
        {
            $lookup: {
                from: EspacioTrabajo.collection.name,
                localField: "fk_id_espacio_trabajo",
                foreignField: "_id",
                as: "espacio"
            }
        },
        {
            $unwind: "$espacio"
        },
        {
            $lookup: {
                from: Membresia.collection.name,
                let: { espacio_id: "$fk_id_espacio_trabajo" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $eq: ["$fk_id_espacio_trabajo", "$$espacio_id"]
                            }
                        }
                    },
                    {
                        $count: "total"
                    }
                ],
                as: "conteo_miembros"
            }
        },
        {
            $project: {
                _id: "$espacio._id",
                titulo: "$espacio.titulo",
                descripcion: "$espacio.descripcion",
                fecha_creacion: "$espacio.fecha_creacion",
                rol: 1,
                cantidad_miembros: {
                    $ifNull: [
                        { $arrayElemAt: ["$conteo_miembros.total", 0] },
                        0
                    ]
                }
            }
        }
    ])
}