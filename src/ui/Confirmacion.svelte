<script lang="ts">
  import { prendido } from './conexion.svelte'
  import { cancelar, confirmar, estado } from './estado.svelte'

  const pendiente = $derived(estado.pendiente)
</script>

{#if pendiente}
  <div class="confirmacion" role="alertdialog" aria-modal="true" aria-label="Confirmación">
    {#if pendiente.confirmacion.pregunta}
      <p>{pendiente.confirmacion.pregunta}</p>
    {/if}
    {#if pendiente.confirmacion.avisoDeBorrado}
      <p class="peligro">{pendiente.confirmacion.avisoDeBorrado}</p>
    {/if}
    <div class="botones">
      <button type="button" onclick={cancelar} disabled={estado.ocupado}>Cancelar</button>
      <button type="button" class="primario" onclick={confirmar} disabled={estado.ocupado || !prendido('confirmar-cambio')}>Confirmar</button>
    </div>
  </div>
{/if}
