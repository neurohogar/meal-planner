<script lang="ts">
  import { COMO_SUMARSE } from '../core/textos'
  import Avisos from './Avisos.svelte'
  import Confirmacion from './Confirmacion.svelte'
  import { cancelarCrear, cerrarSesion, crearGrupo, empezarACrear, estado } from './estado.svelte'

  let nombre = $state('')
  let campo = $state<HTMLInputElement>()

  // S5: el campo aparece al tocar «Crear un grupo»; el foco va ahí solo cuando aparece, no en otras relecturas.
  $effect(() => {
    campo?.focus()
  })
</script>

<section>
  <Avisos />
  {#if estado.pendiente}
    <div class="a-la-vista"><Confirmacion /></div>
  {:else if estado.creando}
    <form
      onsubmit={(e) => {
        e.preventDefault()
        void crearGrupo(nombre)
      }}
    >
      <label>
        Nombre del grupo
        <input
          name="nombre"
          bind:this={campo}
          bind:value={nombre}
          autocomplete="off"
          aria-invalid={estado.errorDeNombre ? 'true' : undefined}
          aria-describedby={estado.errorDeNombre ? 'error-del-nombre' : undefined}
        />
      </label>
      {#if estado.errorDeNombre}
        <p class="error" id="error-del-nombre" role="alert">{estado.errorDeNombre}</p>
      {/if}
      <div class="botones">
        <button type="button" onclick={cancelarCrear} disabled={estado.ocupado}>Cancelar</button>
        <button type="submit" class="primario" disabled={estado.ocupado}>Crear</button>
      </div>
    </form>
  {:else}
    <button class="primario" type="button" onclick={empezarACrear}>Crear un grupo</button>
    <p class="suave">{COMO_SUMARSE}</p>
  {/if}
  <button class="secundario" type="button" onclick={cerrarSesion} disabled={estado.ocupado}>Cerrar sesión</button>
</section>
