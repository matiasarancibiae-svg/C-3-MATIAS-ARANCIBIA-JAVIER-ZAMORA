export default defineEventHandler(async () => {
    return await prisma.perfil.findMany({
        orderBy: { nombre: 'asc' }
    });
})