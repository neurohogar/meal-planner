<script lang="ts">
  import { inicialDe, type Persona } from '../core/grupo'

  let { persona }: { persona: Persona } = $props()
</script>

{#if persona.foto}
  <img class="avatar" src={persona.foto} alt="" width="40" height="40" referrerpolicy="no-referrer" />
{:else}
  <span class="avatar inicial" aria-hidden="true">{inicialDe(persona.nombre)}</span>
{/if}
