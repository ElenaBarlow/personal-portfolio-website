import React from 'react'
import './LoadingSkeleton.css'

function LoadingSkeleton({isFireTheme}) {
  return (
    <>  
       {isFireTheme ? (
          <div className="match-background">
            <div className="match" role="img" aria-label="A drawing of a match burning"></div>
          </div>
        ) : (
          <div className="bubble-background">
            <div className="loading-bubble">
              <div className="bubble-water"></div>
            </div>
          </div>
        )}
    </>
  )
}

export default LoadingSkeleton