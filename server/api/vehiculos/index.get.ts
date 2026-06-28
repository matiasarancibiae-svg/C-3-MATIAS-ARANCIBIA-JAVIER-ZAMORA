export default defineEventHandler(async () => {
    return await prisma.vehiculo.findMany({
        orderBy: { modelo: 'asc' }
    })
})