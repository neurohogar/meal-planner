<script lang="ts">
  import Avisos from './Avisos.svelte'
  import { calendarioEstado } from './calendario.svelte'
  import DetalleDelDia from './DetalleDelDia.svelte'
  import FormularioDeReceta from './FormularioDeReceta.svelte'
  import MesDelCalendario from './MesDelCalendario.svelte'
  import RecetaAbierta from './RecetaAbierta.svelte'
  import { recetaAbierta, recetasEstado } from './recetas.svelte'

  // S21, S29: la receta y el formulario que se abrieron desde un día se ven acá, y al terminar se vuelve al día.
  const desdeUnDia = $derived(recetasEstado.origen !== null)
</script>

<Avisos />
{#if desdeUnDia && recetasEstado.vista === 'formulario'}
  <FormularioDeReceta />
{:else if desdeUnDia && recetasEstado.vista === 'receta' && recetaAbierta()}
  <RecetaAbierta />
{:else if calendarioEstado.dia}
  <DetalleDelDia />
{:else}
  <MesDelCalendario />
{/if}
