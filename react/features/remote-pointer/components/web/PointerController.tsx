import React, { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { IReduxState } from '../../../app/types';

import { handlePointerMove, handlePointerClick, hidePointer, showPointer } from '../../actions';
import { getVideoElement } from '../../functions';

/**
 * Component that handles pointer control events when remote pointer is active.
 */
const PointerController: React.FC = () => {
    const dispatch = useDispatch();
    const { active } = useSelector((state: IReduxState) => state['features/remote-pointer']);
    const videoElementRef = useRef<HTMLElement | null>(null);

    const onPointerMove = useCallback((event: React.MouseEvent | React.TouchEvent) => {
        const videoElement = videoElementRef.current;
        if (videoElement && active) {
            dispatch(handlePointerMove(event, videoElement));
        }
    }, [dispatch, active]);

    const onPointerClick = useCallback((event: React.MouseEvent | React.TouchEvent) => {
        const videoElement = videoElementRef.current;
        if (videoElement && active) {
            dispatch(handlePointerClick(event, videoElement));
        }
    }, [dispatch, active]);

    const onPointerEnter = useCallback(() => {
        if (active) {
            dispatch(showPointer());
        }
    }, [dispatch, active]);

    const onPointerLeave = useCallback(() => {
        if (active) {
            dispatch(hidePointer());
        }
    }, [dispatch, active]);

    useEffect(() => {
        if (active) {
            videoElementRef.current = getVideoElement();
            const videoElement = videoElementRef.current;

            if (videoElement) {
                // Add event listeners
                videoElement.addEventListener('mousemove', onPointerMove as any);
                videoElement.addEventListener('touchmove', onPointerMove as any);
                videoElement.addEventListener('mousedown', onPointerClick as any);
                videoElement.addEventListener('touchstart', onPointerClick as any);
                videoElement.addEventListener('mouseenter', onPointerEnter);
                videoElement.addEventListener('mouseleave', onPointerLeave);

                return () => {
                    // Cleanup event listeners
                    videoElement.removeEventListener('mousemove', onPointerMove as any);
                    videoElement.removeEventListener('touchmove', onPointerMove as any);
                    videoElement.removeEventListener('mousedown', onPointerClick as any);
                    videoElement.removeEventListener('touchstart', onPointerClick as any);
                    videoElement.removeEventListener('mouseenter', onPointerEnter);
                    videoElement.removeEventListener('mouseleave', onPointerLeave);
                };
            }
        }
    }, [active, onPointerMove, onPointerClick, onPointerEnter, onPointerLeave]);

    // This component doesn't render anything visible
    return null;
};

export default PointerController;
