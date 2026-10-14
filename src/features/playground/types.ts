import type { ComponentType } from 'react'

/** Un parámetro ajustable. El panel de control se genera a partir de `kind`. */
export type Param =
  | { kind: 'range'; label: string; default: number; min: number; max: number; step?: number }
  | { kind: 'toggle'; label: string; default: boolean }
  | { kind: 'color'; label: string; default: string }
  | { kind: 'select'; label: string; default: string; options: readonly string[] }

export type ParamValue = number | boolean | string
export type ParamSchema = Record<string, Param>

type ValueOf<P extends Param> = P extends { kind: 'range' }
  ? number
  : P extends { kind: 'toggle' }
    ? boolean
    : string

/** Valores actuales de un esquema, p. ej. `{ stiffness: number; snapBack: boolean }` */
export type ParamValues<S extends ParamSchema> = { [K in keyof S]: ValueOf<S[K]> }

export interface Widget<S extends ParamSchema> {
  id: string
  title: string
  description: string
  schema: S
  Component: ComponentType<{ params: ParamValues<S> }>
}

// El registro mezcla widgets con esquemas distintos, así que borra el tipo concreto.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyWidget = Widget<any>

export function defineWidget<S extends ParamSchema>(widget: Widget<S>): Widget<S> {
  return widget
}
