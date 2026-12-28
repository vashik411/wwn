import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export default function ProjectLightbox({ photos, activeIndex, onChange, onClose }) {
  const dialogRef = useRef(null)
  const touchStartX = useRef(null)
  const isOpen = activeIndex !== null
  const photo = isOpen ? photos[activeIndex] : null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !isOpen) return undefined

    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [isOpen])

  function navigate(direction) {
    onChange((activeIndex + direction + photos.length) % photos.length)
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      navigate(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      navigate(-1)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    }
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null) return
    const distance = event.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(distance) > 48) navigate(distance < 0 ? 1 : -1)
  }

  return (
    <dialog
      ref={dialogRef}
      className="project-lightbox"
      aria-label="Project photo viewer"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onKeyDown={handleKeyDown}
    >
      {photo && (
        <div className="project-lightbox-content">
          <div className="project-lightbox-topline">
            <span>{photo.categoryLabel}</span>
            <span aria-live="polite">{activeIndex + 1} / {photos.length}</span>
            <button className="project-lightbox-close" type="button" aria-label="Close photo viewer" onClick={onClose}><X size={22} /></button>
          </div>
          <div
            className="project-lightbox-stage"
            onTouchStart={(event) => { touchStartX.current = event.changedTouches[0].clientX }}
            onTouchEnd={handleTouchEnd}
          >
            <button className="project-lightbox-nav project-lightbox-previous" type="button" aria-label="Previous project photo" onClick={() => navigate(-1)}><ChevronLeft size={25} /></button>
            <img className="project-lightbox-image" src={photo.src} alt={photo.alt} />
            <button className="project-lightbox-nav project-lightbox-next" type="button" aria-label="Next project photo" onClick={() => navigate(1)}><ChevronRight size={25} /></button>
          </div>
          <div className="project-lightbox-caption">
            <h2>{photo.title}</h2>
            <p>{photo.alt}</p>
          </div>
        </div>
      )}
    </dialog>
  )
}
