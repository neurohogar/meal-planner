<script lang="ts">
  import { estado } from './estado.svelte'
</script>

{#if estado.aviso}
  <p class="aviso" role="alert">{estado.aviso}</p>
{/if}
{#if estado.mensaje}
  <p class="aviso" role="alert">{estado.mensaje}</p>
{/if}
