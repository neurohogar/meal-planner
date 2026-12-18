<script lang="ts">
  import { formatearCantidad, textoDePorciones } from '../core/receta'
  import PreguntaDeRecetas from './PreguntaDeRecetas.svelte'
  import { editarReceta, pedirBorrar, recetaAbierta, recetasEstado, volverALaListaDeRecetas } from './recetas.svelte'

  const receta = $derived(recetaAbierta())
  const porciones = $derived(receta ? textoDePorciones(receta.porciones) : null)
  const ocupada = $derived(recetasEstado.ocupado || recetasEstado.pregunta !== null)
</script>

{#if receta}
  <section>
    <button type="button" class="secundario volver" onclick={volverALaListaDeRecetas} disabled={recetasEstado.ocupado}>Volver</button>
    {#if recetasEstado.aviso}
      <p class="aviso" role="alert">{recetasEstado.aviso}</p>
    {/if}
    <PreguntaDeRecetas />
    <h2>{receta.nombre}</h2>
    {#if porciones}
      <p class="dato">{porciones}</p>
    {/if}
    {#if receta.carbohidratosPorPorcion !== null}
      <p class="dato">Carbohidratos por porción: {receta.carbohidratosPorPorcion} g</p>
    {/if}
    {#if receta.ingredientes.length > 0}
      <h3>Ingredientes</h3>
      <ul class="ingredientes">
        {#each receta.ingredientes as ingrediente (ingrediente.id)}
          <li>{[ingrediente.nombre, ingrediente.cantidad === null ? '' : formatearCantidad(ingrediente.cantidad), ingrediente.unidad ?? ''].filter((parte) => parte !== '').join(' ')}</li>
        {/each}
      </ul>
    {/if}
    {#if receta.nota}
      <h3>Nota</h3>
      <p class="nota">{receta.nota}</p>
    {/if}
    <div class="botones pie">
      <button type="button" onclick={editarReceta} disabled={ocupada}>Editar</button>
      <button type="button" onclick={pedirBorrar} disabled={ocupada}>Borrar</button>
    </div>
  </section>
{/if}
