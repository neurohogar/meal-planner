<script lang="ts">
  import { cancelarLaPregunta, confirmarLaPregunta, recetasEstado } from './recetas.svelte'

  const pregunta = $derived(recetasEstado.pregunta)
</script>

{#if pregunta}
  <div class="confirmacion" role="alertdialog" aria-modal="true" aria-label="Confirmación">
    <p>{pregunta.texto}</p>
    <div class="botones">
      <button type="button" onclick={cancelarLaPregunta} disabled={recetasEstado.ocupado}>Cancelar</button>
      <button type="button" class="primario" onclick={confirmarLaPregunta} disabled={recetasEstado.ocupado}>Confirmar</button>
    </div>
  </div>
{/if}
