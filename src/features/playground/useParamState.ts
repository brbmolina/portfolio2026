import { useCallback, useState } from 'react'
import type { ParamSchema, ParamValue, ParamValues } from './types'

function defaultsOf<S extends ParamSchema>(schema: S): ParamValues<S> {
  return Object.fromEntries(
    Object.entries(schema).map(([key, param]) => [key, param.default]),
  ) as ParamValues<S>
}

export function useParamState<S extends ParamSchema>(schema: S) {
  const [values, setValues] = useState(() => defaultsOf(schema))

  const set = useCallback((key: string, value: ParamValue) => {
    setValues((prev) => ({ ...prev, [key]: value }) as ParamValues<S>)
  }, [])

  const reset = useCallback(() => setValues(defaultsOf(schema)), [schema])

  return { values, set, reset }
}
