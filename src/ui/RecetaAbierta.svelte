<script lang="ts">
  import { textoDeCarbohidratos, textoDeIngrediente, textoDePorciones } from '../core/receta'
  import { prendido } from './conexion.svelte'
  import PreguntaDeRecetas from './PreguntaDeRecetas.svelte'
  import { editarReceta, pedirBorrar, recetaAbierta, recetasEstado, volverALaListaDeRecetas } from './recetas.svelte'

  const receta = $derived(recetaAbierta())
  const porciones = $derived(receta ? textoDePorciones(receta.porciones) : null)
  const carbohidratos = $derived(receta ? textoDeCarbohidratos(receta.carbohidratosPorPorcion) : null)
  const ocupada = $derived(recetasEstado.ocupado || recetasEstado.pregunta !== null)
</script>

{#if receta}
  <section>
    <button type="button" class="secundario volver" onclick={volverALaListaDeRecetas} disabled={recetasEstado.ocupado}>Volver</button>
    <!-- S1, S15: la pregunta y el aviso se ven sin desplazarse. -->
    {#if recetasEstado.aviso || recetasEstado.pregunta}
      <div class="a-la-vista">
        {#if recetasEstado.aviso}
          <p class="aviso" role="alert">{recetasEstado.aviso}</p>
        {/if}
        <PreguntaDeRecetas />
      </div>
    {/if}
    <h2 tabindex="-1" data-foco="titulo">{receta.nombre}</h2>
    {#if porciones}
      <p class="dato">{porciones}</p>
    {/if}
    {#if carbohidratos}
      <p class="dato">{carbohidratos}</p>
    {/if}
    {#if receta.ingredientes.length > 0}
      <h3>Ingredientes</h3>
      <ul class="ingredientes">
        {#each receta.ingredientes as ingrediente (ingrediente.id)}
          <li>{textoDeIngrediente(ingrediente)}</li>
        {/each}
      </ul>
    {/if}
    {#if receta.nota}
      <h3>Nota</h3>
      <p class="nota">{receta.nota}</p>
    {/if}
    <div class="botones pie">
      <button type="button" data-foco="boton:Editar" onclick={editarReceta} disabled={ocupada || !prendido('editar-receta')}>Editar</button>
      <button type="button" onclick={pedirBorrar} disabled={ocupada || !prendido('borrar-receta')}>Borrar</button>
    </div>
  </section>
{/if}
