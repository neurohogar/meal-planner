<script lang="ts">
  import { mensajeDeLista, recetasDeLaLista } from '../core/receta'
  import { AGREGAR_RECETA } from '../core/textos'
  import { prendido } from './conexion.svelte'
  import { abrirReceta, nuevaReceta, recetasConocidas, recetasEstado } from './recetas.svelte'

  const visibles = $derived(recetasDeLaLista(recetasEstado.recetas, recetasEstado.buscado))
  const mensaje = $derived(mensajeDeLista(recetasConocidas(), recetasEstado.buscado))
</script>

<section>
  <!-- S17: el título de la pantalla recibe el foco y lo lee el lector de pantalla; no se ve. -->
  <h2 class="solo-lector" tabindex="-1" data-foco="titulo">Recetas</h2>
  <!-- S3, S15: los avisos se ven sin desplazarse. -->
  {#if recetasEstado.avisoDeLista || recetasEstado.aviso}
    <div class="a-la-vista">
      {#if recetasEstado.avisoDeLista}
        <p class="aviso" role="alert">{recetasEstado.avisoDeLista}</p>
      {/if}
      {#if recetasEstado.aviso}
        <p class="aviso" role="alert">{recetasEstado.aviso}</p>
      {/if}
    </div>
  {/if}
  <div class="buscador">
    <input type="search" name="buscador" aria-label="Buscar" placeholder="Buscar" autocomplete="off" bind:value={recetasEstado.buscado} />
    <button type="button" class="primario mas" data-foco="boton:+" aria-label={AGREGAR_RECETA} onclick={nuevaReceta} disabled={!prendido('agregar-receta')}>+</button>
  </div>
  {#if !recetasEstado.leidas}
    {#if !recetasEstado.aviso}
      <p class="suave" role="status">Cargando…</p>
    {/if}
  {:else if mensaje}
    <p class="suave" data-testid="mensaje-de-lista">{mensaje}</p>
  {:else}
    <ul class="recetas">
      {#each visibles as receta (receta.id)}
        <li><button type="button" class="receta" data-vuelve="receta:{receta.id}" onclick={() => abrirReceta(receta.id)}>{receta.nombre}</button></li>
      {/each}
    </ul>
  {/if}
</section>
