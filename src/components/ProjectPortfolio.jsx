import { useState } from 'react'
import ProjectLightbox from './ProjectLightbox.jsx'
import { projectFilters, projectPhotos } from '../data/projectPhotos.js'

export default function ProjectPortfolio({ eagerCount = 4 } = {}) {
  const [filter, setFilter] = useState('all')
  const [activeIndex, setActiveIndex] = useState(null)
  const visiblePhotos = filter === 'all'
    ? projectPhotos
    : projectPhotos.filter((photo) => photo.category === filter)

  return (
    <>
      <div className="project-gallery-toolbar">
        <div className="project-gallery-filters" role="group" aria-label="Filter project photographs">
          {projectFilters.map(({ id, label }) => (
            <button
              key={id}
              className={filter === id ? 'project-gallery-filter active' : 'project-gallery-filter'}
              type="button"
              aria-pressed={filter === id}
              onClick={() => {
                setFilter(id)
                setActiveIndex(null)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="project-gallery-count" aria-live="polite">{visiblePhotos.length} {visiblePhotos.length === 1 ? 'project' : 'projects'}</p>
      </div>
      <div className={filter === 'all' ? 'project-gallery-grid' : 'project-gallery-grid project-gallery-grid-filtered'}>
        {visiblePhotos.map((photo, index) => {
          return (
            <button
              key={photo.id}
              className="project-gallery-card"
              type="button"
              aria-label={`View project photo: ${photo.title}`}
              onClick={() => setActiveIndex(index)}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading={index < eagerCount ? 'eager' : 'lazy'}
                fetchPriority={index === 0 && eagerCount > 0 ? 'high' : 'auto'}
                decoding="async"
              />
              <span className="project-gallery-caption">
                <span>{photo.categoryLabel}</span>
                <strong>{photo.title}</strong>
              </span>
            </button>
          )
        })}
      </div>
      <ProjectLightbox
        photos={visiblePhotos}
        activeIndex={activeIndex}
        onChange={setActiveIndex}
        onClose={() => setActiveIndex(null)}
      />
    </>
  )
}
