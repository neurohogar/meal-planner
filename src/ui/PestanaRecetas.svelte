<script lang="ts">
  import Avisos from './Avisos.svelte'
  import FormularioDeReceta from './FormularioDeReceta.svelte'
  import ListaDeRecetas from './ListaDeRecetas.svelte'
  import RecetaAbierta from './RecetaAbierta.svelte'
  import { recetaAbierta, recetasEstado } from './recetas.svelte'
</script>

<Avisos />
{#if recetasEstado.origen !== null}
  <ListaDeRecetas />
{:else if recetasEstado.vista === 'formulario'}
  <FormularioDeReceta />
{:else if recetasEstado.vista === 'receta' && recetaAbierta()}
  <RecetaAbierta />
{:else}
  <ListaDeRecetas />
{/if}
