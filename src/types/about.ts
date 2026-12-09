export type ProfileHighlight = {
  projectSlug: string
  fact: string
  teaser: string
  description: string
}

export type SkillGroup = {
  title: string
  description: string
  items: string[]
  isAdditional?: boolean
}

export type JourneyKind = 'work' | 'award' | 'mentoring' | 'education'

export type JourneyItem = {
  period: string
  title: string
  organization: string
  organizationHref?: string
  description: string
  kind: JourneyKind
  projectSlug?: string
  metric?: {
    value: string
    label: string
  }
  evidence?: {
    label: string
    href: string
  }
}

export type FaqItem = {
  question: string
  answer: string
}

export type FaqGroup = {
  title: string
  eyebrow: string
  description: string
  items: FaqItem[]
}
