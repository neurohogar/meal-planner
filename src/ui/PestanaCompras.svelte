<script lang="ts">
  import { accionesDeLaLinea, type LineaDeCompras } from '../core/compras'
  import { NOMBRE_DE_RANGO, OPCIONES_DE_RANGO, textoDelRango, type Rango } from '../core/rango'
  import Avisos from './Avisos.svelte'
  import { cambiarElTilde, comprasEstado, elegirElRango, escribirLaFecha, listaDeCompras, rangoElegido } from './compras.svelte'
  import { focoAlTildar } from '../core/lugar'
  import { conservarElLugarAlTildar } from './lugar.svelte'

  const elegido = $derived(rangoElegido())
  const lista = $derived(listaDeCompras())

  // La casilla muestra lo que confirmó la base: se deja como estaba y la lista cambia cuando llega la confirmación.
  function alTocar(evento: Event & { currentTarget: HTMLInputElement }, rango: Rango, linea: LineaDeCompras) {
    evento.currentTarget.checked = linea.tildado
    // S10, S14, S18: el ítem cambia de lugar en la lista; la pantalla se queda donde estaba y el foco sigue en él.
    void conservarElLugarAlTildar(
      () => cambiarElTilde(rango, linea.item, accionesDeLaLinea(linea)[0] === 'tildar'),
      focoAlTildar(linea.item),
    )
  }
</script>

<Avisos />
<section class="compras">
  {#if comprasEstado.aviso}
    <p class="aviso" role="alert">{comprasEstado.aviso}</p>
  {/if}

  <div class="rangos" role="group" aria-label="Rango">
    {#each OPCIONES_DE_RANGO as opcion (opcion)}
      <button type="button" aria-pressed={comprasEstado.opcion === opcion} onclick={() => elegirElRango(opcion)}>
        {NOMBRE_DE_RANGO[opcion]}
      </button>
    {/each}
  </div>

  {#if comprasEstado.opcion === 'elegir-fechas'}
    <div class="fechas">
      <label>
        Fecha de inicio
        <input
          type="date"
          name="inicio"
          value={comprasEstado.inicio}
          oninput={(e) => escribirLaFecha('inicio', e.currentTarget.value)}
        />
      </label>
      <label>
        Fecha de fin
        <input
          type="date"
          name="fin"
          value={comprasEstado.fin}
          oninput={(e) => escribirLaFecha('fin', e.currentTarget.value)}
        />
      </label>
    </div>
  {/if}

  {#if elegido.tipo === 'rango'}
    <h2 class="fechas-del-rango" data-testid="fechas-del-rango">{textoDelRango(elegido.rango)}</h2>
  {:else if elegido.tipo === 'error' || elegido.tipo === 'sin-guardar'}
    <p class="error" role="alert">{elegido.error}</p>
  {/if}

  {#if elegido.tipo === 'rango'}
    {#if !lista}
      {#if !comprasEstado.aviso}
        <p class="suave" role="status">Cargando…</p>
      {/if}
    {:else if lista.mensaje}
      <p class="suave" data-testid="mensaje-de-compras">{lista.mensaje}</p>
    {:else}
      <ul class="lista-de-compras">
        {#each lista.lineas as linea (linea.item.clave)}
          <li class:tildado={linea.tildado}>
            <label>
              <input type="checkbox" data-foco="item:{linea.item.clave}" checked={linea.tildado} onchange={(e) => alTocar(e, lista.rango, linea)} />
              <span class="texto-del-item">{linea.item.texto}</span>
            </label>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</section>
