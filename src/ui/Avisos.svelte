<script lang="ts">
  import { estado } from './estado.svelte'
</script>

<!-- S15: los avisos de acciones se ven sin desplazarse. -->
{#if estado.aviso || estado.mensaje}
  <div class="a-la-vista">
    {#if estado.aviso}
      <p class="aviso" role="alert">{estado.aviso}</p>
    {/if}
    {#if estado.mensaje}
      <p class="aviso" role="alert">{estado.mensaje}</p>
    {/if}
  </div>
{/if}
