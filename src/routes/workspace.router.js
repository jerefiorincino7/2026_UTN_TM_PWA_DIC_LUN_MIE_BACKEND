import express from 'express'
import authMiddleware from '../middlewares/auth.middleware.js'
import workspaceController from '../controllers/workspace.controller.js'

const workspaceRouter = express.Router()

//A nivel de enrutador
workspaceRouter.use(authMiddleware)

// GET /api/workspaces
workspaceRouter.get(
    '/',
    workspaceController.obtenerEspacios
)

// POST /api/workspaces
workspaceRouter.post(
    '/',
    workspaceController.crearEspacio
)

export default workspaceRouter