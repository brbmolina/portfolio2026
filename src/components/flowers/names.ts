/** Nombres de las flores; se usan en el campo `icon` de cada proyecto (src/content/projects) */
export const FLOWER_NAMES = ['star', 'clover', 'daisy', 'medallion', 'bloom'] as const

export type FlowerName = (typeof FLOWER_NAMES)[number]
