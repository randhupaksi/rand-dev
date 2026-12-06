export type AboutProfile = {
  name: string
  role: string
  education: string
  summary: string
  statement: string
  tags: string[]
}

export type ExpertiseItem = {
  title: string
  description: string
  bullets: string[]
}

export type ProcessStep = {
  step: string
  title: string
  description: string
}

export type ToolGroup = {
  kind: 'build' | 'data' | 'design'
  title: string
  description: string
  items: string[]
  usedInProjectSlugs: string[]
  layers?: string[]
}

export type HomeCta = {
  title: string
  description: string
  primaryLabel: string
  secondaryLabel: string
}
