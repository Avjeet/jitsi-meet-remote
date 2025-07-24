import { IReduxState } from '../app/types';
import { IJitsiConference } from '../base/conference/reducer';
import { getParticipantById } from '../base/participants/functions';
import { isScreenVideoShared } from '../screen-share/functions';

import { REMOTE_POINTER_MESSAGE_NAME } from './constants';
import logger from './logger';

/**
 * Checks if remote pointer is available for a participant.
 * Remote pointer is available when the participant is screen sharing.
 *
 * @param {IReduxState} state - The redux state.
 * @param {string} participantId - The participant ID to check.
 * @returns {boolean} True if remote pointer is available.
 */
export function isRemotePointerAvailable(state: IReduxState, participantId: string): boolean {
    console.log('🟣 REMOTE POINTER: isRemotePointerAvailable called for participant:', participantId);
    
    const participant = getParticipantById(state, participantId);
    
    if (!participant) {
        return false;
    }

    console.log('🟡 REMOTE POINTER: Participant found:', { 
        id: participantId, 
        local: participant.local, 
        name: participant.name 
    });

    // For local participant, check if they are screen sharing
    if (participant.local) {
        const isSharing = isScreenVideoShared(state);
        return isSharing;
    }

    // For remote participants, check if they have a desktop track
    const tracks = state['features/base/tracks'];
    // More detailed logging for the specific participant
    const participantTracks = tracks.filter(t => t.participantId === participantId);
    console.log('🟡 REMOTE POINTER: Tracks for participant', participantId, ':', participantTracks);
    
    const hasDesktopTrack = tracks.some((track: any) => {
        const matches = track.participantId === participantId && 
                       track.mediaType === 'screenshare' && 
                       track.videoType === 'desktop';
        
        return matches;
    });
    
    console.log('🟢 REMOTE POINTER: Desktop track check result for', participantId, ':', hasDesktopTrack);
    return hasDesktopTrack;
}

/**
 * Sends remote pointer message to a participant through data channel.
 * This uses the external API mechanism to ensure Android apps receive the message.
 *
 * @param {IJitsiConference} conference - The conference instance.
 * @param {string} to - The participant ID to send to.
 * @param {any} event - The event data.
 * @returns {boolean} True if message was sent successfully.
 */
export function sendRemotePointerEndpointMessage(
    conference: IJitsiConference,
    to: string,
    event: any
): boolean {
    try {
        console.log('📤 REMOTE POINTER: sendRemotePointerEndpointMessage called with:', {
            to,
            event,
            conferenceExists: !!conference,
            conferenceType: typeof conference
        });
        
        // Send the message as a text message with JSON payload
        // This will trigger SEND_ENDPOINT_TEXT_MESSAGE on Android
        const messagePayload = JSON.stringify({
            name: REMOTE_POINTER_MESSAGE_NAME,
            ...event
        });
        
        console.log('📤 REMOTE POINTER: Sending message payload:', messagePayload);
        
        conference.sendEndpointMessage(to, {
            name: 'endpoint-text-message', // This is the ENDPOINT_TEXT_MESSAGE_NAME
            text: messagePayload
        });
        
        console.log('📤 REMOTE POINTER: Message sent successfully');
        return true;
    } catch (error) {
        console.error('❌ REMOTE POINTER: Error in sendRemotePointerEndpointMessage:', error);
        return false;
    }
}

/**
 * Gets the video element for coordinate calculations.
 * This can be the large video or a specific participant's video.
 *
 * @returns {HTMLElement | null} The video element or null if not found.
 */
export function getVideoElement(): HTMLElement | null {
    console.log('🎥 REMOTE POINTER: getVideoElement called');
    
    // Try to get the actual large video element (not just the container)
    const largeVideoElement = document.getElementById('largeVideo');
    if (largeVideoElement) {
        const rect = largeVideoElement.getBoundingClientRect();
        console.log('🎥 REMOTE POINTER: Found largeVideo element:', {
            element: largeVideoElement.tagName + '#' + largeVideoElement.id,
            rect: { 
                width: rect.width, 
                height: rect.height, 
                left: rect.left, 
                top: rect.top,
                right: rect.right,
                bottom: rect.bottom
            },
            isVisible: rect.width > 0 && rect.height > 0
        });
        if (rect.width > 0 && rect.height > 0) {
            return largeVideoElement;
        }
    }
    
    // Try to find video elements inside the large video container
    const largeVideoContainer = document.getElementById('largeVideoElementsContainer');
    if (largeVideoContainer) {
        const videoElements = largeVideoContainer.querySelectorAll('video');
        for (const video of videoElements) {
            const rect = video.getBoundingClientRect();
            console.log('🎥 REMOTE POINTER: Found video element:', {
                element: video.tagName,
                rect: { 
                    width: rect.width, 
                    height: rect.height, 
                    left: rect.left, 
                    top: rect.top,
                    right: rect.right,
                    bottom: rect.bottom
                },
                isVisible: rect.width > 0 && rect.height > 0
            });
            if (rect.width > 0 && rect.height > 0) {
                return video as HTMLElement;
            }
        }
        
        // If no video found, try any element with dimensions in the container
        const childElements = largeVideoContainer.querySelectorAll('*');
        for (const element of childElements) {
            const rect = element.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                console.log('🎥 REMOTE POINTER: Found child element with dimensions:', {
                    element: element.tagName + (element.id ? '#' + element.id : '') + (element.className ? '.' + element.className.split(' ')[0] : ''),
                    rect: { 
                        width: rect.width, 
                        height: rect.height, 
                        left: rect.left, 
                        top: rect.top,
                        right: rect.right,
                        bottom: rect.bottom
                    }
                });
                return element as HTMLElement;
            }
        }
    }

    // Fallback to main container
    const mainContainer = document.getElementById('videospace');
    if (mainContainer) {
        const rect = mainContainer.getBoundingClientRect();
        console.log('🎥 REMOTE POINTER: Using videospace fallback:', {
            element: mainContainer.tagName + '#' + mainContainer.id,
            rect: { 
                width: rect.width, 
                height: rect.height, 
                left: rect.left, 
                top: rect.top,
                right: rect.right,
                bottom: rect.bottom
            },
            isVisible: rect.width > 0 && rect.height > 0
        });
        return mainContainer;
    }
    
    console.log('🎥 REMOTE POINTER: No video element found!');
    return null;
}
