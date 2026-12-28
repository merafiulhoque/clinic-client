"use server"
import { cookies } from "next/headers";


export const setToken = async (
    tokenName: string,
    tokenValue: string,
    tokenLifeDuration: number //time in second
) => {
    const cookieStore = await cookies();

    cookieStore.set(
        tokenName, 
        tokenValue, 
        
    {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: tokenLifeDuration,
    });
};

export const getToken = async ( tokenName: string ) => {
    const cookieStore = await cookies()
    return cookieStore.get(tokenName)?.value
}

export const clearTokens = async (tokenNames: string[]) => {
    const cookieStore = await cookies();
    tokenNames.forEach(name => {
        cookieStore.delete(name)
    })
};