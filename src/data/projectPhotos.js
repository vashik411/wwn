import project01 from '../assets/projects/fencing-project-01.webp'
import project02 from '../assets/projects/fencing-project-02.webp'
import project03 from '../assets/projects/fencing-project-03.webp'
import project04 from '../assets/projects/fencing-project-04.webp'
import project05 from '../assets/projects/fencing-project-05.webp'
import project06 from '../assets/projects/fencing-project-06.webp'
import project07 from '../assets/projects/fencing-project-07.webp'

export const projectFilters = [
  { id: 'all', label: 'All Projects' },
  { id: 'boundary', label: 'Boundary Fencing' },
  { id: 'agricultural', label: 'Agricultural Fencing' },
  { id: 'property', label: 'Property Fencing' },
]

export const projectPhotos = [
  {
    id: 'green-field-boundary',
    src: project02,
    alt: 'Long chain link fence with green and white concrete posts beside green land and palm trees.',
    title: 'A long fence line through green farmland',
    category: 'agricultural',
    categoryLabel: 'Agricultural Fencing',
  },
  {
    id: 'painted-post-property',
    src: project01,
    alt: 'Chain link fencing with concrete posts painted green, white, and orange beside a property.',
    title: 'Concrete-post fencing beside a property',
    category: 'property',
    categoryLabel: 'Property Fencing',
  },
  {
    id: 'cultivated-land-boundary',
    src: project03,
    alt: 'Chain link fence with white and green posts following the edge of a cultivated field.',
    title: 'Boundary fencing around cultivated land',
    category: 'agricultural',
    categoryLabel: 'Agricultural Fencing',
  },
  {
    id: 'open-field-boundary',
    src: project04,
    alt: 'Chain link fencing with painted concrete posts running across open green land.',
    title: 'A fence line across open land',
    category: 'boundary',
    categoryLabel: 'Boundary Fencing',
  },
  {
    id: 'open-site-perimeter',
    src: project05,
    alt: 'Chain link fence with white concrete posts and red tops enclosing an open plot.',
    title: 'Perimeter fencing around an open site',
    category: 'property',
    categoryLabel: 'Property Fencing',
  },
  {
    id: 'roadside-boundary',
    src: project06,
    alt: 'Roadside chain link fence with painted concrete posts along an open property boundary.',
    title: 'Roadside boundary fencing',
    category: 'boundary',
    categoryLabel: 'Boundary Fencing',
  },
  {
    id: 'rural-long-boundary',
    src: project07,
    alt: 'Long chain link fence with red and white concrete posts beside open grassland.',
    title: 'A long boundary across open rural land',
    category: 'agricultural',
    categoryLabel: 'Agricultural Fencing',
  },
]
