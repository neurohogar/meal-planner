<script lang="ts">
  import { COMIDAS } from '../core/dia'
  import { fechaCompleta } from '../core/mes'
  import { calendarioEstado, volverAlMes } from './calendario.svelte'
  import ComidaDelDetalle from './ComidaDelDetalle.svelte'
  import { recetasEstado } from './recetas.svelte'

  const fecha = $derived(calendarioEstado.dia)
</script>

{#if fecha}
  <section class="detalle">
    <button type="button" class="secundario volver" onclick={volverAlMes}>Volver</button>
    <h2>{fechaCompleta(fecha)}</h2>
    {#if recetasEstado.avisoDeLista}
      <p class="aviso" role="alert">{recetasEstado.avisoDeLista}</p>
    {/if}
    {#if calendarioEstado.aviso}
      <p class="aviso" role="alert">{calendarioEstado.aviso}</p>
    {/if}
    {#each COMIDAS as comida (comida)}
      <ComidaDelDetalle {comida} {fecha} />
    {/each}
  </section>
{/if}
