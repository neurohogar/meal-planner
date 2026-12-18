<script lang="ts">
  import { COMIDAS, TITULO_DE_COMIDA, recetasDeLaComida, type Dia } from '../core/dia'
  import { recetasEstado } from './recetas.svelte'

  const { dia }: { dia: Dia } = $props()

  /** S5, S10: solo las comidas con recetas, con el nombre actual de cada una. */
  const comidas = $derived(
    COMIDAS.map((comida) => ({ comida, recetas: recetasDeLaComida(dia[comida], recetasEstado.recetas) })).filter(
      ({ recetas }) => recetas.length > 0,
    ),
  )
</script>

{#each comidas as { comida, recetas } (comida)}
  <span class="comida-del-mes">
    <span class="etiqueta">{TITULO_DE_COMIDA[comida]}</span>
    {#each recetas as receta (receta.id)}
      <span class="receta-del-mes">{receta.nombre}</span>
    {/each}
  </span>
{/each}
