<script lang="ts">
  import { inicialDe, type Persona } from '../core/grupo'

  let { persona }: { persona: Persona } = $props()

  // S11: una foto que no carga (sin conexión, o ya no está) se ve como la inicial, nunca como una imagen rota.
  let sinCargar = $state<string | null>(null)
</script>

{#if persona.foto && sinCargar !== persona.foto}
  <img
    class="avatar"
    src={persona.foto}
    alt=""
    width="40"
    height="40"
    referrerpolicy="no-referrer"
    onerror={() => (sinCargar = persona.foto)}
  />
{:else}
  <span class="avatar inicial" aria-hidden="true">{inicialDe(persona.nombre)}</span>
{/if}
