export default defineEventHandler(async () => {
    return await prisma.usuario.findMany({
        orderBy: { email: 'asc' },
        include: { 
            perfil: true // Esto incluye los datos del perfil relacionado
        }
    })
})