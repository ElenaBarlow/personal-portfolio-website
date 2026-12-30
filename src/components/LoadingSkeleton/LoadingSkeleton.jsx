import React from 'react'
import './LoadingSkeleton.css'

function LoadingSkeleton({isFireTheme}) {
  return (
    <div className="loading-curtain" role="status" aria-label="Loading">  
       {isFireTheme ? (
          <div className="match-background" aria-hidden="true">
            <div className="match"></div>
          </div>
        ) : (
          <div className="bubble-background" aria-hidden="true">
            <div className="loading-bubble">
              <div className="bubble-water"></div>
            </div>
          </div>
        )}
    </div>
  )
}

export default LoadingSkeleton