import jwt from 'jsonwebtoken';

export const generateToken=({payload,tokenKey=process.env.TOKEN_KEY,options})=>{
    return jwt.sign(payload,tokenKey,options)
}

export const verifyToken=(token,tokenKey=process.env.TOKEN_KEY)=>{
    return jwt.verify(token,tokenKey)
}


