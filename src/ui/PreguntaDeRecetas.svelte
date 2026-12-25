<script lang="ts">
  import { prendido } from './conexion.svelte'
  import { cancelarLaPregunta, confirmarLaPregunta, recetasEstado } from './recetas.svelte'

  const pregunta = $derived(recetasEstado.pregunta)
  // «Borrar» cambia el grupo; confirmar «¿Descartar los cambios?» solo cierra el formulario.
  const sePuedeConfirmar = $derived(prendido(pregunta?.tipo === 'borrar' ? 'confirmar-cambio' : 'descartar-cambios'))
</script>

{#if pregunta}
  <div class="confirmacion" role="alertdialog" aria-modal="true" aria-label="Confirmación">
    <p>{pregunta.texto}</p>
    <div class="botones">
      <button type="button" onclick={cancelarLaPregunta} disabled={recetasEstado.ocupado}>Cancelar</button>
      <button type="button" class="primario" onclick={confirmarLaPregunta} disabled={recetasEstado.ocupado || !sePuedeConfirmar}>Confirmar</button>
    </div>
  </div>
{/if}
