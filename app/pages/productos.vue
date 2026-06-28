<script setup lang="ts">
    import { z } from 'zod'
    import type { TipoVehiculo } from '../types/tipos'
    import type { Vehiculo } from '../types/vehiculo'

    definePageMeta({ middleware: ['admin'] })

    // 1. Obtención de datos
    const { data: vehiculos, refresh: refreshVehiculos } = await useFetch<Vehiculo[]>('/api/vehiculos')
    const { data: rawTipos, refresh: refreshTipos } = await useFetch<TipoVehiculo[]>('/api/tipos')

    const tipos = computed(() => rawTipos.value ?? [])

    // 2. Estado para el formulario de Agregar Vehículo
    const mostrarFormAgregar = ref(false)
    const guardandoVehiculo = ref(false)
    const errorFormAgregar = ref('')

    const formNuevoVehiculo = reactive({
        modelo: '',
        precio: 0,
        descripcion: '',
        tipoVehiculoId: undefined as number | undefined
    })

    // 3. Estado para el nuevo modal de Tipo
    const mostrarFormTipo = ref(false)
    const formNuevoTipo = reactive({ nombre: '' })

    const schemaNuevoVehiculo = z.object({
        modelo: z.string().min(2, 'El modelo es obligatorio'),
        precio: z.number().min(1000, 'El precio debe ser mayor a 1000'),
        descripcion: z.string().max(100, 'Máximo 100 caracteres').optional().or(z.literal('')),
        tipoVehiculoId: z.number().min(1, 'Debes seleccionar un tipo de vehículo')
    })

    // 4. Funciones
    function cerrarFormAgregar() {
        mostrarFormAgregar.value = false
        Object.assign(formNuevoVehiculo, { modelo: '', precio: 0, descripcion: '', tipoVehiculoId: undefined })
        errorFormAgregar.value = ''
    }

    async function guardarVehiculo() {
        guardandoVehiculo.value = true
        errorFormAgregar.value = ''
        try {
            await $fetch('/api/vehiculos', { method: 'POST', body: formNuevoVehiculo })
            cerrarFormAgregar()
            await refreshVehiculos()
        } catch (err: any) {
            errorFormAgregar.value = 'No se pudo crear el vehículo. Revisa los datos.'
        } finally {
            guardandoVehiculo.value = false
        }
    }

    async function guardarTipo() {
        try {
            await $fetch('/api/tipos', { method: 'POST', body: formNuevoTipo })
            mostrarFormTipo.value = false
            formNuevoTipo.nombre = ''
            await refreshTipos()
        } catch (err) {
            alert('No se pudo crear el tipo.')
        }
    }


async function eliminarVehiculo(id: number) {
  if (!confirm('¿Estás seguro de eliminar este vehículo?')) return;
  
  await $fetch(`/api/vehiculos/${id}`, {
    method: 'DELETE'
  });
  await refreshVehiculos(); // Esto recarga la lista automáticamente
}
</script>

<template>
    <BaseFormModal
        v-model:open="mostrarFormAgregar" 
        title="Agregar Vehículo"
        description="Completa los datos para registrar un nuevo vehículo en la flota."
    >
        <UForm 
            class="space-y-4" 
            :state="formNuevoVehiculo" 
            :schema="schemaNuevoVehiculo" 
            :validate-on="[]" 
            @submit="guardarVehiculo"
        > 
            <UFormField label="Modelo" name="modelo">
                <UInput v-model="formNuevoVehiculo.modelo" color="neutral" variant="outline" class="w-full" placeholder="Ej: Toyota Corolla" />
            </UFormField>

            <UFormField label="Precio por día" name="precio">
                <UInput v-model.number="formNuevoVehiculo.precio" type="number" color="neutral" variant="outline" class="w-full" placeholder="Ej: 25000" />
            </UFormField>

            <UFormField label="Tipo de Vehículo" name="tipoVehiculoId">
                <USelect 
                    v-model="formNuevoVehiculo.tipoVehiculoId" 
                    :items="tipos"
                    label-key="nombre"
                    value-key="id"
                    placeholder="Selecciona el tipo"
                    class="w-full"
                />
            </UFormField>

            <UFormField label="Descripción" name="descripcion">
                <UTextarea v-model="formNuevoVehiculo.descripcion" color="neutral" variant="outline" class="w-full" placeholder="Breve descripción del vehículo" />
            </UFormField>

            <UAlert v-if="errorFormAgregar" color="error" variant="soft" icon="i-heroicons-exclamation-circle" :title="errorFormAgregar" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarFormAgregar">Cancelar</UButton>
                <UButton type="submit" color="neutral" icon="i-heroicons-check" :loading="guardandoVehiculo" :ui="formBtnCTOUi">Agregar Vehículo</UButton>
            </div>
        </UForm>
    </BaseFormModal>

    <BaseFormModal v-model:open="mostrarFormTipo" title="Agregar Tipo de Vehículo">
    <UForm :state="formNuevoTipo" @submit="guardarTipo" class="space-y-4">
        <UFormField label="Nombre del Tipo" name="nombre">
            <UInput 
                v-model="formNuevoTipo.nombre" 
                color="neutral" 
                variant="outline" 
                class="w-full" 
                placeholder="Ej: Camioneta" 
            />
        </UFormField>

        <div class="flex justify-end gap-3 pt-2">
            <UButton 
                type="button" 
                color="neutral" 
                variant="subtle" 
                @click="mostrarFormTipo = false"
            >
                Cancelar
            </UButton>
            
            <UButton 
                type="submit" 
                color="neutral" 
                icon="i-heroicons-check" 
                :ui="formBtnCTOUi"
            >
                Confirmar
            </UButton>
        </div>
    </UForm>
</BaseFormModal>

    <div class="space-y-8">
        <section class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <h1 class="text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">Inventario de Productos</h1>
                <p class="mt-3 max-w-2xl text-base leading-7 text-brand-gray/80">Vista para control de stock de productos.</p>
            </div>

            <div class="flex gap-3">
                <UButton @click="mostrarFormTipo = true" variant="outline" color="neutral" icon="i-heroicons-plus" :ui="formBtnOutlineCTOUi">Agregar tipo</UButton>
                <UButton @click="mostrarFormAgregar = true" variant="outline" color="neutral" icon="i-heroicons-plus" :ui="formBtnOutlineCTOUi">Agregar Vehículo</UButton>
            </div>
        </section>

        <section class="w-full">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mx-auto max-w-7xl px-4 rounded-2xl gap-3 py-4">
        <div v-for="vehiculo in vehiculos" :key="vehiculo.id" class="bg-white rounded-lg shadow-md border border-gray-200 p-4">
            <div class="flex justify-between items-start">
                <h2 class="text-xl font-bold">{{ vehiculo.modelo }}</h2>
                
                <UTooltip text="Eliminar vehículo">
                    <UButton 
    icon="i-lucide-trash-2" 
    variant="soft" 
    size="xs"
    class="rounded-full bg-brand-red/12 text-brand-red hover:bg-brand-red/24"
    @click="eliminarVehiculo(vehiculo.id)"
/>
                </UTooltip>
            </div>

            <p class="text-gray-600">${{ vehiculo.precio }} / día</p>
            <p class="text-gray-500 text-sm mt-1">{{ vehiculo.descripcion }}</p>
        </div>
    </div>
</section>
    </div>
</template>