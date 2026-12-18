import { useState } from 'react';
import { AnimatedMedia } from './AnimatedMedia';
import { Lightbox } from './Lightbox';
import { MediaFrame } from './MediaFrame';

export function Gallery({ items = [], ratio = '4/3' }) {
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  let animatedUsed = false;

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => {
          const allowAnimatedHere = item.isAnimated && !animatedUsed;
          if (allowAnimatedHere) animatedUsed = true;

          return allowAnimatedHere ? (
            <div key={item.id} className="flex flex-col">
              <AnimatedMedia
                item={item}
                ratio={ratio}
                tilt={idx % 2 === 0 ? 'left' : 'none'}
                overlayCaption={false}
              />
            </div>
          ) : (
            <MediaFrame
              key={item.id}
              item={item}
              ratio={ratio}
              tilt={idx % 3 === 1 ? 'right' : 'none'}
              onClick={() => setLightboxIdx(idx)}
            />
          );
        })}
      </div>

      <Lightbox
        items={items}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(-1)}
        onChangeIndex={setLightboxIdx}
      />
    </>
  );
}
