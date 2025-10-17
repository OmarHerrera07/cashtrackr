import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/Usert";


declare global {
    namespace Express {
        interface Request {
            user?: User
        }
    }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    console.log( '********************* authenticated ***********************' );
        const bearer = req.headers?.authorization;

        if (!bearer) {
            const error = new Error('No autorizado');
            return res.status(401).json({ error: error.message })
        }
        const [, token] = bearer.split(' ');
        if (!token) {
            const error = new Error('Token no valido');
            return res.json({ error: error.message })
        }

        try {

            const decoded = jwt.verify(token,process.env.JWT_SECRET);
            if(typeof decoded === 'object' && decoded.id){
                const user = await User.findByPk(decoded.id,{
                    attributes: ['id','name','email']
                });
                req.user = user;
                next();
            }
            
        } catch (error) {
            res.status(500).json({error: 'Token no valido'})
        }
}