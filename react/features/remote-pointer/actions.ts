import { IStore } from '../app/types';
import { IJitsiConference } from '../base/conference/reducer';
import { showNotification } from '../notifications/actions';
import { NOTIFICATION_TIMEOUT_TYPE } from '../notifications/constants';
import { isScreenVideoShared } from '../screen-share/functions';

import {
    SET_REMOTE_POINTER_ACTIVE,
    SET_REMOTE_POINTER_CONTROLLED,
    SET_POINTER_VISIBLE,
    REMOTE_POINTER_START,
    REMOTE_POINTER_STOP
} from './actionTypes';
import {
    REMOTE_POINTER_EVENTS,
    REMOTE_POINTER_MESSAGE_NAME
} from './constants';
import { sendRemotePointerEndpointMessage } from './functions';
import logger from './logger';

/**
 * Sets the remote pointer active state.
 *
 * @param {boolean} active - Whether remote pointer is active.
 * @returns {Object}
 */
export function setRemotePointerActive(active: boolean) {
    return {
        type: SET_REMOTE_POINTER_ACTIVE,
        active
    };
}

/**
 * Sets the controlled participant for remote pointer.
 *
 * @param {string} controlled - The participant ID being controlled.
 * @returns {Object}
 */
export function setRemotePointerControlled(controlled: string | undefined) {
    return {
        type: SET_REMOTE_POINTER_CONTROLLED,
        controlled
    };
}

/**
 * Sets the pointer visibility and position.
 *
 * @param {boolean} visible - Whether the pointer is visible.
 * @param {number} x - X coordinate (0-1 normalized).
 * @param {number} y - Y coordinate (0-1 normalized).
 * @returns {Object}
 */
export function setPointerVisible(visible: boolean, x: number = 0, y: number = 0) {
    return {
        type: SET_POINTER_VISIBLE,
        visible,
        x,
        y
    };
}

/**
 * Starts remote pointer session with a participant.
 *
 * @param {string} participantId - The participant to control.
 * @returns {Function}
 */
export function startRemotePointer(participantId: string) {
    return (dispatch: IStore['dispatch'], getState: IStore['getState']) => {
        const state = getState();
        const { conference } = state['features/base/conference'];
        
        if (!conference) {
            return;
        }
        
        dispatch(setRemotePointerActive(true));
        dispatch(setRemotePointerControlled(participantId));

        // Send start message
        console.log('🚀 REMOTE POINTER: About to send start message to:', participantId);
        console.log('🚀 REMOTE POINTER: Conference object:', conference);
        console.log('🚀 REMOTE POINTER: Event data:', { type: REMOTE_POINTER_EVENTS.start });
        
        const messageResult = sendRemotePointerEndpointMessage(conference, participantId, {
            type: REMOTE_POINTER_EVENTS.start
        });
        
        console.log('🚀 REMOTE POINTER: Message send result:', messageResult);

        dispatch(showNotification({
            descriptionKey: 'remotePointer.started',
            titleKey: 'remotePointer.title'
        }, NOTIFICATION_TIMEOUT_TYPE.SHORT));
    };
}

/**
 * Stops the remote pointer session.
 *
 * @returns {Function}
 */
export function stopRemotePointer() {
    return (dispatch: IStore['dispatch'], getState: IStore['getState']) => {
        const state = getState();
        const { controlled } = state['features/remote-pointer'];
        const { conference } = state['features/base/conference'];

        logger.log('Stopping remote pointer session:', {
            controlled,
            conferenceId: conference?.getName?.() || 'unknown'
        });

        if (controlled && conference) {
            sendRemotePointerEndpointMessage(conference, controlled, {
                type: REMOTE_POINTER_EVENTS.stop
            });
        }

        dispatch(setRemotePointerActive(false));
        dispatch(setRemotePointerControlled(undefined));
        dispatch(setPointerVisible(false));

        dispatch(showNotification({
            descriptionKey: 'remotePointer.stopped',
            titleKey: 'remotePointer.title'
        }, NOTIFICATION_TIMEOUT_TYPE.SHORT));
    };
}

/**
 * Handles mouse/touch move events and sends pointer coordinates.
 *
 * @param {React.MouseEvent | React.TouchEvent} event - The mouse or touch event.
 * @param {HTMLElement} videoElement - The video element for coordinate calculation.
 * @returns {Function}
 */
export function handlePointerMove(event: React.MouseEvent | React.TouchEvent, videoElement: HTMLElement) {
    return (dispatch: IStore['dispatch'], getState: IStore['getState']) => {
        const state = getState();
        const { active, controlled } = state['features/remote-pointer'];
        const { conference } = state['features/base/conference'];

        if (!active || !controlled || !conference) {
            return;
        }

        const rect = videoElement.getBoundingClientRect();
        let clientX: number, clientY: number;

        // Handle both mouse and touch events
        if ('touches' in event && event.touches.length > 0) {
            clientX = event.touches[0].clientX;
            clientY = event.touches[0].clientY;
        } else if ('clientX' in event) {
            clientX = event.clientX;
            clientY = event.clientY;
        } else {
            return;
        }

        // Calculate normalized coordinates (0-1 range)
        const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

        console.log('🎯 REMOTE POINTER: Coordinate calculation details:', {
            videoElement: videoElement.tagName + (videoElement.id ? '#' + videoElement.id : ''),
            clientCoordinates: { clientX, clientY },
            videoRect: { 
                left: rect.left, 
                top: rect.top, 
                width: rect.width, 
                height: rect.height,
                right: rect.right,
                bottom: rect.bottom
            },
            rawRelative: {
                relativeX: clientX - rect.left,
                relativeY: clientY - rect.top
            },
            rawPercentage: {
                percentageX: (clientX - rect.left) / rect.width,
                percentageY: (clientY - rect.top) / rect.height
            },
            finalNormalized: { x, y },
            isYClamped: (clientY - rect.top) / rect.height !== y
        });

        logger.log('Handling pointer move:', {
            controlled,
            clientCoordinates: { clientX, clientY },
            videoRect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
            normalizedCoordinates: { x, y },
            rawCalculation: {
                relativeX: clientX - rect.left,
                relativeY: clientY - rect.top,
                percentageX: (clientX - rect.left) / rect.width,
                percentageY: (clientY - rect.top) / rect.height
            }
        });

        // Send pointer move message
        sendRemotePointerEndpointMessage(conference, controlled, {
            type: REMOTE_POINTER_EVENTS.pointerMove,
            x,
            y
        });
    };
}

/**
 * Handles mouse/touch click events and sends pointer click coordinates.
 *
 * @param {React.MouseEvent | React.TouchEvent} event - The mouse or touch event.
 * @param {HTMLElement} videoElement - The video element for coordinate calculation.
 * @returns {Function}
 */
export function handlePointerClick(event: React.MouseEvent | React.TouchEvent, videoElement: HTMLElement) {
    return (dispatch: IStore['dispatch'], getState: IStore['getState']) => {
        const state = getState();
        const { active, controlled } = state['features/remote-pointer'];
        const { conference } = state['features/base/conference'];

        if (!active || !controlled || !conference) {
            return;
        }

        const rect = videoElement.getBoundingClientRect();
        let clientX: number, clientY: number;

        // Handle both mouse and touch events
        if ('touches' in event && event.touches.length > 0) {
            clientX = event.touches[0].clientX;
            clientY = event.touches[0].clientY;
        } else if ('clientX' in event) {
            clientX = event.clientX;
            clientY = event.clientY;
        } else {
            return;
        }

        // Calculate normalized coordinates (0-1 range)
        const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

        console.log('🎯 REMOTE POINTER CLICK: Coordinate calculation details:', {
            videoElement: videoElement.tagName + (videoElement.id ? '#' + videoElement.id : ''),
            clientCoordinates: { clientX, clientY },
            videoRect: { 
                left: rect.left, 
                top: rect.top, 
                width: rect.width, 
                height: rect.height,
                right: rect.right,
                bottom: rect.bottom
            },
            rawRelative: {
                relativeX: clientX - rect.left,
                relativeY: clientY - rect.top
            },
            rawPercentage: {
                percentageX: (clientX - rect.left) / rect.width,
                percentageY: (clientY - rect.top) / rect.height
            },
            finalNormalized: { x, y },
            isYClamped: (clientY - rect.top) / rect.height !== y
        });

        logger.log('Handling pointer click:', {
            controlled,
            clientCoordinates: { clientX, clientY },
            videoRect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
            normalizedCoordinates: { x, y },
            rawCalculation: {
                relativeX: clientX - rect.left,
                relativeY: clientY - rect.top,
                percentageX: (clientX - rect.left) / rect.width,
                percentageY: (clientY - rect.top) / rect.height
            }
        });

        // Send pointer click message
        sendRemotePointerEndpointMessage(conference, controlled, {
            type: REMOTE_POINTER_EVENTS.pointerClick,
            x,
            y
        });
    };
}

/**
 * Handles showing the pointer.
 *
 * @returns {Function}
 */
export function showPointer() {
    return (dispatch: IStore['dispatch'], getState: IStore['getState']) => {
        const state = getState();
        const { controlled } = state['features/remote-pointer'];
        const { conference } = state['features/base/conference'];

        logger.log('Showing pointer for controlled participant:', controlled);

        if (controlled && conference) {
            sendRemotePointerEndpointMessage(conference, controlled, {
                type: REMOTE_POINTER_EVENTS.pointerShow
            });
        }
    };
}

/**
 * Handles hiding the pointer.
 *
 * @returns {Function}
 */
export function hidePointer() {
    return (dispatch: IStore['dispatch'], getState: IStore['getState']) => {
        const state = getState();
        const { controlled } = state['features/remote-pointer'];
        const { conference } = state['features/base/conference'];

        logger.log('Hiding pointer for controlled participant:', controlled);

        if (controlled && conference) {
            sendRemotePointerEndpointMessage(conference, controlled, {
                type: REMOTE_POINTER_EVENTS.pointerHide
            });
        }
    };
}

/**
 * Handles incoming remote pointer messages.
 *
 * @param {string} participantId - The participant who sent the message.
 * @param {Object} message - The message data.
 * @returns {Function}
 */
export function handleRemotePointerMessage(participantId: string, message: any) {
    return (dispatch: IStore['dispatch'], getState: IStore['getState']) => {
        const { name, type, x, y } = message;

        if (name !== REMOTE_POINTER_MESSAGE_NAME) {
            return;
        }

        logger.log('Received remote pointer message:', {
            from: participantId,
            type,
            coordinates: x !== undefined && y !== undefined ? { x, y } : undefined,
            fullMessage: message
        });

        switch (type) {
            case REMOTE_POINTER_EVENTS.pointerMove:
                if (typeof x === 'number' && typeof y === 'number') {
                    dispatch(setPointerVisible(true, x, y));
                }
                break;

            case REMOTE_POINTER_EVENTS.pointerClick:
                if (typeof x === 'number' && typeof y === 'number') {
                    logger.log(`Remote pointer click at coordinates: (${x}, ${y})`);
                    // You can add additional click handling logic here
                    // For example, triggering a visual click indicator
                }
                break;

            case REMOTE_POINTER_EVENTS.pointerShow:
                dispatch(setPointerVisible(true));
                break;

            case REMOTE_POINTER_EVENTS.pointerHide:
                dispatch(setPointerVisible(false));
                break;

            case REMOTE_POINTER_EVENTS.start:
                logger.log(`Remote pointer session started by ${participantId}`);
                break;

            case REMOTE_POINTER_EVENTS.stop:
                dispatch(setPointerVisible(false));
                logger.log(`Remote pointer session stopped by ${participantId}`);
                break;

            default:
                logger.warn('Unknown remote pointer message type:', type);
        }
    };
}
