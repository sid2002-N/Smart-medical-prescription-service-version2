import {SignJWT,jwtVerify} from "jose";
import {cookies} from "next/headers";
const secret=new TextEncoder().encode(process.env.AUTH_SECRET||"change-me");
export type Session={sub:string,email:string,role:"PATIENT"|"DOCTOR"|"PHARMACY"|"ADMIN"};
export async function createToken(data:Session){return new SignJWT({...data}).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("7d").sign(secret)}
export async function getSession(){const token=(await cookies()).get("sanctuary_session")?.value;if(!token)return null;try{return (await jwtVerify(token,secret)).payload as unknown as Session}catch{return null}}
export async function requireRole(...roles:Session["role"][]){const session=await getSession();if(!session||!roles.includes(session.role))return null;return session}
