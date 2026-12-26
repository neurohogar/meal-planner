<script lang="ts">
  import { accionesEnElGrupo, aQuienesPuedeSacar } from '../core/grupo'
  import Avatar from './Avatar.svelte'
  import Confirmacion from './Confirmacion.svelte'
  import { pistaDelGrupo } from '../core/pistas'
  import { prendido } from './conexion.svelte'
  import { cerrarSesion, copiarLink, estado, link, nuevoLink, pedirSacar, pedirSalir, verElCalendario } from './estado.svelte'
  import { recetasConocidas } from './recetas.svelte'

  const grupo = $derived(estado.grupo)
  const yo = $derived(estado.sesion?.personaId ?? '')
  const acciones = $derived(grupo ? accionesEnElGrupo(grupo, yo) : [])
  const pista = $derived(pistaDelGrupo(recetasConocidas()))
  const sacables = $derived(grupo ? new Set(aQuienesPuedeSacar(grupo, yo).map((p) => p.id)) : new Set<string>())
</script>

{#if grupo}
  <section>
    <h2>{grupo.nombre}</h2>
    <!-- S15: los avisos y las preguntas de salir, sacar y cambiar de grupo se ven sin desplazarse. -->
    {#if estado.aviso || estado.mensaje || estado.pendiente}
      <div class="a-la-vista">
        {#if estado.aviso}
          <p class="aviso" role="alert">{estado.aviso}</p>
        {/if}
        {#if estado.mensaje}
          <p class="aviso" role="alert">{estado.mensaje}</p>
        {/if}
        <Confirmacion />
      </div>
    {/if}

    {#if pista}
      <div class="pista-del-grupo">
        <p class="destacado">{pista.destacado}</p>
        <p class="suave">{pista.texto}</p>
        <button type="button" class="primario" onclick={verElCalendario}>{pista.boton}</button>
      </div>
    {/if}

    <h3>Miembros</h3>
    <ul class="miembros">
      {#each grupo.miembros as persona (persona.id)}
        <li>
          <Avatar {persona} />
          <span class="nombre">{persona.nombre}</span>
          {#if sacables.has(persona.id)}
            <button type="button" class="chico" onclick={() => pedirSacar(persona)} disabled={estado.ocupado || estado.pendiente !== null || !prendido('sacar')}>Sacar</button>
          {/if}
        </li>
      {/each}
    </ul>

    <h3>Link de invitación</h3>
    <p class="link" data-testid="link">{link()}</p>
    <div class="botones">
      {#if acciones.includes('copiar-link')}
        <button type="button" onclick={copiarLink}>{estado.linkCopiado ? '¡Copiado!' : 'Copiar link'}</button>
      {/if}
      {#if acciones.includes('nuevo-link')}
        <button type="button" onclick={nuevoLink} disabled={estado.ocupado || !prendido('nuevo-link')}>Nuevo link</button>
      {/if}
    </div>

    <div class="botones pie">
      {#if acciones.includes('salir')}
        <button type="button" onclick={pedirSalir} disabled={estado.ocupado || estado.pendiente !== null || !prendido('salir-del-grupo')}>Salir del grupo</button>
      {/if}
      <button type="button" class="secundario" onclick={cerrarSesion} disabled={estado.ocupado}>Cerrar sesión</button>
    </div>
  </section>
{/if}
