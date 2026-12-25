<script lang="ts">
  import { sugerencias } from '../core/receta'
  import type { CampoDeFila } from '../core/receta'
  import { prendido } from './conexion.svelte'
  import PreguntaDeRecetas from './PreguntaDeRecetas.svelte'
  import {
    agregarUnaFila,
    escribirEnElCampo,
    escribirEnLaFila,
    guardar,
    pedirCancelar,
    quitarUnaFila,
    recetasEstado,
  } from './recetas.svelte'

  const formulario = $derived(recetasEstado.formulario)
  const errores = $derived(recetasEstado.errores)
  const bloqueado = $derived(recetasEstado.ocupado || recetasEstado.pregunta !== null)

  /** El campo de ingrediente que tiene el foco: ahí salen las sugerencias (S16). */
  let enfocado = $state<{ clave: string; campo: 'nombre' | 'unidad' } | null>(null)

  const opciones = $derived.by(() => {
    if (!enfocado || !formulario) return []
    const fila = formulario.filas.find((f) => f.clave === enfocado!.clave)
    return fila ? sugerencias(recetasEstado.recetas, enfocado.campo, fila[enfocado.campo]) : []
  })

  function elegir(clave: string, campo: 'nombre' | 'unidad', texto: string) {
    escribirEnLaFila(clave, campo, texto)
    enfocado = null
  }

  const camposDeFila: CampoDeFila[] = ['nombre', 'cantidad', 'unidad']
</script>

{#if formulario}
  <form
    onsubmit={(e) => {
      e.preventDefault()
      void guardar()
    }}
  >
    <h2>{recetasEstado.abierta === null ? 'Agregar receta' : 'Editar receta'}</h2>
    {#if recetasEstado.avisoDelFormulario}
      <p class="aviso" role="status">{recetasEstado.avisoDelFormulario}</p>
    {/if}
    {#if recetasEstado.aviso}
      <p class="aviso" role="alert">{recetasEstado.aviso}</p>
    {/if}
    <PreguntaDeRecetas />
    <fieldset disabled={bloqueado}>
      <label>
        Nombre de la receta
        <input
          name="nombre"
          autocomplete="off"
          value={formulario.campos.nombre}
          oninput={(e) => escribirEnElCampo('nombre', e.currentTarget.value)}
        />
      </label>
      {#if errores?.campos.nombre ?? recetasEstado.errorDeNombre}
        <p class="error" role="alert">{errores?.campos.nombre ?? recetasEstado.errorDeNombre}</p>
      {/if}

      <h3>Ingredientes</h3>
      <ul class="filas">
        {#each formulario.filas as fila (fila.clave)}
          <li class="fila-de-ingrediente">
            <div class="con-sugerencias">
              <input
                class="nombre-del-ingrediente"
                aria-label="Nombre del ingrediente"
                placeholder="Ingrediente"
                autocomplete="off"
                value={fila.nombre}
                oninput={(e) => escribirEnLaFila(fila.clave, 'nombre', e.currentTarget.value)}
                onfocus={() => (enfocado = { clave: fila.clave, campo: 'nombre' })}
                onblur={() => (enfocado = null)}
              />
              {#if enfocado?.clave === fila.clave && enfocado.campo === 'nombre' && opciones.length > 0}
                <ul class="sugerencias" aria-label="Sugerencias de ingredientes">
                  {#each opciones as opcion (opcion)}
                    <li>
                      <button type="button" class="sugerencia" onmousedown={(e) => e.preventDefault()} onclick={() => elegir(fila.clave, 'nombre', opcion)}>{opcion}</button>
                    </li>
                  {/each}
                </ul>
              {/if}
            </div>
            <input
              class="cantidad"
              aria-label="Cantidad"
              placeholder="Cantidad"
              inputmode="decimal"
              autocomplete="off"
              value={fila.cantidad}
              oninput={(e) => escribirEnLaFila(fila.clave, 'cantidad', e.currentTarget.value)}
            />
            <div class="con-sugerencias">
              <input
                class="unidad"
                aria-label="Unidad"
                placeholder="Unidad"
                autocomplete="off"
                value={fila.unidad}
                oninput={(e) => escribirEnLaFila(fila.clave, 'unidad', e.currentTarget.value)}
                onfocus={() => (enfocado = { clave: fila.clave, campo: 'unidad' })}
                onblur={() => (enfocado = null)}
              />
              {#if enfocado?.clave === fila.clave && enfocado.campo === 'unidad' && opciones.length > 0}
                <ul class="sugerencias" aria-label="Sugerencias de unidades">
                  {#each opciones as opcion (opcion)}
                    <li>
                      <button type="button" class="sugerencia" onmousedown={(e) => e.preventDefault()} onclick={() => elegir(fila.clave, 'unidad', opcion)}>{opcion}</button>
                    </li>
                  {/each}
                </ul>
              {/if}
            </div>
            <button type="button" class="chico" onclick={() => quitarUnaFila(fila.clave)}>Quitar</button>
            {#each camposDeFila as campo (campo)}
              {#if errores?.filas[fila.clave]?.[campo]}
                <p class="error en-la-fila" role="alert">{errores?.filas[fila.clave]?.[campo]}</p>
              {/if}
            {/each}
          </li>
        {/each}
      </ul>
      <button type="button" class="chico" onclick={agregarUnaFila}>Agregar ingrediente</button>

      <label>
        Porciones
        <input
          name="porciones"
          inputmode="numeric"
          autocomplete="off"
          value={formulario.campos.porciones}
          oninput={(e) => escribirEnElCampo('porciones', e.currentTarget.value)}
        />
      </label>
      {#if errores?.campos.porciones}
        <p class="error" role="alert">{errores.campos.porciones}</p>
      {/if}

      <label>
        Carbohidratos por porción (g)
        <input
          name="carbohidratos"
          inputmode="numeric"
          autocomplete="off"
          value={formulario.campos.carbohidratosPorPorcion}
          oninput={(e) => escribirEnElCampo('carbohidratosPorPorcion', e.currentTarget.value)}
        />
      </label>
      {#if errores?.campos.carbohidratosPorPorcion}
        <p class="error" role="alert">{errores.campos.carbohidratosPorPorcion}</p>
      {/if}

      <label>
        Nota
        <textarea
          name="nota"
          rows="3"
          value={formulario.campos.nota}
          oninput={(e) => escribirEnElCampo('nota', e.currentTarget.value)}
        ></textarea>
      </label>
      {#if errores?.campos.nota}
        <p class="error" role="alert">{errores.campos.nota}</p>
      {/if}

      <div class="botones pie">
        <button type="button" onclick={pedirCancelar}>Cancelar</button>
        <button type="submit" class="primario" disabled={!prendido('guardar-receta')}>Guardar</button>
      </div>
    </fieldset>
  </form>
{/if}
